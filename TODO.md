# BetterChudcord TODO

This list tracks what is done and what is still open after the Rust Phoenix runtime, Equicord 2
compatibility layer, BetterChudcord API and Flutter manager landed (module `0.8.0` / `28`).

If you are new here: the checked boxes below already work on Discord `361.5 Alpha` (`361205`,
arm64). The unchecked items are mostly deep native/UI work that needs reverse engineering or
larger hooks.

## Phoenix runtime (Rust + QuickJS)

- [x] Replace the old C patch helper with a Rust `libbetterchudcord.so` built with `rquickjs` (QuickJS).
- [x] Embed Equicord 2's `prelude.js` / `polyfills.js` and load unmodified Equicord 2 plugin bundles.
- [x] Add the `betterchudcord` JS API alongside the `equicord` compatibility API.
- [ ] Removed / not planned: Bundle Equicord 2's `SilentTyping` plugin and implement the Phoenix typing hook (`libapp.so+0x899C2C`); Phoenix has no bundled Silent Typing plugin or typing hook (Silent Typing remains in the legacy ReactJS client only).
- [x] Hot-reload plugins when `equicord-settings.json` changes; restore hooks when plugins are disabled.
- [x] File logging at `files/betterchudcord/phoenix-runtime.log`.
- [x] Implement `equicord.dataStore` with file-backed JSON storage (including `Map` / `Set` /
      `Date` / `RegExp` / `BigInt` / binary value packing) under `phoenix-plugin-data/`.
- [x] Export plugin metadata and settings schema to the manager via
      `assets/phoenix-plugins/index.json` (currently no bundled plugins).
- [x] Inject a **BetterChudcord** row into Phoenix's in-app Settings screen (`PhoenixMenu.kt`)
      opening a native dialog with the `No Track` switch (writes the same
      `equicord-settings.json` / `settings.json` files as the manager). Silent Typing is not
      ported to Phoenix and stays in the legacy ReactJS client.
- [x] Gate the Sentry / AppsFlyer / crash-reporting native hooks on the live `noTrack` setting.
- [x] Load external plugin `.js` bundles from `files/betterchudcord/phoenix-plugins/`, reload when
      the folder changes, and manage them from the Flutter app (import by URL / file, enable,
      delete).
- [ ] Replace pinned 361.5 offsets with runtime locators (strings + panic `Location` data) for
      `ClientAccessGate` and future hooks.
- [ ] Add build-id/version checks and multi-version offset tables for newer Discord Alpha builds.
- [ ] Port remaining BetterChudcord features to Phoenix native hooks:
  - [ ] No Track (Rust analytics/Sentry hooks in Phoenix)
  - [ ] Developer Settings
  - [x] FakeNitro emoji capability bypass (`libapp.so+0x2b3fd98`, guarded byte patch toggled
        live from `settings.json` `plugins.fakeNitro` and `pluginSettings.fakeNitro.enableEmojiBypass`)
  - [ ] FakeNitro emoji/sticker CDN link conversion, sticker/soundboard/stream quality/Clips bypasses
  - [ ] Unindent
  - [ ] Don't Round My Timestamps
  - [ ] Platform Spoof (iOS)
  - [ ] Hide Typing Indicator
  - [ ] Silent Typing (legacy ReactJS only; Phoenix plugin and typing hook removed)
  - [ ] Hide Friend Request Badge / pending count
- [ ] Wire Android Phoenix gateway frames (inbound/outbound) into `equicord.gateway` and
      BetterChudcord events.
- [ ] Wire `equicord.RestAPI` / `fetch` to Phoenix networking.
- [ ] Implement the client-state mirror for `equicord.stores` / `queryStore` from gateway and cache
      data.
- [ ] Implement commands, context menus, notifications, notices, badges, profile/member
      decorations and UI extension slots on Android Phoenix (leyline UI).
- [ ] Add plugin crash isolation: per-task timeouts/interrupt handler, memory pressure handling,
      Promise job drain limits.
- [ ] Add a JS console/log ring buffer exposed through the manager (file logging and the live log
      mirror already work; the ring-buffer API is not there yet).

## Flutter manager app

- [x] Convert the launcher app to Flutter (`lib/main.dart`, `android/` Flutter host).
- [x] New `prism_ui` interface with five categories (Home, Discord, Plugins, Settings, Runtime)
      and nested tabs/subtabs.
- [x] Dashboard: module version, Discord installed version, LSPosed service status, selected
      client, plugin sync status.
- [x] Client mode control (ReactJS / Phoenix) synced through LSPosed remote preferences.
- [x] Phoenix plugin list with enable/disable switches (reads bundled plugin manifests from module
      assets), search and tag filters, and a plugin detail page (Overview / Settings / Raw).
- [x] Per-plugin settings editor (renders Equicord `definePluginSettings` definitions from
      `index.json`, writes `equicord-settings.json`, supports reset).
- [x] Import / remove external plugin bundles from the manager (URL download, local `.js` file
      picker, enable switch, delete).
- [x] Core BetterChudcord settings editor in Flutter: No Track, Developer Settings, Silent Typing,
      Animation Speed, legacy ReactJS plugin switches, FakeNitro settings.
- [x] Runtime log viewer in the manager (All / Plugins / Errors tabs, mirrored from Discord's
      `phoenix-runtime.log`).
- [x] Runtime status pages: engine info, hook activity, paths and versions.
- [x] App icon, adaptive icon and release-mode Flutter build (R8 + resource shrinking, ~19 MB APK
      instead of the old 76 MB debug build).
- [x] Manager-only language setting (English / Simplified Chinese, default follows system,
      stored in manager prefs and not synced to Discord).
- [x] Richer MethodChannel API (plugin count, external plugins, runtime log mirror, legacy
      settings, plugin settings, language, etc.).

## Build / tests / docs

- [x] Host simulation (`cargo run --manifest-path phoenix/Cargo.toml --example sim -- <dir>`) and
      runtime test covering plugin start, storage, settings and native call.
- [x] CI checks for Dart analyzer and Rust `cargo test`.
- [x] Keep GitHub Actions caching for Cargo, Flutter and npm; upload the release APK artifact.
- [x] Document plugin authoring, API compatibility, manager usage and runtime internals in
      `README.md`, `README-zh.md`, `docs/PHOENIX_API.md` and `AGENTS.md`.
- [x] Verify on device (Discord 361.5 Alpha): Phoenix gate bypass, plugin runtime, legacy ReactJS
      bundle injection, manager client switch, plugin settings, external plugin sync, legacy
      settings write, runtime log mirror, manager language switch.
- [ ] Re-verify on the next Discord update (offsets will likely need locators/version tables).
