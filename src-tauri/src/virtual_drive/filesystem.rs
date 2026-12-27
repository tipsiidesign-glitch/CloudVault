use crate::virtual_drive::config::normalize_guest_path;
use crate::virtual_drive::errors::io_error_message;
use std::ffi::c_void;
use std::fs::{self, File, Metadata, OpenOptions};
use std::io::{self, Read, Seek, SeekFrom, Write};
use std::os::windows::ffi::OsStrExt;
use std::os::windows::fs::MetadataExt;
use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::{Arc, Mutex, RwLock};
use windows_sys::Win32::Storage::FileSystem::GetDiskFreeSpaceExW;
use winfsp::constants::FspCleanupFlags;
use winfsp::filesystem::{
    DirBuffer, DirInfo, DirMarker, FileInfo, FileSecurity, FileSystemContext, OpenFileInfo,
    VolumeInfo, WideNameInfo,
};
use winfsp::{Result as FspResult, U16CStr};
use winfsp_sys::{FILE_ACCESS_RIGHTS, FILE_FLAGS_AND_ATTRIBUTES};

const FILE_ATTRIBUTE_READONLY: u32 = 0x0000_0001;
const FILE_ATTRIBUTE_DIRECTORY: u32 = 0x0000_0010;
const FILE_ATTRIBUTE_NORMAL: u32 = 0x0000_0080;
const FILE_ATTRIBUTE_REPARSE_POINT: u32 = 0x0000_0400;
const FILE_DIRECTORY_FILE: u32 = 0x0000_0001;
const FILE_NON_DIRECTORY_FILE: u32 = 0x0000_0040;
const FILE_READ_DATA: u32 = 0x0000_0001;
const FILE_WRITE_DATA: u32 = 0x0000_0002;
const FILE_APPEND_DATA: u32 = 0x0000_0004;
const GENERIC_READ: u32 = 0x8000_0000;
const GENERIC_WRITE: u32 = 0x4000_0000;

#[derive(Clone)]
pub struct LocalFilesystem {
    root: Arc<PathBuf>,
    last_error: Arc<Mutex<Option<String>>>,
}

pub struct FileContext {
    relative_path: RwLock<PathBuf>,
    is_directory: bool,
    can_read: bool,
    can_write: bool,
    delete_pending: AtomicBool,
    directory_buffer: DirBuffer,
}

impl LocalFilesystem {
    pub fn new_at(root: PathBuf) -> Result<Self, String> {
        fs::create_dir_all(&root).map_err(|error| {
            io_error_message(
                "Could not create the virtual-drive backing directory",
                &error,
            )
        })?;
        let root = fs::canonicalize(&root).map_err(|error| {
            io_error_message(
                "Could not resolve the virtual-drive backing directory",
                &error,
            )
        })?;
        let metadata = fs::symlink_metadata(&root).map_err(|error| {
            io_error_message(
                "Could not inspect the virtual-drive backing directory",
                &error,
            )
        })?;
        if metadata.file_type().is_symlink() || is_reparse_point(&metadata) || !metadata.is_dir() {
            return Err("The virtual-drive backing directory must be a normal directory, not a link or reparse point.".into());
        }

        Ok(Self {
            root: Arc::new(root),
            last_error: Arc::new(Mutex::new(None)),
        })
    }

    pub fn last_error(&self) -> Option<String> {
        self.last_error.lock().ok().and_then(|error| error.clone())
    }

    fn record_error(&self, action: &str, error: &io::Error) {
        if let Ok(mut last_error) = self.last_error.lock() {
            *last_error = Some(io_error_message(action, error));
        }
    }

    fn guest_path(
        &self,
        name: &U16CStr,
        allow_missing_leaf: bool,
    ) -> io::Result<(PathBuf, PathBuf)> {
        let relative = normalize_guest_path(&name.to_string_lossy())
            .map_err(|message| io::Error::new(io::ErrorKind::InvalidInput, message))?;
        self.resolve_relative(&relative, allow_missing_leaf)
            .map(|path| (relative, path))
    }

