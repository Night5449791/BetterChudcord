use std::ffi::CString;
use std::fs::OpenOptions;
use std::io::Write;
use std::path::PathBuf;
use std::sync::Mutex;
use std::time::{SystemTime, UNIX_EPOCH};

static LOG_FILE: Mutex<Option<PathBuf>> = Mutex::new(None);

#[cfg(target_os = "android")]
#[link(name = "log")]
extern "C" {
    fn __android_log_write(prio: i32, tag: *const libc::c_char, text: *const libc::c_char) -> i32;
}

pub fn set_log_file(path: PathBuf) {
    if let Some(parent) = path.parent() {
        let _ = std::fs::create_dir_all(parent);
    }
    *LOG_FILE.lock().unwrap_or_else(|e| e.into_inner()) = Some(path);
}

fn write_file(level: &str, message: &str) {
    let path = LOG_FILE
        .lock()
        .unwrap_or_else(|e| e.into_inner())
        .clone();
    let Some(path) = path else {
        return;
    };
    let millis = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|duration| duration.as_millis())
        .unwrap_or(0);
    if let Ok(mut file) = OpenOptions::new().create(true).append(true).open(&path) {
        let _ = writeln!(file, "{millis} {level} {message}");
    }
}

#[cfg(not(target_os = "android"))]
pub fn write(level: &str, message: &str) {
    eprintln!("[{level}] {message}");
    write_file(level, message);
}

#[cfg(target_os = "android")]
pub fn write(level: &str, message: &str) {
    let priority = match level {
        "debug" => 3,
        "warn" | "warning" => 5,
        "error" => 6,
        _ => 4,
    };
    if let (Ok(tag), Ok(text)) = (
        CString::new("BetterChudcordPhoenix"),
        CString::new(message.replace('\0', " ")),
    ) {
        unsafe {
            __android_log_write(priority, tag.as_ptr(), text.as_ptr());
        }
    }
    write_file(level, message);
}

#[allow(dead_code)]
pub fn debug(message: &str) {
    write("debug", message);
}

pub fn info(message: &str) {
    write("info", message);
}

pub fn warn(message: &str) {
    write("warn", message);
}

pub fn error(message: &str) {
    write("error", message);
}
