use std::collections::HashMap;
use std::fs;
use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicU32, Ordering};
use std::sync::{Arc, Mutex};
use std::time::{Duration, Instant, SystemTime};

use rquickjs::{Ctx, Function, Object};

use crate::log;

static NEXT_REQUEST_ID: AtomicU32 = AtomicU32::new(1);

pub struct TimerEntry {
    owner: usize,
    due: Option<Instant>,
}

pub struct TimerStore {
    next_id: u32,
    entries: HashMap<u32, TimerEntry>,
}

impl TimerStore {
    fn new() -> Self {
        Self {
            next_id: 1,
            entries: HashMap::new(),
        }
    }

    fn set(&mut self, owner: usize, wait_ms: f64) -> u32 {
        let id = self.next_id.max(1);
        self.next_id = self.next_id.wrapping_add(1).max(1);
        let wait = if wait_ms.is_finite() && wait_ms > 0.0 {
            wait_ms as u64
        } else {
            0
        };
        self.entries.insert(
            id,
            TimerEntry {
                owner,
                due: Some(Instant::now() + Duration::from_millis(wait)),
            },
        );
        id
    }

    fn restart(&mut self, id: u32, wait_ms: f64) {
        if let Some(entry) = self.entries.get_mut(&id) {
            let wait = if wait_ms.is_finite() && wait_ms > 0.0 {
                wait_ms as u64
            } else {
                0
            };
            entry.due = Some(Instant::now() + Duration::from_millis(wait));
        }
    }

    fn clear(&mut self, id: u32) {
        self.entries.remove(&id);
    }

    pub fn take_due(&mut self, now: Instant) -> Vec<(usize, u32)> {
        let mut due = Vec::new();
        for (&id, entry) in self.entries.iter_mut() {
            if entry.due.is_some_and(|deadline| deadline <= now) {
                entry.due = None;
                due.push((entry.owner, id));
            }
        }
        due.sort_unstable();
        due
    }
}

pub struct Shared {
    pub files_dir: PathBuf,
    pub plugin_dir: PathBuf,
    pub plugin_data_dir: PathBuf,
    pub settings_path: PathBuf,
    pub legacy_settings_path: PathBuf,
    pub timers: Mutex<TimerStore>,
    pub last_settings_mtime: Mutex<Option<SystemTime>>,
}

impl Shared {
    pub fn new(files_dir: &str) -> Arc<Self> {
        let files_dir = PathBuf::from(files_dir);
        let betterchudcord_dir = files_dir.join("betterchudcord");
        let plugin_dir = betterchudcord_dir.join("phoenix-plugins");
        let plugin_data_dir = betterchudcord_dir.join("phoenix-plugin-data");
        let settings_path = betterchudcord_dir.join("equicord-settings.json");
        let legacy_settings_path = betterchudcord_dir.join("settings.json");
        let _ = fs::create_dir_all(&plugin_data_dir);
        Arc::new(Self {
            files_dir,
            plugin_dir,
            plugin_data_dir,
            settings_path,
            legacy_settings_path,
            timers: Mutex::new(TimerStore::new()),
            last_settings_mtime: Mutex::new(None),
        })
    }

    pub fn settings_mtime(&self) -> Option<SystemTime> {
        fs::metadata(&self.settings_path)
            .and_then(|meta| meta.modified())
            .ok()
    }

    pub fn plugin_dir_mtime(&self) -> Option<SystemTime> {
        fs::metadata(&self.plugin_dir)
            .and_then(|meta| meta.modified())
            .ok()
    }

    pub fn read_settings(&self) -> Option<String> {
        fs::read_to_string(&self.settings_path).ok()
    }

    pub fn write_settings(&self, data: &str) -> bool {
        if !write_atomic(&self.settings_path, data) {
            return false;
        }
        let mtime = self.settings_mtime();
        *self
            .last_settings_mtime
            .lock()
            .unwrap_or_else(|e| e.into_inner()) = mtime;
        true
    }

    pub fn read_legacy_settings(&self) -> Option<String> {
        fs::read_to_string(&self.legacy_settings_path).ok()
    }

    /// Reads the manager-synced legacy settings.json so native Phoenix hooks follow the
    /// same FakeNitro switch and options as the ReactJS client.
    pub fn fake_nitro_emoji_enabled(&self) -> bool {
        let raw = match self.read_legacy_settings() {
            Some(raw) => raw,
            None => return false,
        };
        let json: serde_json::Value = match serde_json::from_str(&raw) {
            Ok(value) => value,
            Err(_) => return false,
        };
        if json.get("plugins").and_then(|p| p.get("fakeNitro")).and_then(|v| v.as_bool()) != Some(true) {
            return false;
        }
        json.get("pluginSettings")
            .and_then(|p| p.get("fakeNitro"))
            .and_then(|n| n.get("enableEmojiBypass"))
            .and_then(|v| v.as_bool())
            .unwrap_or(true)
    }