    fn resolve_relative(&self, relative: &Path, allow_missing_leaf: bool) -> io::Result<PathBuf> {
        let mut current = self.root.as_ref().clone();
        let components: Vec<_> = relative.components().collect();
        for (index, component) in components.iter().enumerate() {
            let part = match component {
                std::path::Component::Normal(part) => part,
                _ => {
                    return Err(io::Error::new(
                        io::ErrorKind::InvalidInput,
                        "Invalid virtual-drive path component.",
                    ))
                }
            };
            current.push(part);
            match fs::symlink_metadata(&current) {
                Ok(metadata) => {
                    if metadata.file_type().is_symlink() || is_reparse_point(&metadata) {
                        return Err(io::Error::new(
                            io::ErrorKind::PermissionDenied,
                            "Reparse points are disabled in the virtual drive.",
                        ));
                    }
                    if index + 1 != components.len() && !metadata.is_dir() {
                        return Err(io::Error::new(
                            io::ErrorKind::NotADirectory,
                            "A parent path component is not a directory.",
                        ));
                    }
                    if metadata.is_file() && file_link_count(&current)? > 1 {
                        return Err(io::Error::new(
                            io::ErrorKind::PermissionDenied,
                            "Hard-linked files are disabled in the virtual drive.",
                        ));
                    }
                }
                Err(error)
                    if error.kind() == io::ErrorKind::NotFound
                        && allow_missing_leaf
                        && index + 1 == components.len() => {}
                Err(error) => return Err(error),
            }
        }

        if !current.starts_with(self.root.as_path()) {
            return Err(io::Error::new(
                io::ErrorKind::PermissionDenied,
                "The path resolves outside the virtual-drive backing directory.",
            ));
        }
        Ok(current)
    }

    fn context_path(&self, context: &FileContext) -> io::Result<PathBuf> {
        let relative = context
            .relative_path
            .read()
            .map_err(|_| io::Error::other("The file handle path lock is poisoned."))?;
        self.resolve_relative(&relative, false)
    }

    fn make_context(
        &self,
        relative_path: PathBuf,
        metadata: &Metadata,
        granted_access: u32,
    ) -> FileContext {
        let read_requested = granted_access & (FILE_READ_DATA | GENERIC_READ) != 0;
        let write_requested =
            granted_access & (FILE_WRITE_DATA | FILE_APPEND_DATA | GENERIC_WRITE) != 0;
        FileContext {
            relative_path: RwLock::new(relative_path),
            is_directory: metadata.is_dir(),
            can_read: read_requested || granted_access == 0,
            can_write: write_requested || granted_access == 0,
            delete_pending: AtomicBool::new(false),
            directory_buffer: DirBuffer::new(),
        }
    }
}

impl FileSystemContext for LocalFilesystem {
    type FileContext = FileContext;

    fn get_security_by_name(
        &self,
        file_name: &U16CStr,
        _security_descriptor: Option<&mut [c_void]>,
        _reparse_point_resolver: impl FnOnce(&U16CStr) -> Option<FileSecurity>,
    ) -> FspResult<FileSecurity> {
        let (_, path) = self.guest_path(file_name, false)?;
        let metadata = fs::symlink_metadata(path)?;
        if metadata.file_type().is_symlink() || is_reparse_point(&metadata) {
            return Err(io::Error::new(
                io::ErrorKind::PermissionDenied,
                "Reparse points are disabled in the virtual drive.",
            )
            .into());
        }
        Ok(FileSecurity {
            reparse: false,
            sz_security_descriptor: 0,
            attributes: file_attributes(&metadata),
        })
    }

    fn open(
        &self,
        file_name: &U16CStr,
        create_options: u32,
        granted_access: FILE_ACCESS_RIGHTS,
        file_info: &mut OpenFileInfo,
    ) -> FspResult<Self::FileContext> {
        let (relative, path) = self.guest_path(file_name, false)?;
        let metadata = fs::symlink_metadata(&path)?;
        if metadata.file_type().is_symlink() || is_reparse_point(&metadata) {
            return Err(io::Error::new(
                io::ErrorKind::PermissionDenied,
                "Reparse points are disabled in the virtual drive.",
            )
            .into());
        }
        if create_options & FILE_DIRECTORY_FILE != 0 && !metadata.is_dir() {
            return Err(io::Error::new(
                io::ErrorKind::NotADirectory,
                "The requested path is not a directory.",
            )
            .into());
        }
        if create_options & FILE_NON_DIRECTORY_FILE != 0 && metadata.is_dir() {
            return Err(io::Error::new(
                io::ErrorKind::IsADirectory,
                "The requested path is a directory.",
            )
            .into());
        }
        update_file_info(&metadata, file_info.as_mut());
        Ok(self.make_context(relative, &metadata, granted_access))
    }

