# BetterChudcord TODO

## Phoenix port (Rust runtime + JS plugin API)

- [x] Rust `libbetterchudcord.so` replaces the old C patch helper.
- [x] QuickJS plugin runtime inside the Discord main process (via `rquickjs`).
- [x] Equicord 2 compatibility API: vendored `prelude.js` / `polyfills.js`, plugin bundle header manifests, `equicord` global, settings/storage/timers, `equicord.native.setSilentTyping`.
- [x] BetterChudcord API (`betterchudcord` global): runtime/plugin metadata, logging, storage, settings, native capabilities, `definePlugin` bridge to Equicord.
- [x] Bundled Equicord 2 `SilentTyping` plugin bundle; Phoenix typing hook at `libapp.so+0x899c2C` (block/restore on plugin enable/disable).
- [x] Panic-location based typing locator validation for future Discord builds (currently offset is pinned to 361.5 with byte guard).
- [ ] Port remaining BetterChudcord core features to Phoenix native hooks: No Track (Rust analytics), Developer Settings, AMOLED/theme, FakeNitro, Unindent, Don't Round My Timestamps, Platform Spoof, Hide Typing Indicator, Hide Friend Request Badge.
- [ ] Wire Android Phoenix gateway frames (inbound/outbound) to `equicord.gateway` and BetterChudcord events so gateway-driven Equicord plugins work.
- [ ] Wire `equicord.RestAPI` / `fetch` to Phoenix networking.
- [ ] Implement client-state mirror (`equicord.stores`, `queryStore`) from gateway/cache events.
- [ ] Implement plugin commands, context menus, notifications, badges and UI extension slots on Android Phoenix.
- [ ] Implement `equicord.dataStore` and Equicord settings-file parity (`settings.<key>` paths).
- [ ] Support hot-reloading external plugin JS from `files/betterchudcord/phoenix-plugins/`.
- [ ] Replace pinned 361.5 offsets with runtime locators using strings/panic `Location` data (gate + typing + future hooks).
- [ ] Plugin signature/metadata validation, crash isolation (timeouts, memory limits) and a JS console log viewer.

## Flutter module app / manager

- [ ] Convert the launcher app to Flutter (`lib/main.dart`) with a Material 3 manager UI.
- [ ] Dashboard: BetterChudcord version, LSPosed service status, Discord installed version/running state, active client.
- [ ] Client mode switch (ReactJS / Phoenix) synced through LSPosed remote preferences.
- [ ] Phoenix plugin manager: list bundled + external Equicord plugins, enable/disable toggles, description/tags, reload settings file.
- [ ] Core BetterChudcord settings editor (No Track, Developer Settings, Silent Typing, Animation Speed, AMOLED, legacy RN settings JSON).
- [ ] Diagnostics: settings sync state, native runtime log summary, quick actions (open Discord, open Discord app info, open plugin folder instructions).
- [ ] Remove the old Kotlin `SettingsActivity` after Flutter parity is verified.

## Build / packaging / docs

- [ ] Keep GitHub Actions building the Rust `.so`, Flutter assets and module APK; cache Flutter/Rust/Node deps.
- [ ] Update README / README-zh with Phoenix plugin API, plugin authoring guide and manager usage.
- [ ] Add regression tests for `host.js` / `betterchudcord.js` (host simulation already exists as `cargo run --example sim`).
- [ ] Verify on device: legacy ReactJS bundle, Phoenix client switch, gate bypass, SilentTyping plugin toggle and plugin reload after settings change.
