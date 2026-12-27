use crate::virtual_drive::config::{
    backing_directory, drive_letter_name, validate_drive_letter, BACKING_DIRECTORY,
    DEFAULT_DRIVE_LETTER,
};
use crate::virtual_drive::filesystem::LocalFilesystem;
use serde::Serialize;
use std::os::windows::ffi::OsStrExt;
use windows_sys::Win32::Storage::FileSystem::GetLogicalDrives;
use winfsp::host::{CoarseGuard, FileSystemHost, VolumeParams};

#[derive(Clone, Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct LocalDriveStatus {
    pub mounted: bool,
    pub drive_letter: Option<String>,
    pub default_drive_letter: String,
    pub backing_directory: String,
    pub available_drive_letters: Vec<String>,
    pub last_error: Option<String>,
}

pub struct MountManager {
    mounted: Option<MountedDrive>,
    last_error: Option<String>,
}

struct MountedDrive {
    drive_letter: String,
    filesystem: LocalFilesystem,
    host: FileSystemHost<LocalFilesystem, CoarseGuard>,
}

impl Default for MountManager {
    fn default() -> Self {
        Self {
            mounted: None,
            last_error: None,
        }
    }
}

impl MountManager {
    pub fn status(&self) -> Result<LocalDriveStatus, String> {
        let logical_drives = logical_drive_mask()?;
        let drive_letter = self
            .mounted
            .as_ref()
            .map(|mounted| mounted.drive_letter.clone());
        let mounted = drive_letter
            .as_deref()
            .and_then(|letter| validate_drive_letter(letter).ok())
            .is_some_and(|letter| drive_is_present(logical_drives, letter));
        let available_drive_letters = ('E'..='Z')
            .filter(|letter| !drive_is_present(logical_drives, *letter))
            .map(drive_letter_name)
            .collect();

        Ok(LocalDriveStatus {
            mounted,
            drive_letter: if mounted { drive_letter } else { None },
            default_drive_letter: DEFAULT_DRIVE_LETTER.into(),
            backing_directory: BACKING_DIRECTORY.into(),
            available_drive_letters,
            last_error: self
                .mounted
                .as_ref()
                .and_then(|mounted| mounted.filesystem.last_error())
                .or_else(|| self.last_error.clone()),
        })
    }

    pub fn mount_local_drive(
        &mut self,
        requested_letter: &str,
    ) -> Result<LocalDriveStatus, String> {
        if self.mounted.is_some() {
            return self.status();
        }
        let letter = validate_drive_letter(requested_letter)?;
        if letter == 'D' {
            return Err("D: is reserved for CloudVault backing storage.".into());
        }
        let drives = logical_drive_mask()?;
        if drive_is_present(drives, letter) {
            return Err(format!(
                "Drive letter {} is already in use.",
                drive_letter_name(letter)
            ));
        }

        prepare_winfsp_runtime()?;
        let filesystem = LocalFilesystem::new_at(backing_directory())?;
        let mut volume = VolumeParams::new();
        volume
            .filesystem_name("CloudVault")
            .unicode_on_disk(true)
            .case_preserved_names(true)
            .case_sensitive_search(false)
            .persistent_acls(false)
            .reparse_points(false)
            .named_streams(false)
            .extended_attributes(false)
            .pass_query_directory_pattern(false)
            .post_cleanup_when_modified_only(true);

        let drive_letter = drive_letter_name(letter);
        let mut host = FileSystemHost::new(volume, filesystem.clone())
            .map_err(|error| format!("Could not create the WinFsp filesystem host: {error}"))?;
        host.mount(&drive_letter).map_err(|error| {
            if error.code().0 as u32 == 0xD0000022 {
                format!(
                    "WinFsp denied mounting {drive_letter} for this Windows user (STATUS_ACCESS_DENIED, 0xD0000022). No elevation was attempted."
                )
            } else {
                format!("Could not mount {drive_letter}: {error}")
            }
        })?;
        if let Err(error) = <FileSystemHost<LocalFilesystem, CoarseGuard>>::start(&mut host) {
            host.unmount();
            host.stop();
            return Err(format!("Could not start the WinFsp dispatcher: {error}"));
        }

        self.mounted = Some(MountedDrive {
            drive_letter,
            filesystem,
            host,
        });
        self.last_error = None;
        self.status()
    }

    pub fn unmount_local_drive(&mut self) -> Result<LocalDriveStatus, String> {
        if let Some(mut mounted) = self.mounted.take() {
            mounted.host.unmount();
            mounted.host.stop();
        }
        self.status()
    }

    pub fn unmount_on_exit(&mut self) {
        if let Some(mut mounted) = self.mounted.take() {
            mounted.host.unmount();
            mounted.host.stop();
        }
    }
}

impl Drop for MountManager {
    fn drop(&mut self) {
        self.unmount_on_exit();
    }
}

fn logical_drive_mask() -> Result<u32, String> {
    let mask = unsafe { GetLogicalDrives() };
    if mask == 0 {
        Err(format!(
            "Windows could not enumerate drive letters: {}",
            std::io::Error::last_os_error()
        ))
    } else {
        Ok(mask)
    }
}

fn drive_is_present(mask: u32, letter: char) -> bool {
    mask & (1u32 << (letter as u8 - b'A')) != 0
}

fn prepare_winfsp_runtime() -> Result<(), String> {
    if winfsp::winfsp_init().is_ok() {
        return Ok(());
    }

    let install_dir = std::env::var_os("WINFSP_INSTALL_DIR")
        .map(std::path::PathBuf::from)
        .map(Ok)
        .unwrap_or_else(read_winfsp_install_dir)?;
    let bin_directory = install_dir.join("bin");
    let wide_directory: Vec<u16> = bin_directory
        .as_os_str()
        .encode_wide()
        .chain(std::iter::once(0))
        .collect();
    if unsafe {
        windows_sys::Win32::System::LibraryLoader::SetDllDirectoryW(wide_directory.as_ptr())
    } == 0
    {
        return Err(format!(
            "Could not configure WinFsp DLL lookup: {}",
            std::io::Error::last_os_error()
        ));
    }
    winfsp::winfsp_init().map_err(|error| format!("Could not initialize WinFsp: {error}"))?;
    Ok(())
}

fn read_winfsp_install_dir() -> Result<std::path::PathBuf, String> {
    use std::ffi::c_void;
    use std::ptr::null_mut;
    use windows_sys::Win32::System::Registry::{RegGetValueW, HKEY_LOCAL_MACHINE, RRF_RT_REG_SZ};

    let key: Vec<u16> = r"SOFTWARE\WOW6432Node\WinFsp"
        .encode_utf16()
        .chain(std::iter::once(0))
        .collect();
    let value: Vec<u16> = "InstallDir"
        .encode_utf16()
        .chain(std::iter::once(0))
        .collect();
    let mut buffer = vec![0u16; 32768];
    let mut bytes = (buffer.len() * std::mem::size_of::<u16>()) as u32;
    let result = unsafe {
        RegGetValueW(
            HKEY_LOCAL_MACHINE,
            key.as_ptr(),
            value.as_ptr(),
            RRF_RT_REG_SZ,
            null_mut(),
            buffer.as_mut_ptr().cast::<c_void>(),
            &mut bytes,
        )
    };
    if result != 0 {
        return Err(format!(
            "WinFsp InstallDir could not be read from HKLM (error {result})."
        ));
    }
    let end = buffer
        .iter()
        .position(|unit| *unit == 0)
        .unwrap_or(buffer.len());
    Ok(std::path::PathBuf::from(String::from_utf16_lossy(
        &buffer[..end],
    )))
}