    fn close(&self, _context: Self::FileContext) {}

    fn create(
        &self,
        file_name: &U16CStr,
        create_options: u32,
        granted_access: FILE_ACCESS_RIGHTS,
        file_attributes: FILE_FLAGS_AND_ATTRIBUTES,
        _security_descriptor: Option<&[c_void]>,
        allocation_size: u64,
        _extra_buffer: Option<&[u8]>,
        _extra_buffer_is_reparse_point: bool,
        file_info: &mut OpenFileInfo,
    ) -> FspResult<Self::FileContext> {
        let (relative, path) = self.guest_path(file_name, true)?;
        let directory = create_options & FILE_DIRECTORY_FILE != 0
            || file_attributes & FILE_ATTRIBUTE_DIRECTORY != 0;
        if directory {
            fs::create_dir(&path)?;
        } else {
            OpenOptions::new()
                .read(true)
                .write(true)
                .create_new(true)
                .open(&path)?;
        }
        let metadata = fs::symlink_metadata(&path)?;
        if allocation_size != 0 && !directory {
            File::options()
                .write(true)
                .open(&path)?
                .set_len(allocation_size)?;
        }
        update_file_info(&metadata, file_info.as_mut());
        Ok(self.make_context(relative, &metadata, granted_access))
    }

    fn cleanup(&self, context: &Self::FileContext, file_name: Option<&U16CStr>, flags: u32) {
        let delete_flag = FspCleanupFlags::FspCleanupDelete as u32;
        if flags & delete_flag == 0 || !context.delete_pending.swap(false, Ordering::AcqRel) {
            return;
        }
        let result = (|| -> io::Result<()> {
            let relative = if let Some(file_name) = file_name {
                normalize_guest_path(&file_name.to_string_lossy())
                    .map_err(|message| io::Error::new(io::ErrorKind::InvalidInput, message))?
            } else {
                context
                    .relative_path
                    .read()
                    .map_err(|_| io::Error::other("The file handle path lock is poisoned."))?
                    .clone()
            };
            let path = self.resolve_relative(&relative, false)?;
            if context.is_directory {
                fs::remove_dir(path)
            } else {
                fs::remove_file(path)
            }
        })();
        if let Err(error) = result {
            self.record_error("Could not delete the requested virtual-drive item", &error);
        }
    }

    fn flush(
        &self,
        context: Option<&Self::FileContext>,
        _file_info: &mut FileInfo,
    ) -> FspResult<()> {
        if let Some(context) = context {
            let path = self.context_path(context)?;
            if !context.is_directory {
                OpenOptions::new().write(true).open(path)?.sync_all()?;
            }
        }
        Ok(())
    }

    fn get_file_info(
        &self,
        context: &Self::FileContext,
        file_info: &mut FileInfo,
    ) -> FspResult<()> {
        let metadata = fs::symlink_metadata(self.context_path(context)?)?;
        if metadata.file_type().is_symlink() || is_reparse_point(&metadata) {
            return Err(io::Error::new(
                io::ErrorKind::PermissionDenied,
                "Reparse points are disabled in the virtual drive.",
            )
            .into());
        }
        update_file_info(&metadata, file_info);
        Ok(())
    }

