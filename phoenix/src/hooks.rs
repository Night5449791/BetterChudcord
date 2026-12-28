use std::ffi::CStr;
use std::sync::atomic::{AtomicBool, AtomicUsize, Ordering};
use std::sync::Mutex;

use crate::log;

// Discord 361.5 Alpha (361205) arm64 libapp.so offsets. Every write is guarded
// by the expected original bytes so an unsupported build is left untouched.
const ACCESS_FN_OFFSET: usize = 0x3904894;
const ACCESS_SELECTOR_OFFSET: usize = 0x3916308;
const TYPING_OFFSET: usize = 0x899c2c;

const ACCESS_FN_ORIG: [u8; 20] = [
    0xff, 0x03, 0x02, 0xd1, 0xfd, 0x7b, 0x04, 0xa9, 0xf7, 0x2b, 0x00, 0xf9, 0xf6, 0x57, 0x06,
    0xa9, 0xf4, 0x4f, 0x07, 0xa9,
];
const ACCESS_FN_PATCH: [u8; 20] = [
    0x49, 0x00, 0x80, 0x52, 0x09, 0x01, 0x00, 0x39, 0x1f, 0x05, 0x00, 0xf9, 0x1f, 0x09, 0x00,
    0xf9, 0xc0, 0x03, 0x5f, 0xd6,
];
const SELECTOR_ORIG: [u8; 8] = [0xff, 0x03, 0x01, 0xd1, 0xfd, 0x7b, 0x02, 0xa9];
const SELECTOR_PATCH: [u8; 8] = [0x40, 0x00, 0x80, 0x52, 0xc0, 0x03, 0x5f, 0xd6];
// stp x29, x30, [sp, #-0x60]!  ->  ret
const TYPING_ORIG: [u8; 4] = [0xfd, 0x7b, 0xba, 0xa9];
const TYPING_PATCH: [u8; 4] = [0xc0, 0x03, 0x5f, 0xd6];

static LIBAPP_BASE: AtomicUsize = AtomicUsize::new(0);
static SILENT_TYPING: AtomicBool = AtomicBool::new(false);
static PATCH_LOCK: Mutex<()> = Mutex::new(());

#[repr(C)]
struct DlPhdrInfo {
    dlpi_addr: usize,
    dlpi_name: *const libc::c_char,
}

extern "C" {
    fn dl_iterate_phdr(
        callback: extern "C" fn(*mut DlPhdrInfo, usize, *mut libc::c_void) -> libc::c_int,
        data: *mut libc::c_void,
    ) -> libc::c_int;
}

extern "C" fn find_libapp_cb(info: *mut DlPhdrInfo, _size: usize, data: *mut libc::c_void) -> libc::c_int {
    unsafe {
        if info.is_null() || data.is_null() {
            return 0;
        }
        let info = &*info;
        if !info.dlpi_name.is_null() {
            let name = CStr::from_ptr(info.dlpi_name).to_string_lossy();
            if name.contains("libapp.so") {
                *(data as *mut usize) = info.dlpi_addr;
                return 1;
            }
        }
    }
    0
}

pub fn find_libapp_base() -> usize {
    let mut base: usize = 0;
    unsafe {
        dl_iterate_phdr(find_libapp_cb, (&mut base as *mut usize) as *mut libc::c_void);
    }
    base
}

pub fn init_libapp(base: usize) {
    LIBAPP_BASE.store(base, Ordering::Release);
}

fn clear_cache(start: usize, end: usize) {
    #[cfg(target_arch = "aarch64")]
    unsafe {
        let mut address = start & !63usize;
        while address < end {
            core::arch::asm!(
                "dc cvau, {0}",
                "dsb ish",
                "ic ivau, {0}",
                "dsb ish",
                "isb",
                in(reg) address,
                options(nostack, preserves_flags),
            );
            address += 64;
        }
    }
    #[cfg(not(target_arch = "aarch64"))]
    {
        let _ = (start, end);
    }
}

