# BetterChudcord TODO

Remaining work after the Rust Phoenix runtime + Equicord 2 compatibility API + BetterChudcord API + Flutter manager landing.

## Phoenix runtime (Rust + QuickJS)

- [x] Replace the old C patch helper with a Rust `libbetterchudcord.so` built with `rquickjs` (QuickJS).
- [x] Embed Equicord 2's `prelude.js` / `polyfills.js` and load unmodified Equicord 2 plugin bundles.
- [x] Add the `betterchudcord` JS API alongside the `equicord` compatibility API.
- [x] Bundle Equicord 2's `SilentTyping` plugin and implement the Phoenix typing hook (`libapp.so+0x899C2C`).
- [x] Hot-reload plugins when `equicord-settings.json` changes; restore hooks when plugins are disabled.
- [x] File logging at `files/betterchudcord/phoenix-runtime.log`.
- [ ] Replace pinned 361.5 offsets with runtime locators (strings + panic `Location` data) for `ClientAccessGate`, typing, and future hooks.
- [ ] Add build-id/version checks and multi-version offset tables for newer Discord Alpha builds.
- [ ] Port remaining BetterChudcord features to Phoenix native hooks:
  - [ ] No Track (Rust analytics/Sentry hooks in Phoenix)
  - [ ] Developer Settings
  - [ ] AMOLED / theme overrides
  - [ ] FakeNitro (Nitro capability bypass + emoji/sticker link conversion)
  - [ ] Unindent
  - [ ] Don't Round My Timestamps
  - [ ] Platform Spoof (iOS)
  - [ ] Hide Typing Indicator
  - [ ] Hide Friend Request Badge / pending count
- [ ] Wire Android Phoenix gateway frames (inbound/outbound) into `equicord.gateway` and BetterChudcord events.
- [ ] Wire `equicord.RestAPI` / `fetch` to Phoenix networking.
- [ ] Implement the client-state mirror for `equicord.stores` / `queryStore` from gateway and cache data.
- [ ] Implement commands, context menus, notifications, notices, badges, profile/member decorations and UI extension slots on Android Phoenix (leyline UI).
- [ ] Implement `equicord.dataStore`, full `Settings`/`PlainSettings` paths, plugin settings schema export to the manager UI.
- [ ] Add plugin crash isolation: per-task timeouts/interrupt handler, memory pressure handling, Promise job drain limits.
- [ ] Support loading external plugin `.js` bundles from `files/betterchudcord/phoenix-plugins/` with reload on file changes (loader exists; add manager import/remove UI).
- [ ] Add a JS console/log ring buffer exposed to the manager app.

## Flutter module app / manager

- [x] Convert the launcher app to Flutter (`lib/main.dart`, `android/` Flutter host).
- [x] Dashboard: module version, Discord installed version, LSPosed service status, selected client, plugin sync status.
- [x] Client mode control (ReactJS / Phoenix) synced through LSPosed remote preferences.
- [x] Phoenix plugin list with enable/disable switches (reads bundled plugin manifests from module assets).
- [x] Runtime info + settings path + quick actions (Open Discord, Discord app info, refresh).
- [ ] Core BetterChudcord settings editor in Flutter: No Track, Developer Settings, Silent Typing, Animation Speed, AMOLED, legacy ReactJS settings JSON.
- [ ] Per-plugin settings editor (render Equicord `definePluginSettings` definitions and write `equicord-settings.json`).
- [ ] Import / remove external plugin bundles from the manager (file picker or URL).
- [ ] Runtime log viewer in the manager (needs a bridge/mirror from the Discord process).
- [ ] Add app icon / splash branding and release-mode Flutter build to shrink the 76 MB debug APK.
- [ ] Optional: expose native runtime status via a richer MethodChannel API (plugin count, active hooks, last error).

## Build / tests / docs

- [ ] Add unit tests for `host.js` / `betterchudcord.js` (host simulation already works via `cargo run --example sim`).
- [ ] Add CI checks for Dart analyzer and Rust `cargo test`.
- [ ] Keep GitHub Actions caching for Cargo, Flutter and npm; upload both debug and release artifacts when needed.
- [ ] Document plugin authoring, API compatibility matrix and manager usage in README / README-zh (API draft exists in `docs/PHOENIX_API.md`).
- [ ] Verify on device after each Discord update: Phoenix gate bypass, plugin runtime, silent typing hook, legacy ReactJS bundle injection.