    fn overwrite(
        &self,
        context: &Self::FileContext,
        file_attributes: FILE_FLAGS_AND_ATTRIBUTES,
        _replace_file_attributes: bool,
        allocation_size: u64,
        _extra_buffer: Option<&[u8]>,
        file_info: &mut FileInfo,
    ) -> FspResult<()> {
        if context.is_directory {
            return Err(io::Error::new(
                io::ErrorKind::IsADirectory,
                "Directories cannot be overwritten as files.",
            )
            .into());
        }
        let path = self.context_path(context)?;
        let file = OpenOptions::new().write(true).open(&path)?;
        file.set_len(allocation_size)?;
        let metadata = fs::symlink_metadata(path)?;
        if file_attributes & FILE_ATTRIBUTE_READONLY != 0 {
            let mut permissions = metadata.permissions();
            permissions.set_readonly(true);
            fs::set_permissions(self.context_path(context)?, permissions)?;
        }
        update_file_info(&metadata, file_info);
        Ok(())
    }

    fn read_directory(
        &self,
        context: &Self::FileContext,
        _pattern: Option<&U16CStr>,
        marker: DirMarker,
        buffer: &mut [u8],
    ) -> FspResult<u32> {
        if !context.is_directory {
            return Err(io::Error::new(
                io::ErrorKind::NotADirectory,
                "The requested item is not a directory.",
            )
            .into());
        }
        if marker.is_none() {
            let path = self.context_path(context)?;
            let entries = fs::read_dir(path)?;
            let lock = context.directory_buffer.acquire(true, None)?;
            for entry in entries {
                let entry = entry?;
                let name = entry.file_name();
                let name_text = name.to_string_lossy();
                if normalize_guest_path(&name_text).is_err() {
                    continue;
                }
                let metadata = fs::symlink_metadata(entry.path())?;
                if metadata.file_type().is_symlink() || is_reparse_point(&metadata) {
                    continue;
                }
                let mut info = DirInfo::<255>::new();
                info.set_name(name)?;
                update_file_info(&metadata, info.file_info_mut());
                lock.write(&mut info)?;
            }
        }
        Ok(context.directory_buffer.read(marker, buffer))
    }

    fn rename(
        &self,
        context: &Self::FileContext,
        file_name: &U16CStr,
        new_file_name: &U16CStr,
        replace_if_exists: bool,
    ) -> FspResult<()> {
        let (old_relative, old_path) = self.guest_path(file_name, false)?;
        let (new_relative, new_path) = self.guest_path(new_file_name, true)?;
        if new_relative.starts_with(&old_relative) && new_relative != old_relative {
            return Err(io::Error::new(
                io::ErrorKind::InvalidInput,
                "A directory cannot be moved inside itself.",
            )
            .into());
        }
        if let Ok(metadata) = fs::symlink_metadata(&new_path) {
            if metadata.file_type().is_symlink() || is_reparse_point(&metadata) {
                return Err(io::Error::new(
                    io::ErrorKind::PermissionDenied,
                    "Reparse points are disabled in the virtual drive.",
                )
                .into());
            }
            if !replace_if_exists {
                return Err(io::Error::new(
                    io::ErrorKind::AlreadyExists,
                    "The destination already exists.",
                )
                .into());
            }
            if metadata.is_dir() {
                fs::remove_dir(&new_path)?;
            } else {
                fs::remove_file(&new_path)?;
            }
        }
        fs::rename(old_path, new_path)?;
        *context
            .relative_path
            .write()
            .map_err(|_| io::Error::other("The file handle path lock is poisoned."))? =
            new_relative;
        Ok(())
    }

    fn set_delete(
        &self,
        context: &Self::FileContext,
        file_name: &U16CStr,
        delete_file: bool,
    ) -> FspResult<()> {
        self.guest_path(file_name, false)?;
        context.delete_pending.store(delete_file, Ordering::Release);
        Ok(())
    }

    fn set_file_size(
        &self,
        context: &Self::FileContext,
        new_size: u64,
        set_allocation_size: bool,
        file_info: &mut FileInfo,
    ) -> FspResult<()> {
        if context.is_directory {
            return Err(io::Error::new(
                io::ErrorKind::IsADirectory,
                "Directories do not have a file size.",
            )
            .into());
        }
        if !set_allocation_size {
            File::options()
                .write(true)
                .open(self.context_path(context)?)?
                .set_len(new_size)?;
        }
        self.get_file_info(context, file_info)
    }

