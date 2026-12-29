# BetterChudcord Phoenix runtime & APIs

This is the reference for the **Phoenix** side of BetterChudcord (the Rust plugin runtime).
If you are new to the project, read `README.md` first. The legacy ReactJS client uses a different
injected Hermes bundle under `bundle/`; that is not covered here.

The runtime lives in `phoenix/`, is compiled to `lib/arm64-v8a/libbetterchudcord.so`, and runs
inside Discord's main process. It embeds QuickJS through `rquickjs`, loads Equicord 2 plugin
bundles, and gives every plugin two JavaScript APIs:

1. **`equicord`** — compatibility with the
   [Equicord 2](https://github.com/Equicord/Equicord-2) plugin API (`prelude.js` and `polyfills.js`
   are vendored from Equicord 2 in `android/app/src/main/assets/phoenix/`).
2. **`betterchudcord`** — BetterChudcord's own API for Android/Phoenix features.

## Runtime flow

1. `Main.kt` extracts `libbetterchudcord.so` from the module APK, loads it, and calls
   `PhoenixRuntime.nativeInit(dataDir)`.
2. The Rust thread waits for Discord's `libapp.so`, patches the Phoenix `ClientAccessGate` bypass,
   and then starts the QuickJS engine.
3. Bundled plugins live in `android/app/src/main/assets/phoenix-plugins/*.js` and are embedded
   into the `.so` at build time by `phoenix/build.rs`. Extra plugins live in
   `/data/data/com.discord/files/betterchudcord/phoenix-plugins/*.js`.
4. For each plugin, the runtime creates a QuickJS context and evaluates `host.js`, `prelude.js`,
   `betterchudcord.js`, then the plugin bundle. Enabled plugins get `bridge.start()` called.
