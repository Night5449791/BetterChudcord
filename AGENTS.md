# AGENTS.md — BetterChudcord

Friendly, practical notes for anyone (human or AI) working in this repo.
For the big picture read `README.md`; for the plugin API read `docs/PHOENIX_API.md`;
for what is still left to do read `TODO.md`.

## What this project is

BetterChudcord is an LSPosed module for the official Discord Android app (`com.discord`).
It has **two clients** you can switch between in the manager app:

- **Phoenix (recommended)** — Discord's native Rust client plus our Rust plugin runtime
  (`phoenix/`, QuickJS via `rquickjs`). It patches the Phoenix access gate and loads Equicord 2
  plugin bundles; there is no built-in Silent Typing plugin or typing hook (Silent Typing remains
  available in the legacy ReactJS client).
- **ReactJS (legacy)** — Discord's classic React Native client with our Hermes bundle
  injected before Discord's own bundle (`bundle/` → `android/app/src/main/assets/betterchudcord.bundle`).

The manager is a Flutter app using `prism_ui` (`lib/`), backed by Kotlin/LSPosed code under
`android/app/src/main/kotlin/com/betterchudcord/xposed/`. The manager talks to the host over
`MethodChannel("com.betterchudcord.xposed/manager")` (`MainActivity.kt` → `ManagerBridge.kt`).

## Where things live

| Path | What it does |
|---|---|
| `lib/main.dart`, `lib/ui/*.dart` | Flutter manager UI (5 categories → tabs → subtabs) |
| `lib/manager_controller.dart`, `lib/manager_api.dart` | Manager state and MethodChannel calls |
| `lib/l10n.dart` | Manager-only English / Simplified Chinese strings (`context.t(...)`) |
| `android/app/src/main/kotlin/.../Main.kt` | LSPosed entry point inside Discord: legacy bundle hook, Phoenix runtime load, remote-pref sync, log mirror |
| `android/app/src/main/kotlin/.../ManagerBridge.kt` | Manager backend: plugin list/settings, external plugin files, legacy settings, language |
| `android/app/src/main/kotlin/.../MainActivity.kt` | Flutter host + MethodChannel handlers + file picker |
| `phoenix/` | Rust Phoenix runtime: `engine.rs`, `host.rs`, `hooks.rs`, `lib.rs`, vendored `rquickjs-sys` |
| `android/app/src/main/assets/phoenix/` | `prelude.js` / `polyfills.js` (Equicord 2), `host.js`, `betterchudcord.js` |
| `android/app/src/main/assets/phoenix-plugins/` | No bundled plugins at present; manager metadata (`index.json`) |
| `bundle/` | Legacy ReactJS bundle source (esbuild + Hermes compiler) |

## Build and test (the CI workflow is the source of truth)

`.github/workflows/build.yml` runs these in order. Keep that order: the APK packages both the
Hermes bundle and the compiled Rust `.so`.

1. **Legacy Hermes bundle** (only needed if `bundle/` or `assets/betterchudcord.bundle` changed):
   ```bash
   cd bundle && npm ci && npm run build && cd ..
   ```
2. **Rust runtime tests (host, no NDK needed):**
   ```bash
   cargo test --manifest-path phoenix/Cargo.toml
   cargo run --manifest-path phoenix/Cargo.toml --example sim -- /tmp/bc-sim
   ```
   `sim` runs a plugin directory for ~2 seconds without Android and is the fastest way to check
   JS API / settings / storage changes.
3. **Rust runtime for Android arm64** (NDK `27.2.12479018`):
   ```bash
   NDK="$ANDROID_HOME/ndk/27.2.12479018"
   TOOLCHAIN="$NDK/toolchains/llvm/prebuilt/linux-x86_64"
   export CC_aarch64_linux_android="$TOOLCHAIN/bin/aarch64-linux-android24-clang"
   export AR_aarch64_linux_android="$TOOLCHAIN/bin/llvm-ar"
   export CARGO_TARGET_AARCH64_LINUX_ANDROID_LINKER="$TOOLCHAIN/bin/aarch64-linux-android24-clang"
   cargo build --manifest-path phoenix/Cargo.toml --release --target aarch64-linux-android
   mkdir -p android/app/src/main/jniLibs/arm64-v8a
   cp phoenix/target/aarch64-linux-android/release/libbetterchudcord.so \
      android/app/src/main/jniLibs/arm64-v8a/
   ```
4. **Flutter manager APK** (needs `android/local.properties` with `sdk.dir` and `flutter.sdk`):
   ```bash
   flutter pub get
   flutter analyze --no-fatal-infos --no-fatal-warnings
   chmod +x android/gradlew
   flutter build apk --release --target-platform android-arm64
   ```
   Output: `build/app/outputs/flutter-apk/app-release.apk`.
   CI uploads it as artifact `BetterChudcord-debug` (the artifact name is old; the APK is release).

If a local Flutter/Android/Rust toolchain is missing, push a branch and let GitHub Actions build;
that is how this project is normally shipped.

## Quirks that will bite you

- **Vendored QuickJS bindings:** `rquickjs-sys` is vendored at `phoenix/vendor/rquickjs-sys`
  and patched in `phoenix/Cargo.toml`. Bindgen is off; `src/bindings/aarch64-linux-android.rs`
  is a copy of the GNU binding. Do not enable bindgen or regenerate bindings without a working
  NDK header setup.
