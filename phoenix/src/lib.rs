mod engine;
mod hooks;
mod host;
mod log;

#[cfg(not(target_os = "android"))]
pub fn simulate(files_dir: &str) {
    engine::run_sim(files_dir);
}

use std::sync::atomic::{AtomicBool, Ordering};
use std::time::Duration;

use jni::objects::{JClass, JString};
use jni::sys::jboolean;
use jni::JNIEnv;

static STARTED: AtomicBool = AtomicBool::new(false);

/// Called from Kotlin after the module native library is loaded into Discord's main process.
/// Idempotent; starts one background thread that waits for libapp.so, patches the Phoenix access
/// gate and then boots the Rust/QuickJS plugin runtime.
#[no_mangle]
pub extern "system" fn Java_com_betterchudcord_xposed_PhoenixRuntime_nativeInit<'local>(
    mut env: JNIEnv<'local>,
    _class: JClass<'local>,
    data_dir: JString<'local>,
) -> jboolean {
    let data_dir: String = match env.get_string(&data_dir) {
        Ok(value) => value.into(),
        Err(err) => {
            log::error(&format!("nativeInit could not read dataDir: {err}"));
            return 0;
        }
    };

    if STARTED.swap(true, Ordering::SeqCst) {
        return 1;
    }

    log::set_log_file(std::path::PathBuf::from(format!(
        "{data_dir}/files/betterchudcord/phoenix-runtime.log"
    )));
    log::info(&format!("nativeInit dataDir={data_dir}"));

    let result = std::thread::Builder::new()
        .name("betterchudcord-phoenix".to_owned())
        .spawn(move || {
            let mut base = 0usize;
            for _ in 0..1500 {
                base = hooks::find_libapp_base();
                if base != 0 {
                    break;
                }
                std::thread::sleep(Duration::from_millis(20));
            }
            if base == 0 {
                log::info("libapp.so not found within 30s; Phoenix runtime idle");
                return;
            }
            hooks::init_libapp(base);
            if hooks::patch_gate(base) {
                log::info("Phoenix ClientAccessGate bypass active");
            } else {
                log::warn("Phoenix ClientAccessGate bypass was not applied");
            }
            let files_dir = format!("{data_dir}/files");
            engine::run(&files_dir, base);
        });

    match result {
        Ok(_) => 1,
        Err(err) => {
            STARTED.store(false, Ordering::SeqCst);
            log::error(&format!("nativeInit thread failed: {err}"));
            0
        }
    }
}
