use std::io;

pub fn io_error_message(action: &str, error: &io::Error) -> String {
    format!("{action}: {error}")
}
