use std::ffi::CString;

#[cfg(target_os = "android")]
#[link(name = "log")]
extern "C" {
    fn __android_log_write(prio: i32, tag: *const libc::c_char, text: *const libc::c_char) -> i32;
}

#[cfg(not(target_os = "android"))]
pub fn write(level: &str, message: &str) {
    eprintln!("[{level}] {message}");
}

#[cfg(target_os = "android")]
pub fn write(level: &str, message: &str) {
    let priority = match level {
        "debug" => 3,
        "warn" | "warning" => 5,
        "error" => 6,
        _ => 4,
    };
    let tag = match CString::new("BetterChudcordPhoenix") {
        Ok(tag) => tag,
        Err(_) => return,
    };
    let text = match CString::new(message.replace('\0', " ")) {
        Ok(text) => text,
        Err(_) => return,
    };
    unsafe {
        __android_log_write(priority, tag.as_ptr(), text.as_ptr());
    }
}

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