    fn read(&self, context: &Self::FileContext, buffer: &mut [u8], offset: u64) -> FspResult<u32> {
        if context.is_directory {
            return Err(io::Error::new(
                io::ErrorKind::IsADirectory,
                "Directories cannot be read as files.",
            )
            .into());
        }
        if !context.can_read {
            return Err(io::Error::new(
                io::ErrorKind::PermissionDenied,
                "The handle was not opened for reading.",
            )
            .into());
        }
        let mut file = File::open(self.context_path(context)?)?;
        file.seek(SeekFrom::Start(offset))?;
        let read = file.read(buffer)?;
        Ok(read as u32)
    }

    fn write(
        &self,
        context: &Self::FileContext,
        buffer: &[u8],
        offset: u64,
        write_to_eof: bool,
        constrained_io: bool,
        file_info: &mut FileInfo,
    ) -> FspResult<u32> {
        if context.is_directory {
            return Err(io::Error::new(
                io::ErrorKind::IsADirectory,
                "Directories cannot be written as files.",
            )
            .into());
        }
        if !context.can_write {
            return Err(io::Error::new(
                io::ErrorKind::PermissionDenied,
                "The handle was not opened for writing.",
            )
            .into());
        }
        let path = self.context_path(context)?;
        let mut file = OpenOptions::new().write(true).open(&path)?;
        let write_offset = if write_to_eof {
            file.seek(SeekFrom::End(0))?
        } else {
            offset
        };
        file.seek(SeekFrom::Start(write_offset))?;
        let allowed = if constrained_io {
            let length = file.metadata()?.len();
            if write_offset >= length {
                0
            } else {
                buffer.len().min((length - write_offset) as usize)
            }
        } else {
            buffer.len()
        };
        let written = file.write(&buffer[..allowed])?;
        update_file_info(&fs::symlink_metadata(path)?, file_info);
        Ok(written as u32)
    }

    fn get_volume_info(&self, volume_info: &mut VolumeInfo) -> FspResult<()> {
        let mut root = self.root.as_os_str().encode_wide().collect::<Vec<_>>();
        root.push(0);
        let mut available = 0u64;
        let mut total = 0u64;
        let mut free = 0u64;
        let result =
            unsafe { GetDiskFreeSpaceExW(root.as_ptr(), &mut available, &mut total, &mut free) };
        if result == 0 {
            return Err(io::Error::last_os_error().into());
        }
        volume_info.total_size = total;
        volume_info.free_size = available;
        volume_info.set_volume_label("CloudVault");
        Ok(())
    }
}

fn is_reparse_point(metadata: &Metadata) -> bool {
    metadata.file_attributes() & FILE_ATTRIBUTE_REPARSE_POINT != 0
}

fn file_attributes(metadata: &Metadata) -> u32 {
    let mut attributes = metadata.file_attributes();
    if metadata.is_dir() {
        attributes |= FILE_ATTRIBUTE_DIRECTORY;
    } else if attributes == 0 {
        attributes = FILE_ATTRIBUTE_NORMAL;
    }
    attributes
}

fn update_file_info(metadata: &Metadata, file_info: &mut FileInfo) {
    file_info.file_attributes = file_attributes(metadata);
    file_info.reparse_tag = 0;
    file_info.file_size = metadata.len();
    file_info.allocation_size = metadata.len();
    file_info.creation_time = metadata.creation_time();
    file_info.last_access_time = metadata.last_access_time();
    file_info.last_write_time = metadata.last_write_time();
    file_info.change_time = metadata.last_write_time();
    file_info.index_number = 0;
    file_info.hard_links = 1;
    file_info.ea_size = 0;
}

fn file_link_count(path: &Path) -> io::Result<u32> {
    use std::os::windows::io::AsRawHandle;
    let file = File::open(path)?;
    let mut info = unsafe {
        std::mem::zeroed::<windows_sys::Win32::Storage::FileSystem::BY_HANDLE_FILE_INFORMATION>()
    };
    let ok = unsafe {
        windows_sys::Win32::Storage::FileSystem::GetFileInformationByHandle(
            file.as_raw_handle() as _,
            &mut info,
        )
    };
    if ok == 0 {
        return Err(io::Error::last_os_error());
    }
    Ok(info.nNumberOfLinks)
}
