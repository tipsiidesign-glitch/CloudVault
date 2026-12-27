use std::path::PathBuf;

pub const BACKING_DIRECTORY: &str = r"D:\CloudVault\data\virtual-drive";
pub const DEFAULT_DRIVE_LETTER: &str = "Z:";

pub fn backing_directory() -> PathBuf {
    PathBuf::from(BACKING_DIRECTORY)
}

pub fn normalize_guest_path(raw: &str) -> Result<PathBuf, String> {
    if raw.contains('\0') || raw.contains(':') || raw.starts_with("\\\\") || raw.starts_with("//") {
        return Err("The path contains an unsupported root, stream, or null character.".into());
    }

    let normalized = raw.replace('\\', "/");
    if normalized.is_empty() || normalized == "/" {
        return Ok(PathBuf::new());
    }
    let relative = normalized.strip_prefix('/').unwrap_or(&normalized);
    if relative.starts_with('/') {
        return Err("Absolute and UNC paths are not allowed.".into());
    }

    let mut result = PathBuf::new();
    for component in relative.split('/') {
        if component.is_empty() || component == "." || component == ".." {
            return Err(
                "The path contains an empty, current, or parent directory component.".into(),
            );
        }
        if component.ends_with(['.', ' '])
            || component.chars().any(|character| {
                character < ' ' || matches!(character, '<' | '>' | '"' | '|' | '?' | '*')
            })
        {
            return Err("The path contains a Windows-reserved file name character.".into());
        }
        let basename = component.split('.').next().unwrap_or_default();
        if is_reserved_device_name(basename) {
            return Err("Windows device names cannot be used in the virtual drive.".into());
        }
        result.push(component);
    }

    Ok(result)
}

pub fn validate_drive_letter(raw: &str) -> Result<char, String> {
    let value = raw.trim();
    let bytes = value.as_bytes();
    if bytes.len() != 2 || bytes[1] != b':' || !bytes[0].is_ascii_alphabetic() {
        return Err("Choose a drive letter in the form Z:.".into());
    }
    Ok((bytes[0] as char).to_ascii_uppercase())
}

pub fn drive_letter_name(letter: char) -> String {
    format!("{letter}:")
}

fn is_reserved_device_name(value: &str) -> bool {
    let upper = value.to_ascii_uppercase();
    matches!(
        upper.as_str(),
        "CON" | "PRN" | "AUX" | "NUL" | "CONIN$" | "CONOUT$"
    ) || ["COM", "LPT"].iter().any(|prefix| {
        upper
            .strip_prefix(prefix)
            .is_some_and(|suffix| suffix.len() == 1 && matches!(suffix.as_bytes()[0], b'1'..=b'9'))
    })
}

#[cfg(test)]
mod tests {
    use super::{drive_letter_name, normalize_guest_path, validate_drive_letter};
    use std::path::Path;

    #[test]
    fn normalizes_guest_paths_without_escaping_the_root() {
        assert_eq!(
            normalize_guest_path(r"notes\phase 2.txt").unwrap(),
            Path::new("notes/phase 2.txt")
        );
        assert_eq!(normalize_guest_path("").unwrap(), Path::new(""));
    }

    #[test]
    fn rejects_paths_that_can_escape_or_name_windows_devices() {
        for invalid in [
            r"..\outside.txt",
            r"folder\..\outside.txt",
            r"C:\outside.txt",
            r"\\server\share\file.txt",
            "notes/file.txt:stream",
            "NUL.txt",
            "folder/../file.txt",
        ] {
            assert!(
                normalize_guest_path(invalid).is_err(),
                "accepted {invalid:?}"
            );
        }
    }

    #[test]
    fn validates_drive_letters() {
        assert_eq!(validate_drive_letter("z:").unwrap(), 'Z');
        assert_eq!(drive_letter_name('Z'), "Z:");
        assert!(validate_drive_letter("ZZ:").is_err());
        assert!(validate_drive_letter("Z").is_err());
        assert!(validate_drive_letter("Z:\\folder").is_err());
        assert!(validate_drive_letter("D:").is_ok());
    }
}
