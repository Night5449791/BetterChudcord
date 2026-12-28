use std::fs;
use std::sync::{Arc, LazyLock};
use std::time::{Duration, Instant};

use rquickjs::context::EvalOptions;
use rquickjs::{CatchResultExt, Context, Function, Object, Persistent, Runtime};
use serde_json::{json, Value};

use crate::host::Shared;
use crate::{hooks, host, log};

include!(concat!(env!("OUT_DIR"), "/builtin_plugins.rs"));

const PRELUDE: &str = include_str!("../../android/app/src/main/assets/phoenix/prelude.js");
const POLYFILLS: &str = include_str!("../../android/app/src/main/assets/phoenix/polyfills.js");
const HOST_JS: &str = include_str!("../../android/app/src/main/assets/phoenix/host.js");
const API_JS: &str = include_str!("../../android/app/src/main/assets/phoenix/betterchudcord.js");

static PRELUDE_SCRIPT: LazyLock<String> = LazyLock::new(|| format!("{POLYFILLS}\n{PRELUDE}\n"));

const MEMORY_LIMIT: usize = 128 << 20;
const STACK_LIMIT: usize = 1 << 20;

struct Source {
    name: String,
    manifest_json: String,
    code: String,
}

struct LiveContext {
    // Dropped before `context` so the persistent value goes away first.
    bridge: Persistent<Object<'static>>,
    context: Context,
}

struct Loaded {
    live: Option<LiveContext>,
    running: bool,
}

struct Engine {
    // Dropped before `runtime`.
    loaded: Vec<Loaded>,
    shared: Arc<Shared>,
    runtime: Runtime,
    last_mtime: Option<std::time::SystemTime>,
    last_plugin_mtime: Option<std::time::SystemTime>,
}

#[cfg(not(target_os = "android"))]
pub fn run_sim(files_dir: &str) {
    let shared = Shared::new(files_dir);
    let mut engine = match Engine::new(shared.clone()) {
        Ok(engine) => engine,
        Err(err) => {
            log::error(&format!("sim engine failed: {err}"));
            return;
        }
    };
    engine.load_all();
    let start = Instant::now();
    while start.elapsed() < Duration::from_secs(2) {
        engine.fire_due_timers();
        engine.drain_jobs();
        std::thread::sleep(Duration::from_millis(10));
    }
    log::info(&format!(
        "sim finished, silent typing enabled={}",
        hooks::silent_typing_enabled()
    ));
}

pub fn run(files_dir: &str, _libapp_base: usize) {
    let shared = Shared::new(files_dir);
    log::info(&format!(
        "Phoenix runtime starting (files={}, plugin_dir={})",
        shared.files_dir.display(),
        shared.plugin_dir.display()
    ));

    let mut engine = match Engine::new(shared.clone()) {
        Ok(engine) => engine,
        Err(err) => {
            log::error(&format!("Phoenix runtime failed to start: {err}"));
            return;
        }
    };
    engine.load_all();

    let mut last_check = Instant::now();
    loop {
        engine.fire_due_timers();
        engine.drain_jobs();

        if last_check.elapsed() >= Duration::from_millis(400) {
            last_check = Instant::now();
            let settings_changed = shared.settings_mtime() != engine.last_mtime;
            let plugins_changed = shared.plugin_dir_mtime() != engine.last_plugin_mtime;
            if settings_changed || plugins_changed {
                log::info(if settings_changed {
                    "equicord-settings.json changed; reloading Phoenix plugins"
                } else {
                    "phoenix-plugins folder changed; reloading Phoenix plugins"
                });
                engine.reload();
            }
        }
        std::thread::sleep(Duration::from_millis(10));
    }
}

impl Engine {
    fn new(shared: Arc<Shared>) -> Result<Self, String> {
        let runtime = Self::new_runtime()?;
        Ok(Self {
            loaded: Vec::new(),
            shared,
            runtime,
            last_mtime: None,
            last_plugin_mtime: None,
        })
    }

    fn new_runtime() -> Result<Runtime, String> {
        let runtime = Runtime::new().map_err(|err| err.to_string())?;
        runtime.set_memory_limit(MEMORY_LIMIT);
        runtime.set_max_stack_size(STACK_LIMIT);
        Ok(runtime)
    }