fn write_memory(target: usize, bytes: &[u8]) -> bool {
    unsafe {
        let page = libc::sysconf(libc::_SC_PAGESIZE) as usize;
        let page = if page == 0 { 4096 } else { page };
        let start = target & !(page - 1);
        let end = (target + bytes.len() + page - 1) & !(page - 1);
        if libc::mprotect(
            start as *mut libc::c_void,
            end - start,
            libc::PROT_READ | libc::PROT_WRITE | libc::PROT_EXEC,
        ) != 0
        {
            log::error(&format!(
                "mprotect RWX failed for 0x{target:x}: {}",
                std::io::Error::last_os_error()
            ));
            return false;
        }
        std::ptr::copy_nonoverlapping(bytes.as_ptr(), target as *mut u8, bytes.len());
        clear_cache(target, target + bytes.len());
        if libc::mprotect(
            start as *mut libc::c_void,
            end - start,
            libc::PROT_READ | libc::PROT_EXEC,
        ) != 0
        {
            log::warn(&format!("mprotect RX restore failed for 0x{start:x}"));
        }
    }
    true
}

/// Returns 1 when patched/already patched, 0 on mismatch, -1 on memory error.
fn patch_bytes(
    base: usize,
    offset: usize,
    original: &[u8],
    patch: &[u8],
    name: &str,
) -> i32 {
    let target = base + offset;
    if original.len() != patch.len() {
        return 0;
    }
    unsafe {
        let current = std::slice::from_raw_parts(target as *const u8, patch.len());
        if current == patch {
            return 1;
        }
        if current != original {
            log::error(&format!(
                "{name} bytes mismatch at libapp.so+0x{offset:x}; unsupported Discord build?"
            ));
            return 0;
        }
    }
    if !write_memory(target, patch) {
        return -1;
    }
    log::info(&format!(
        "patched Phoenix {name} at libapp.so+0x{offset:x}"
    ));
    1
}

pub fn patch_gate(base: usize) -> bool {
    let _guard = PATCH_LOCK.lock().unwrap_or_else(|e| e.into_inner());
    let producer = patch_bytes(
        base,
        ACCESS_FN_OFFSET,
        &ACCESS_FN_ORIG,
        &ACCESS_FN_PATCH,
        "ClientAccessGate state producer",
    );
    let selector = patch_bytes(
        base,
        ACCESS_SELECTOR_OFFSET,
        &SELECTOR_ORIG,
        &SELECTOR_PATCH,
        "ClientAccessGate selector",
    );
    producer == 1 && selector == 1
}

pub fn silent_typing_enabled() -> bool {
    SILENT_TYPING.load(Ordering::Acquire)
}

pub fn set_silent_typing(enabled: bool) -> bool {
    #[cfg(not(target_os = "android"))]
    {
        SILENT_TYPING.store(enabled, Ordering::Release);
        log::info(&format!("host simulation: silent typing enabled={enabled}"));
        return true;
    }
    #[cfg(target_os = "android")]
    {
    let _guard = PATCH_LOCK.lock().unwrap_or_else(|e| e.into_inner());
    let base = LIBAPP_BASE.load(Ordering::Acquire);
    if base == 0 {
        log::warn("silent typing: libapp.so base unavailable");
        return false;
    }
    let target = base + TYPING_OFFSET;
    let (want, other, action) = if enabled {
        (&TYPING_PATCH, &TYPING_ORIG, "patched")
    } else {
        (&TYPING_ORIG, &TYPING_PATCH, "restored")
    };
    unsafe {
        let current = std::slice::from_raw_parts(target as *const u8, 4);
        if current == want.as_slice() {
            SILENT_TYPING.store(enabled, Ordering::Release);
            return true;
        }
        if current != other.as_slice() {
            log::error(&format!(
                "silent typing bytes mismatch at libapp.so+0x{TYPING_OFFSET:x}; unsupported Discord build?"
            ));
            return false;
        }
    }
    if !write_memory(target, want) {
        return false;
    }
    SILENT_TYPING.store(enabled, Ordering::Release);
    log::info(&format!(
        "Phoenix silent typing {action} at libapp.so+0x{TYPING_OFFSET:x} (enabled={enabled})"
    ));
    true
    }
}