- **Adding a bundled Phoenix plugin:** add the `.js` to
  `android/app/src/main/assets/phoenix-plugins/` (embedded by `phoenix/build.rs`, so the Rust
  `.so` must be rebuilt) **and** add an entry to `phoenix-plugins/index.json` so the manager can
  show its description and settings schema. If `index.json` is missing, `ManagerBridge` falls
  back to scanning `// @name` headers.
- **Pinned hooks:** `phoenix/src/hooks.rs` has hard-coded offsets for Discord 361.5 Alpha
  (`361205`, arm64) — ClientAccessGate (`0x3904894`, `0x3916308`) and FakeNitro emoji capability
  (`0x2b3fd98`) — and checks the original instruction bytes before patching. If bytes do not
  match, leave the build untouched and log it. Never blindly "fix" offsets for a new Discord
  version — add locators / version tables instead.
- **Toolchain pins:** Gradle wrapper `9.5.0`, AGP `9.3.1`, Kotlin `2.4.20`,
  `android.newDsl=false`, `android.builtInKotlin=false`, Flutter stable with `prism_ui ^0.2.0`
  (needs Flutter ≥ 3.47 / Dart ≥ 3.10). Release builds use R8 + `proguard-rules.pro`, which keeps
  `com.betterchudcord.xposed.**`.
- **Versions:** bump both `pubspec.yaml` (`0.8.0+28`) and
  `android/app/build.gradle.kts` (`versionCode` / `versionName`) together.
- **Signing:** all builds use the external unified PKCS12 key (alias `night5449791`) injected
  through the `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS` and
  `ANDROID_KEY_PASSWORD` repository secrets. Never commit a keystore or password. The stable key
  lets `pm install -r` keep the module's LSPosed signature.
- **Manager language is manager-only:** stored in the manager's own `manager_prefs.xml`
  (`manager_language`: `zh` or `en`) and never pushed to LSPosed remote preferences. Every new
  UI string must go through `context.t(...)` in `lib/l10n.dart`, with both English and Chinese
  entries.
- **Settings sync:** the manager writes LSPosed remote preferences under
  `betterchudcord_native` (`client_mode`, `phoenix_plugins`, `phoenix_plugin_settings`,
  `legacy_settings`, `external_plugins_revision`) and remote files (`plugin-<name>.js`).
  `Main.kt` listens for changes and writes `equicord-settings.json` / `settings.json` inside
  Discord. Keep Phoenix settings (`equicord-settings.json`) and legacy ReactJS settings
  (`settings.json`) separate. The in-Discord Phoenix menu (`PhoenixMenu.kt`, injected into
  `settings-phone` only when `discord_fat_client`'s `launch_client` is `phoenix`) writes those
  same two files directly. `Main.kt` caches the last applied remote `legacy_settings` in
  `betterchudcord_sync` and only merges it when the manager changes it, so in-app No Track edits
  survive Discord restarts (LSPosed remote preferences are read-only from the Discord process).
- **Reload timing:** the Rust runtime reloads when `equicord-settings.json` changes, or when the
  `phoenix-plugins/` directory's mtime changes (polled every ~400 ms). When replacing a plugin
  file, write a temp file and rename it so the directory mtime changes; overwriting in place may
  not trigger a reload.
- **Log mirror:** Discord's `files/betterchudcord/phoenix-runtime.log` is polled every 2 s and
  sent by explicit broadcast to `LogReceiver` in the manager app (manager side:
  `files/runtime/phoenix-runtime.log`). Discord's private storage is not directly readable by
  the manager app.

## Testing on the phone

- **Never reboot the test phone** (hard or soft). Verify changes by force-stopping and
  relaunching Discord / the manager:
  `adb shell "su -c 'am force-stop com.discord'"` then launch it again.
- Silent install: `adb push <apk> /data/local/tmp/bc.apk` then
  `adb shell "su -c 'pm install -r /data/local/tmp/bc.apk'"`.
- The test device is rooted with KernelSU + LSPosed. Use the LSPosed module, not Frida. The
  module must stay enabled and scoped to `com.discord`.
- Where to look when something fails:
  - Rust runtime: `/data/data/com.discord/files/betterchudcord/phoenix-runtime.log` and
    `adb logcat -s BetterChudcordPhoenix`.
  - LSPosed module logs: `/data/adb/lspd/log/modules_*.log` (not always in logcat).
  - Manager: `Runtime → Logs` (mirrored log), or `adb exec-out screencap -p > /tmp/shot.png`.
    `adb shell uiautomator dump` exposes Flutter semantics labels for quick checks.
- Prefer testing through the manager UI/MethodChannel so the real remote-pref and sync paths are
  exercised; don't just hand-edit Discord's data files.

## Documentation habits

- Keep `README.md` and `README-zh.md` in sync, and keep the tone friendly for newcomers.
- Update `docs/PHOENIX_API.md` whenever the JS API, bridge methods, file paths or sync flow change.
- Update `TODO.md` when something is finished or a new limitation is discovered.
- `CLAUDE.md`, `.vscode/CODEBUDDY.md`, `.github/copilot-instructions.md`, `.cursorrules` and
  `.cursor/rules/betterchudcord.mdc` are short pointers back to this file.