    fn load_all(&mut self) {
        self.loaded.clear();
        hooks::set_silent_typing(false);

        let mut sources: Vec<Source> = Vec::new();
        for (file_name, code) in BUILTIN_PLUGINS {
            if let Some(source) = parse_source(file_name, code) {
                sources.push(source);
            }
        }
        if let Ok(entries) = fs::read_dir(&self.shared.plugin_dir) {
            let mut paths: Vec<_> = entries.flatten().map(|entry| entry.path()).collect();
            paths.sort();
            for path in paths {
                if path.extension().and_then(|ext| ext.to_str()) != Some("js") {
                    continue;
                }
                let file_name = path
                    .file_name()
                    .map(|name| name.to_string_lossy().into_owned())
                    .unwrap_or_else(|| "unknown.js".to_owned());
                let Ok(code) = fs::read_to_string(&path) else {
                    continue;
                };
                let Some(source) = parse_source(&file_name, &code) else {
                    continue;
                };
                if let Some(existing) = sources.iter_mut().find(|item| item.name == source.name) {
                    *existing = source;
                } else {
                    sources.push(source);
                }
            }
        }

        log::info(&format!("Phoenix runtime found {} plugin source(s)", sources.len()));
        for source in sources {
            self.load_source(source);
        }
        self.last_mtime = self.shared.settings_mtime();
        self.last_plugin_mtime = self.shared.plugin_dir_mtime();
    }

    fn load_source(&mut self, source: Source) {
        let owner = self.loaded.len();
        let name = source.name.clone();
        match self.materialize(owner, &source) {
            Ok((live, enabled)) => {
                log::info(&format!("loaded plugin {name} (enabled={enabled})"));
                if enabled {
                    match self.start_live(&live) {
                        Ok(_) => {
                            log::info(&format!("started plugin {name}"));
                        }
                        Err(err) => {
                            log::warn(&format!("{name}: start failed: {err}"));
                        }
                    }
                    self.drain_jobs();
                }
                self.loaded.push(Loaded {
                    live: Some(live),
                    running: enabled,
                });
            }
            Err(err) => {
                log::error(&format!("{name}: failed to load: {err}"));
            }
        }
    }

    fn materialize(
        &self,
        owner: usize,
        source: &Source,
    ) -> Result<(LiveContext, bool), String> {
        let context = Context::full(&self.runtime).map_err(|err| err.to_string())?;
        let result = context.with(|ctx| {
            let run = || -> rquickjs::Result<(bool, bool, Persistent<Object<'static>>)> {
                let globals = ctx.globals();
                globals.set("__bcPluginName", source.name.clone())?;
                globals.set("__bcManifestJson", source.manifest_json.clone())?;
                globals.set(
                    "__bcNative",
                    host::native_object(&ctx, &self.shared, owner, &source.name)?,
                )?;
                ctx.eval::<(), _>(HOST_JS)?;
                let host_object: Object = globals.get("__bcHost")?;
                let enabled: bool = globals.get("__bcEnabled")?;

                let setup: Function = ctx.eval(PRELUDE_SCRIPT.as_str())?;
                let manifest = ctx.json_parse(source.manifest_json.clone())?;
                let bridge: Object = setup.call((host_object, manifest))?;

                ctx.eval::<(), _>(API_JS)?;

                let mut options = EvalOptions::default();
                options.filename = Some(format!("{}.js", source.name));
                ctx.eval_with_options::<(), _>(source.code.as_str(), options)?;

                let ready: bool = bridge.get::<_, Function>("ready")?.call(())?;
                Ok((ready, enabled, Persistent::save(&ctx, bridge)))
            };
            run().catch(&ctx).map_err(|err| err.to_string())
        });
        let (ready, enabled, bridge) = result?;
        if !ready {
            return Err("plugin never called definePlugin".to_owned());
        }
        Ok((
            LiveContext {
                bridge,
                context,
            },
            enabled,
        ))
    }

    fn start_live(&self, live: &LiveContext) -> Result<bool, String> {
        let result = live.context.with(|ctx| {
            let run = || -> rquickjs::Result<bool> {
                let bridge = live.bridge.clone().restore(&ctx)?;
                let start: Function = bridge.get("start")?;
                let has_tab: bool = start.call::<_, bool>(())?;
                Ok(has_tab)
            };
            run().catch(&ctx).map_err(|err| err.to_string())
        });
        let _ = live.context.with(|ctx| {
            let _ = ctx.drain_jobs();
        });
        result
    }

