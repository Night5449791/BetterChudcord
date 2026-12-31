# BetterChudcord

BetterChudcord is an LSPosed module for the official Discord Android app (`com.discord`). It adds
Equicord-style extras without modifying Discord's APK, and it comes with its own manager app so
you don't have to edit JSON files by hand.

The manager lets you choose between two clients:

- **Phoenix (recommended)** — Discord's native Rust client, extended with our Rust plugin runtime
  (QuickJS) and Equicord 2 plugin support.
- **ReactJS (legacy)** — Discord's classic React Native client with the BetterChudcord Hermes
  bundle injected before Discord's own bundle.

> New here? Jump to [Install](#install), then [Using the manager](#using-the-manager).
> Developers: [Build from source](#build-from-source) and
> [docs/PHOENIX_API.md](docs/PHOENIX_API.md) are the next stops.

Current version: **0.8.0 (28)**. Tested with Discord **361.5 Alpha (361205)** on Android arm64;
the legacy bundle was also tested on Discord **359.20 Stable**.

## What's inside

| Part | Where | What it does |
|---|---|---|
| Manager app | `lib/`, `android/` | Flutter app built with `prism_ui`. Switch clients, manage plugins/settings, import plugins, read logs, pick the UI language |
| Android host | `android/app/src/main/kotlin/...` | LSPosed entry point (`Main.kt`), manager backend (`ManagerBridge.kt`), Flutter activity (`MainActivity.kt`) |
| Phoenix runtime | `phoenix/` | Rust + QuickJS runtime that patches the Phoenix access gate, loads plugins, runs native hooks |
| Phoenix JS layer | `android/app/src/main/assets/phoenix/` | Equicord 2 compatibility (`prelude.js`, `polyfills.js`), host adapter (`host.js`), BetterChudcord API (`betterchudcord.js`) |
| Bundled plugins | `android/app/src/main/assets/phoenix-plugins/` | None bundled at present; `index.json` holds metadata and settings schema for the manager |
| Legacy bundle | `bundle/` | ReactJS Hermes bundle source (esbuild + Hermes compiler) |
| Docs | `docs/PHOENIX_API.md`, `TODO.md`, `AGENTS.md` | API reference, roadmap, contributor notes |

## Install

1. Install the module APK (`app-release.apk` from CI or a local build).
2. Open LSPosed (or a compatible manager), enable **BetterChudcord**, and scope it to
   **Discord (`com.discord`)**.
3. Fully close Discord and open it again. (If LSPosed asks for a device restart after first
   enabling the module, follow LSPosed's prompt.)
4. Open the **BetterChudcord** manager app to pick a client, plugins and settings.

All builds use one external PKCS12 signing key (alias `night5449791`) injected by CI from the
repository secrets `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`
and `ANDROID_KEY_PASSWORD`; no private key or password is stored in the repo. New builds can be
installed over old ones without losing the LSPosed scope.

## Using the manager

The manager is organised into five categories at the bottom:

- **Home** — a quick summary of module/Discord versions, LSPosed connection, runtime info and
  shortcuts (open Discord, open Discord's app info, refresh). `Home → Overview → Health` shows
  whether the Phoenix gate bypass and plugins loaded.
- **Discord** — switch between **ReactJS (legacy)** and **Phoenix (Rust)**, check which native
  hooks are active, open Discord, and inspect Discord's package version.
- **Plugins** — browse bundled plugins (search + tag filters), toggle them, and open a plugin to
  see **Overview**, **Settings** (editable settings from the plugin schema) or **Raw** JSON.
  `Plugins → External` lists imported plugins (enable/delete); `Plugins → Install` imports a
  plugin from a URL or a local `.js` file.
- **Settings** — `Core` edits legacy ReactJS options (No Track, Developer Settings, Silent
  Typing, Animation Speed) plus the **manager language**; `Phoenix` shows runtime info
  and lets you reset plugin overrides; `Legacy` edits the old ReactJS plugin switches and
  FakeNitro options.
- **Runtime** — engine/hook status, runtime logs (all / plugin-related / errors) mirrored from
  Discord, and paths/versions for troubleshooting.

### In-Discord settings (Phoenix)

When Discord runs in **Phoenix** mode, open your profile → **Settings**. A **BetterChudcord** row is
inserted right after the first settings rows (Account / Content & Social / Data & Privacy) and
opens a native in-app settings page styled like Discord's own. It offers:

- **No Track** — gates Sentry, AppsFlyer and crash-reporting hooks live.
- **Fake Nitro** — bypasses Phoenix's Nitro emoji capability check; full emoji/sticker CDN link
  conversion and the remaining Fake Nitro options are still pending.

Both switches read and write `settings.json`, the same file the manager syncs; edits persist across
Discord restarts, though the manager screen still shows its last saved remote value until edited
again. Features that exist only in the ReactJS client (including Silent Typing) are listed as not
yet available on Phoenix.

### Manager language

`Settings → Core → General → Manager language` switches between **简体中文** and **English**.
This only changes the manager app itself; Discord is not affected. The choice is stored in the
manager's own preferences (`manager_prefs.xml`) and defaults to the system language (Chinese →
Simplified Chinese, otherwise English).

### Switching clients

Pick **ReactJS (legacy)** or **Phoenix (Rust)** in `Discord → Client → Launch mode` (or
`Home → Quick → Client`). The setting is written to Discord's `discord_fat_client` preference
through LSPosed remote preferences. Fully close Discord and reopen it to apply.

### Plugins

- **Bundled plugins**: none at present — the Phoenix `SilentTyping` plugin and typing hook were
  removed (Silent Typing remains available in the legacy ReactJS client). Plugin enable flags and
  settings still live in `equicord-settings.json`, and the Rust runtime reloads plugins within
  about 400 ms.
- **External plugins** are Equicord 2-compatible `.js` bundles. Import one from a URL or the
  Android file picker; the manager stores it, syncs it through LSPosed remote files, and the
  module copies it into Discord's `files/betterchudcord/phoenix-plugins/`. The runtime picks up
  the new file automatically.
- A plugin file needs a manifest header, for example:
  ```js
  // @name MyPlugin
  // @description Does something useful
  // @author Your Name
  // @tags Chat
  // @enabled false
  ```
  Plugin bundles are esbuild IIFEs that call `equicord.definePlugin(...)`. See
  [docs/PHOENIX_API.md](docs/PHOENIX_API.md) for the full API, settings schema, `dataStore`,
  `betterchudcord` global and examples.

### Where settings live

Inside Discord's data directory (`/data/data/com.discord/files/betterchudcord/`):

| File / folder | Used by |
|---|---|
| `equicord-settings.json` | Phoenix plugin enable flags and per-plugin settings |
| `phoenix-plugins/*.js` | External Phoenix plugins |
| `phoenix-plugin-data/` | Plugin storage and `equicord.dataStore` files |
| `phoenix-runtime.log` | Rust runtime log (also mirrored into the manager) |
| `settings.json` | Legacy ReactJS settings |
| `plugins/*.js` | Legacy ReactJS external plugins (listed in `settings.json` → `externalPlugins`) |

The manager's own files live in the manager app's data directory: `external-plugins/` for
imported plugin bundles, `runtime/phoenix-runtime.log` for the mirrored log, and
`shared_prefs/manager_prefs.xml` for the manager language.

## How it works (short version)

- **Legacy ReactJS:** Kotlin hooks React Native's public `JSBundleLoader` factory methods and
  makes the returned loader load `assets://betterchudcord.bundle` from the module APK before
  Discord's own bundle. The JS bundle hooks Metro's `__d` / `__r` to build a module registry and
  apply runtime patches.
- **Phoenix:** Kotlin loads `libbetterchudcord.so`, which waits for Discord's `libapp.so`, patches
  the `ClientAccessGate` access check (after verifying the original instruction bytes), and
  starts QuickJS. Each plugin gets its own QuickJS context with the `equicord` and
  `betterchudcord` APIs.
- **Manager ↔ Discord:** the manager writes LSPosed remote preferences (`betterchudcord_native`)
  and remote files (`plugin-*.js`). `Main.kt` listens for changes and updates the files in
  Discord's data directory. Discord's runtime log is mirrored back to the manager through an
  explicit broadcast to `LogReceiver`.
- **Native hooks:** Discord 361.5 arm64 offsets are pinned in `phoenix/src/hooks.rs` and guarded
  by byte checks; an unknown Discord build is left untouched and logged.

## Build from source

### Requirements

- Node.js 20+ (CI uses 22) for the legacy Hermes bundle
- JDK 21, Android SDK platform 36, build-tools 36.0.0, NDK `27.2.12479018`
- Rust stable with the `aarch64-linux-android` target
- Flutter stable (`prism_ui ^0.2.0` needs Flutter ≥ 3.47 / Dart ≥ 3.10)

The easiest path is GitHub Actions: push to `master`/`main` (or run **Build APK** manually from
the Actions tab). It builds the Hermes bundle, tests and compiles the Rust runtime, runs
`flutter analyze`, builds the release APK, and uploads it as the **`BetterChudcord-debug`**
artifact (the artifact name is historical; the APK inside is `app-release.apk`).

To build locally, run these in order from the repo root:

```bash
# 1. Legacy Hermes bundle -> android/app/src/main/assets/betterchudcord.bundle
cd bundle
npm ci
npm run build
cd ..

# 2. Rust runtime tests (host)
cargo test --manifest-path phoenix/Cargo.toml

# 3. Rust runtime for Android arm64
#    Adjust ANDROID_HOME to your SDK location.
NDK="$ANDROID_HOME/ndk/27.2.12479018"
TOOLCHAIN="$NDK/toolchains/llvm/prebuilt/linux-x86_64"
export CC_aarch64_linux_android="$TOOLCHAIN/bin/aarch64-linux-android24-clang"
export AR_aarch64_linux_android="$TOOLCHAIN/bin/llvm-ar"
export CARGO_TARGET_AARCH64_LINUX_ANDROID_LINKER="$TOOLCHAIN/bin/aarch64-linux-android24-clang"
cargo build --manifest-path phoenix/Cargo.toml --release --target aarch64-linux-android
mkdir -p android/app/src/main/jniLibs/arm64-v8a
cp phoenix/target/aarch64-linux-android/release/libbetterchudcord.so \
   android/app/src/main/jniLibs/arm64-v8a/

# 4. Flutter manager APK
cat > android/local.properties <<EOF
sdk.dir=$ANDROID_HOME
flutter.sdk=$(dirname "$(dirname "$(which flutter)")")
EOF
flutter pub get
flutter analyze --no-fatal-infos --no-fatal-warnings
chmod +x android/gradlew
flutter build apk --release --target-platform android-arm64
```

The APK is written to `build/app/outputs/flutter-apk/app-release.apk`.

Handy dev checks:

- `cargo run --manifest-path phoenix/Cargo.toml --example sim -- /tmp/bc-sim` runs the QuickJS
  plugin engine on your computer without Android (use a scratch directory containing
  `betterchudcord/equicord-settings.json` and optional plugins under
  `betterchudcord/phoenix-plugins/`).
- `cargo test --manifest-path phoenix/Cargo.toml` runs the Rust test in `phoenix/tests/runtime.rs`.

## Legacy ReactJS client notes

The legacy client keeps the old BetterChudcord bundle and settings page:

- Core options: No Track, Developer Settings, Silent Typing, Animation Speed (native hook,
  0.1×–5×).
- Built-in plugins: FakeNitro, Don't Round My Timestamps, Unindent, Hide Typing Indicator,
  Platform Spoof (iOS), Hide Friend Request Badge, plus the generated Equicord catalog (unported
  entries stay disabled with a "Not ported yet" note).
- External ReactJS plugins go in `files/betterchudcord/plugins/<file>.js` and must be listed in
  `settings.json` → `externalPlugins`. They can use the legacy `betterchudcord.metro`,
  `betterchudcord.patcher`, `betterchudcord.settings` API or the CommonJS-style Equicord shims
  (`require("@webpack")`, `@webpack/common`, `@api/Settings`, `@api/MessageEvents`, `@utils/*`)
  implemented in `bundle/src/`. Unknown virtual modules resolve to warning stubs so plugins can
  still load.
- Equicord's regex `patches` target Discord's JavaScript source, which does not exist in Hermes
  bytecode; translate them to runtime hooks or pre-send/edit listeners instead.

## Known limitations

- Phoenix native hooks target Discord **361.5 Alpha (361205) arm64** with pinned offsets.
  Locators and multi-version tables are still on the roadmap, so a Discord update may disable
  hooks until offsets are updated.
- Phoenix has no bundled **Silent Typing** plugin and no native typing hook; Silent Typing is only
  available in the legacy ReactJS client.
- Many Equicord gateway/REST/store/UI APIs are still safe stubs in Phoenix; plugins load, but
  features that need live Discord data or UI slots are not ported yet.
- Legacy ReactJS features depend on Discord's internal modules; Discord updates can change R8
  names or Metro internals and require adjustments.
- Only the main Discord process is hooked; the `:phoenix` restart process is ignored.

See [TODO.md](TODO.md) for the full list of remaining work.

## Credits and license

Inspired by RevengeXposed / Revenge, ShiggyXposed, Vendetta/Bunny, Equicord/Vencord and the
`prism_ui` project. Licensed under GPL-3.0.