    pub fn read_storage(&self, plugin: &str) -> Option<String> {
        fs::read_to_string(self.storage_path(plugin)).ok()
    }

    pub fn write_storage(&self, plugin: &str, data: &str) -> bool {
        write_atomic(&self.storage_path(plugin), data)
    }

    pub fn read_data_store(&self, store: &str) -> Option<String> {
        fs::read_to_string(self.datastore_path(store)).ok()
    }

    pub fn write_data_store(&self, store: &str, data: &str) -> bool {
        write_atomic(&self.datastore_path(store), data)
    }

    fn storage_path(&self, plugin: &str) -> PathBuf {
        self.plugin_data_dir.join(format!("{plugin}.json"))
    }

    fn datastore_path(&self, store: &str) -> PathBuf {
        let sanitized: String = store
            .chars()
            .map(|c| {
                if c.is_ascii_alphanumeric() || c == '_' || c == '-' {
                    c
                } else {
                    '_'
                }
            })
            .collect();
        self.plugin_data_dir
            .join(format!("datastore-{sanitized}.json"))
    }
}

fn write_atomic(path: &Path, data: &str) -> bool {
    let Some(parent) = path.parent() else {
        return false;
    };
    if fs::create_dir_all(parent).is_err() {
        return false;
    }
    let tmp = path.with_extension("json.tmp");
    if fs::write(&tmp, data).is_err() {
        let _ = fs::remove_file(&tmp);
        return false;
    }
    if fs::rename(&tmp, path).is_err() {
        let _ = fs::remove_file(&tmp);
        return false;
    }
    true
}

pub fn runtime_info_json() -> String {
    serde_json::json!({
        "runtime": "betterchudcord-phoenix",
        "version": env!("CARGO_PKG_VERSION"),
        "apiVersion": 1,
        "client": "phoenix",
        "platform": "android",
        "jsEngine": "QuickJS",
        "equicordCompatibility": "equicord-2",
        "discordBuild": "361.5 (361205)",
    })
    .to_string()
}

pub fn native_object<'js>(
    ctx: &Ctx<'js>,
    shared: &Arc<Shared>,
    owner: usize,
    plugin_name: &str,
) -> rquickjs::Result<Object<'js>> {
    let native = Object::new(ctx.clone())?;

    let name = plugin_name.to_owned();
    native.set(
        "log",
        Function::new(ctx.clone(), move |level: String, message: String| {
            log::write(&level, &format!("[{name}] {message}"));
        })?,
    )?;

    let state = shared.clone();
    native.set(
        "readSettings",
        Function::new(ctx.clone(), move || -> Option<String> { state.read_settings() })?,
    )?;
    let state = shared.clone();
    native.set(
        "writeSettings",
        Function::new(ctx.clone(), move |data: String| -> bool { state.write_settings(&data) })?,
    )?;

    let name = plugin_name.to_owned();
    let state = shared.clone();
    native.set(
        "readStorage",
        Function::new(ctx.clone(), move || -> Option<String> { state.read_storage(&name) })?,
    )?;
    let name = plugin_name.to_owned();
    let state = shared.clone();
    native.set(
        "writeStorage",
        Function::new(ctx.clone(), move |data: String| -> bool {
            state.write_storage(&name, &data)
        })?,
    )?;

    let state = shared.clone();
    native.set(
        "readDataStore",
        Function::new(ctx.clone(), move |store: String| -> Option<String> {
            state.read_data_store(&store)
        })?,
    )?;
    let state = shared.clone();
    native.set(
        "writeDataStore",
        Function::new(ctx.clone(), move |store: String, data: String| -> bool {
            state.write_data_store(&store, &data)
        })?,
    )?;

    let state = shared.clone();
    native.set(
        "setTimer",
        Function::new(ctx.clone(), move |wait: f64| -> u32 {
            state
                .timers
                .lock()
                .unwrap_or_else(|e| e.into_inner())
                .set(owner, wait)
        })?,
    )?;
    let state = shared.clone();
    native.set(
        "restartTimer",
        Function::new(ctx.clone(), move |id: u32, wait: f64| {
            state
                .timers
                .lock()
                .unwrap_or_else(|e| e.into_inner())
                .restart(id, wait);
        })?,
    )?;
    let state = shared.clone();
    native.set(
        "clearTimer",
        Function::new(ctx.clone(), move |id: u32| {
            state
                .timers
                .lock()
                .unwrap_or_else(|e| e.into_inner())
                .clear(id);
        })?,
    )?;

    native.set(
        "runtimeInfo",
        Function::new(ctx.clone(), || -> String { runtime_info_json() })?,
    )?;
    native.set(
        "requestId",
        Function::new(ctx.clone(), || -> u32 {
            NEXT_REQUEST_ID.fetch_add(1, Ordering::Relaxed)
        })?,
    )?;

    Ok(native)
}