    fn stop_live(&self, live: &LiveContext) {
        let _ = live.context.with(|ctx| {
            let run = || -> rquickjs::Result<()> {
                let bridge = live.bridge.clone().restore(&ctx)?;
                if let Ok(stop) = bridge.get::<_, Function>("stop") {
                    stop.call::<_, ()>(())?;
                }
                Ok(())
            };
            let _ = run().catch(&ctx);
        });
        let _ = live.context.with(|ctx| {
            let _ = ctx.drain_jobs();
        });
    }

    fn fire_due_timers(&mut self) {
        let due = self
            .shared
            .timers
            .lock()
            .unwrap_or_else(|e| e.into_inner())
            .take_due(Instant::now());
        for (owner, id) in due {
            let Some(live) = self.loaded.get(owner).and_then(|loaded| loaded.live.as_ref()) else {
                continue;
            };
            let _ = live.context.with(|ctx| {
                let run = || -> rquickjs::Result<()> {
                    let bridge = live.bridge.clone().restore(&ctx)?;
                    let timer: Function = bridge.get("timer")?;
                    timer.call::<_, ()>((id,))?;
                    Ok(())
                };
                if let Err(err) = run().catch(&ctx) {
                    log::warn(&format!("plugin timer failed: {err}"));
                }
            });
        }
    }

    fn drain_jobs(&self) {
        for loaded in &self.loaded {
            let Some(live) = loaded.live.as_ref() else {
                continue;
            };
            let _ = live.context.with(|ctx| {
                for _ in 0..64 {
                    if ctx.drain_jobs().is_ok() {
                        break;
                    }
                }
            });
            break;
        }
    }

    fn reload(&mut self) {
        for loaded in &self.loaded {
            if loaded.running {
                if let Some(live) = loaded.live.as_ref() {
                    self.stop_live(live);
                }
            }
        }
        self.loaded.clear();
        hooks::set_silent_typing(false);
        match Self::new_runtime() {
            Ok(runtime) => {
                self.runtime = runtime;
                self.load_all();
            }
            Err(err) => {
                log::error(&format!("Phoenix runtime could not restart: {err}"));
            }
        }
    }
}

fn parse_source(file_name: &str, code: &str) -> Option<Source> {
    let mut name: Option<String> = None;
    let mut description = String::new();
    let mut authors: Vec<Value> = Vec::new();
    let mut tags: Vec<String> = Vec::new();
    let mut enabled_by_default = false;

    for line in code.lines() {
        let trimmed = line.trim();
        if trimmed.is_empty() || (trimmed.starts_with("//") && !trimmed.starts_with("// @")) {
            continue;
        }
        if !trimmed.starts_with("// @") {
            break;
        }
        let rest = &trimmed[4..];
        let (key, value) = match rest.split_once(char::is_whitespace) {
            Some((key, value)) => (key, value.trim()),
            None => (rest, ""),
        };
        match key {
            "name" => name = Some(value.to_owned()),
            "description" => description = value.to_owned(),
            "author" => authors.push(parse_author(value)),
            "tags" => {
                tags = value
                    .split(',')
                    .map(|tag| tag.trim().to_owned())
                    .filter(|tag| !tag.is_empty())
                    .collect();
            }
            "enabled" => enabled_by_default = value.eq_ignore_ascii_case("true"),
            _ => {}
        }
    }

    let name = name?;
    if name.is_empty() || !name.chars().all(|c| c.is_ascii_alphanumeric()) {
        log::warn(&format!("ignoring plugin {file_name}: invalid name {name:?}"));
        return None;
    }

    let manifest = json!({
        "name": name,
        "description": description,
        "authors": authors,
        "tags": tags,
        "enabledByDefault": enabled_by_default,
    });
    Some(Source {
        name,
        manifest_json: manifest.to_string(),
        code: code.to_owned(),
    })
}

fn parse_author(value: &str) -> Value {
    let parts: Vec<&str> = value.split_whitespace().collect();
    if parts.len() >= 2 {
        let last = parts[parts.len() - 1];
        if !last.is_empty() && last.chars().all(|c| c.is_ascii_digit()) {
            return json!({
                "name": parts[..parts.len() - 1].join(" "),
                "id": last,
            });
        }
    }
    json!({ "name": value })
}
