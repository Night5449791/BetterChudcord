# BetterChudcord Phoenix runtime & APIs

BetterChudcord now runs a Rust native runtime (`phoenix/`, packaged as
`lib/arm64-v8a/libbetterchudcord.so`) inside Discord's main process. The runtime embeds
QuickJS through `rquickjs`, loads Equicord 2 plugin bundles, and exposes two JavaScript
APIs inside each plugin context:

1. **`equicord`** — compatibility with the [Equicord 2](https://github.com/Equicord/Equicord-2) plugin API (`prelude.js` / `polyfills.js` vendored from Equicord 2).
2. **`betterchudcord`** — BetterChudcord's own API for Android/Phoenix capabilities.

## Runtime flow

1. `Main.kt` loads `libbetterchudcord.so` from the module APK and calls
   `PhoenixRuntime.nativeInit(dataDir)`.
2. The Rust thread waits for `libapp.so`, patches the Phoenix `ClientAccessGate` bypass,
   then starts the QuickJS engine.
3. Bundled plugin bundles live in `android/app/src/main/assets/phoenix-plugins/*.js`
   and are embedded into the `.so` at build time. Extra plugins can be placed in
   `/data/data/com.discord/files/betterchudcord/phoenix-plugins/*.js`.
4. For each plugin, the runtime creates a QuickJS context, evaluates `host.js`,
   `prelude.js`, `betterchudcord.js`, then the plugin bundle. Enabled plugins have
   `bridge.start()` called.
5. `files/betterchudcord/equicord-settings.json` stores `plugins.<Name>.<key>`.
   Changes to the file trigger a plugin reload within ~400 ms; disabling a plugin
   calls `stop()` and restores native hooks.
6. Runtime logs go to logcat (`BetterChudcordPhoenix`) and
   `files/betterchudcord/phoenix-runtime.log`.

## Plugin bundle format (Equicord 2 compatible)

Bundles are esbuild IIFEs (`target: es2023`) with a manifest header:

```js
// @name SilentTyping
// @description Hide that you are typing
// @author Ven
// @tags Chat, Privacy
// @enabled false
"use strict";
(() => { /* bundled plugin code calling equicord.definePlugin(...) */ })();
```

Supported header fields: `@name` (ASCII alphanumeric), `@description`, `@author`
(optional numeric Discord ID after the name), `@tags`, `@enabled`. The `@patch`
field is parsed from source but declarative native patches are not applied yet.

## Equicord 2 compatibility API

Available now:

- `equicord.definePlugin`, `definePluginSettings`, `OptionType`
- `equicord.settings` / `Settings` / `PlainSettings` backed by
  `equicord-settings.json`
- `equicord.storage` (`plugins-data/<name>.json`)
- `equicord.log`, timers (`setTimeout` / `setInterval`), `PluginManager` metadata
- `equicord.native.setSilentTyping(enabled)` → Rust typing hook
  (`libapp.so+0x899C2C` on Discord 361.5 arm64)
- Safe stubs for gateway/REST/UI/store APIs so plugins load without throwing.
  Those APIs are tracked in `TODO.md`.

Example: `SilentTyping.js` is bundled from Equicord 2's
`plugins/silentTyping/index.ts` without source changes.

## BetterChudcord API

`globalThis.betterchudcord` is available to every plugin:

```js
betterchudcord.apiVersion            // 1
betterchudcord.runtime               // { name, client, platform, jsEngine, equicordCompatibility }
betterchudcord.plugin                // { name, manifest }
betterchudcord.log.info/warn/error/debug(...args)
betterchudcord.storage.get(key, fallback) / set(key, value) / delete(key) / all()
betterchudcord.settings.get(key, fallback) / set(key, value) / all()
betterchudcord.native.setSilentTyping(enabled) // boolean
betterchudcord.native.isSilentTypingEnabled()
betterchudcord.native.runtimeInfo()            // parsed JSON object
betterchudcord.definePlugin(definition)        // bridges to equicord.definePlugin
betterchudcord.equicord                        // the compatibility global
```

`betterchudcord.settings` shares the same `plugins.<Name>` record as Equicord settings,
so both APIs see the same values. Storage is also shared with `equicord.storage`.

## Native hooks (Discord 361.5 Alpha arm64)

| Hook | Location | Behaviour |
|---|---|---|
| Phoenix `ClientAccessGate` producer | `libapp.so+0x3904894` | returns access state `2` (allowed) |
| Phoenix `ClientAccessGate` selector | `libapp.so+0x3916308` | returns `2` |
| Typing entry (`ops/typing.rs`) | `libapp.so+0x899C2C` | first instruction replaced with `ret` while silent typing is active |

All writes verify the original instruction bytes first; a mismatching build is left
untouched and logged.