5. `files/betterchudcord/equicord-settings.json` stores `plugins.<Name>.<key>`. Changes to that
   file reload all plugins within ~400 ms; disabling a plugin calls `stop()` and restores native
   hooks. Adding, replacing or removing a file in `phoenix-plugins/` also triggers a reload
   (the folder's mtime is watched, so the module writes a temp file and renames it).
6. Runtime logs go to logcat (`BetterChudcordPhoenix`) and
   `files/betterchudcord/phoenix-runtime.log`. The module mirrors the log to the manager app (see
   "Manager bridge" below).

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

Supported header fields: `@name` (ASCII letters/digits only), `@description`, `@author`
(optional numeric Discord ID after the name), `@tags`, `@enabled`. If `equicord-settings.json`
has no explicit `plugins.<Name>.enabled`, the `@enabled` default is used. The `@patch` field is
parsed from source but declarative native patches are not applied yet.

### Your first plugin

A minimal plugin is just a JS file with a header and a `definePlugin` call:

```js
// @name HelloPlugin
// @description Says hello in the runtime log
// @author You
// @tags Demo
// @enabled false

equicord.definePlugin({
  name: "HelloPlugin",
  description: "Says hello in the runtime log",
  authors: [{ name: "You" }],
  start() {
    const count = betterchudcord.storage.get("starts", 0) + 1;
    betterchudcord.storage.set("starts", count);
    betterchudcord.log.info("Hello from QuickJS! start #" + count);
  },
  stop() {
    betterchudcord.log.info("Goodbye!");
  },
});
```

If you split your plugin into multiple files or use TypeScript, bundle it into one IIFE first
(for example with esbuild: `--bundle --format=iife --target=es2023`), then import the resulting
`.js` in the manager under **Plugins → Install**. Open `Runtime → Logs` in the manager to see the
plugin's log lines.

## Bundled plugin metadata (`phoenix-plugins/index.json`)

The manager reads `android/app/src/main/assets/phoenix-plugins/index.json` to show rich plugin
cards and setting editors. `phoenix/build.rs` embeds the `.js` files, but does not generate this
JSON — when you add a bundled plugin, add its entry here too (or the manager falls back to
parsing the `// @name` header, which has no settings schema).

```json
{
  "plugins": [
    {
      "file": "SilentTyping.js",
      "name": "SilentTyping",
      "description": "Hide that you are typing",
      "authors": [{ "name": "Ven" }],
      "tags": ["Chat", "Privacy"],
      "enabledByDefault": false,
      "settings": [
        {
          "key": "enabledGlobally",
          "label": "Enabled Globally",
          "description": "Toggle functionality of your own typing indicator globally.",
          "type": "boolean",
          "default": true,
          "options": null,
          "min": null,
          "max": null,
          "markers": null,
          "placeholder": null,
          "multiline": false,
          "restartNeeded": false,
          "hidden": false,
          "disabled": false
        }
      ]
    }
  ]
}
```

Setting `type` can be `boolean`, `select` (with `options: [{ label, value }]`), `slider`
(`min` / `max` / `markers`), `number` or `string`.

## Equicord 2 compatibility API

Available now:

- `equicord.definePlugin`, `definePluginSettings`, `OptionType`
- `equicord.settings` / `Settings` / `PlainSettings`, backed by
  `files/betterchudcord/equicord-settings.json`
- `equicord.storage`, backed by
  `files/betterchudcord/phoenix-plugin-data/<Name>.json`
- `equicord.dataStore` (IndexedDB-like async `get` / `set` / `getMany` / `setMany` / `update` /
  `del` / `delMany` / `clear` / `keys` / `values` / `entries`, plus `createStore`), backed by
  `files/betterchudcord/phoenix-plugin-data/datastore-<sanitized-store>.json`. The prelude
  preserves `Map`, `Set`, `Date`, `RegExp`, `BigInt`, `undefined`, `-0`/non-finite numbers and
  binary values through JSON.
- `equicord.log`, timers (`setTimeout` / `setInterval`), `PluginManager` metadata
- `equicord.native.setSilentTyping(enabled)` → Rust typing hook
  (`libapp.so+0x899C2C` on Discord 361.5 arm64)
- Safe stubs for gateway/REST/UI/store APIs so plugins load without throwing. Those APIs are
  tracked in `TODO.md`.

Example: `SilentTyping.js` is bundled from Equicord 2's `plugins/silentTyping/index.ts` without
source changes.

## BetterChudcord API

`globalThis.betterchudcord` (also available as `BetterChudcord`) is present in every plugin:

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

`betterchudcord.settings` shares the same `plugins.<Name>` record as Equicord settings, so both
APIs see the same values. Storage is also shared with `equicord.storage`.

## Manager bridge (Flutter ↔ Android host)

The manager (`lib/`) talks to `ManagerBridge.kt` through
`MethodChannel("com.betterchudcord.xposed/manager")`:

| Method | Purpose |
|---|---|
| `getState` / `refresh` | Full manager snapshot: versions, client mode, bundled + external plugins, settings schema/values, runtime log, paths, `managerLanguage` |
| `setClientMode` | Write `legacy` or `phoenix` to LSPosed remote prefs |
| `setPluginEnabled` | Enable/disable a bundled or external plugin |
| `setPluginSetting` / `resetPluginSettings` | Edit or reset per-plugin overrides |
| `importExternalPlugin` / `deleteExternalPlugin` | Store/remove an external `.js` in the manager and sync it to remote files |
| `pickExternalPlugin` | Open Android's document picker and import the chosen `.js` |
| `setLegacySettings` | Save the legacy ReactJS `settings.json` document |
| `setManagerLanguage` | Save the manager-only UI language (`zh` / `en`) |
| `openDiscord` / `openDiscordSettings` | Launch Discord or its Android app-info page |

The host also calls the Dart side with `serviceChanged` when the LSPosed service binds/unbinds.

### Remote preferences and files

The manager app writes these LSPosed remote preferences (group `betterchudcord_native`):

- `client_mode` — `legacy` or `phoenix`
- `phoenix_plugins` — `{ "PluginName": true/false }`
- `phoenix_plugin_settings` — `{ "PluginName": { "settingKey": value } }`
- `legacy_settings` — JSON for `files/betterchudcord/settings.json`
- `external_plugins_revision` — timestamp bump so Discord re-syncs remote files

External plugin bundles are stored in the manager's private `external-plugins/` folder and copied
to LSPosed remote files as `plugin-<filename>.js`. `Main.kt` listens to the remote preferences and
remote files, extracts them into Discord's `files/betterchudcord/phoenix-plugins/`, removes stale
files, and merges plugin enable flags / overrides into `equicord-settings.json`. The Rust runtime
then notices the changed file and reloads plugins automatically.

### Runtime log mirror

Discord's `files/betterchudcord/phoenix-runtime.log` is polled every 2 seconds by `Main.kt`
(last 48 KB), sent via an explicit broadcast to `LogReceiver` in the manager app, and written to
the manager's `files/runtime/phoenix-runtime.log` (timestamp in `shared_prefs/runtime_log.xml`).
The manager's `Runtime → Logs` tabs read that mirrored file.

### Manager-only language

`setManagerLanguage` stores `manager_language` (`zh` or `en`) in the manager's own
`shared_prefs/manager_prefs.xml`. It is **not** synced to Discord or LSPosed remote preferences.
If unset, the manager follows the system language (`zh` → Simplified Chinese, otherwise English).
All manager UI strings live in `lib/l10n.dart` and are looked up with `context.t(...)`.

## Files inside Discord's data directory

Base path: `/data/data/com.discord/files/betterchudcord/`

| Path | What it is |
|---|---|
| `equicord-settings.json` | Phoenix plugin settings (`plugins.<Name>.<key>`) and enabled flags |
| `phoenix-plugins/*.js` | Bundled copies + external Phoenix plugin bundles |
| `phoenix-plugin-data/<Name>.json` | `equicord.storage` / `betterchudcord.storage` data |
| `phoenix-plugin-data/datastore-*.json` | `equicord.dataStore` data |
| `phoenix-runtime.log` | Rust runtime log |
| `settings.json` | Legacy ReactJS settings (separate from Phoenix) |

## Native hooks (Discord 361.5 Alpha arm64)

| Hook | Location | Behaviour |
|---|---|---|
| Phoenix `ClientAccessGate` producer | `libapp.so+0x3904894` | returns access state `2` (allowed) |
| Phoenix `ClientAccessGate` selector | `libapp.so+0x3916308` | returns `2` |
| Typing entry (`ops/typing.rs`) | `libapp.so+0x899C2C` | first instruction replaced with `ret` while silent typing is active |

All writes verify the original instruction bytes first; a mismatching Discord build is left
untouched and logged. Replacing these hard-coded offsets with runtime locators and version tables
is still on the roadmap (`TODO.md`).
