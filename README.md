# BetterChudcord

An LSPosed module for the official Discord Android app (`com.discord`) that adds Equicord-style enhancements without modifying the APK. It injects its own Hermes JS bundle before Discord's React Native bundle, hooks the public `JSBundleLoader` factory methods to get there, and adds a few native tweaks in Kotlin.

Tested baseline: Discord `359.20 - Stable` and `361.5 - Alpha` (Hermes HBC 98).

## Phoenix port (Rust + Flutter)

- The module app UI is now Flutter (`lib/main.dart`): a manager for Discord/BetterChudcord with client-mode switch, Phoenix plugin toggles, runtime status and quick actions.
- The native runtime is Rust (`phoenix/`) using QuickJS via `rquickjs`: it embeds Equicord 2's `prelude.js`/`polyfills.js` for plugin compatibility and adds the BetterChudcord API (`betterchudcord` global).
- Bundled Equicord 2 plugins (currently `SilentTyping`) run inside Discord Phoenix; Phoenix gate bypass and silent typing native hooks are applied from Rust.
- See `docs/PHOENIX_API.md` and `TODO.md` for the API reference and remaining work.

## Features

- **No Track** (on by default): blocks Sentry / analytics `initSentry` and `track` calls from JS; blocks Sentry initialization, AppsFlyer `start`, and libdiscore crash-reporting hooks natively.
- **Developer Settings**: makes `DeveloperExperimentStore.isDeveloper` follow the setting so Discord developer experiment settings can be opened.
- **Silent Typing**: suppresses `startTyping`, `stopTyping`, and `sendTyping`.
- **AMOLED Theme** (experimental): best-effort pure-black dark theme built from the `SemanticColor` module; skipped if the module is not available.
- **Animation Speed**: native hooks on `ValueAnimator.setDuration` and `Animation.setDuration`, scaled from the setting.
- **BetterChudcord settings page**: injects a BetterChudcord section with two rows, **Settings** (core options) and **Plugins**.
- **Plugins tab**: split into **BetterChudcord** and **Equicord** categories.
  - BetterChudcord: mobile-specific plugins (Hide Typing Indicator, Platform Spoof (iOS), Hide Friend Request Badge).
  - Equicord: ported plugins first (FakeNitro, Don't Round My Timestamps, Unindent), followed by the full generated Equicord plugin catalog with metadata and settings definitions. Unported catalog entries are shown disabled with a "Not ported yet" note until a mobile runtime port exists.
  - FakeNitro bypasses Nitro checks (`canUseClientThemes`, `canUsePremiumAppIcons`, `canUseCustomStickersEverywhere`, `canUseEmojisEverywhere`, `canUseAnimatedEmojis`, `canStreamQuality`, `canUseHighVideoUploadQuality`, soundboard, etc.) and converts unusable custom emoji markdown in outgoing `sendMessage`/`editMessage` content into CDN links. Has its own settings page.
  - Unindent trims leading indentation from codeblocks in outgoing send/edit content.
  - Don't Round My Timestamps rounds relative timestamps down via `moment.relativeTimeRounding`.
- **External plugins**: loads small JS plugin files from Discord's files directory, including CommonJS bundles written against an Equicord-compatible API (`definePlugin`, `definePluginSettings`, webpack finders, `@webpack/common`, `@api/Settings`, `@api/MessageEvents`, `@utils/*`).
- **Equicord compatibility layer**: `betterchudcord.equicord` / `require("@webpack")` / `require("@api/Settings")` / `require("@webpack/common")` etc. See below.

## Project layout

```
lib/main.dart            Flutter manager UI
android/app/             Android / LSPosed host (Kotlin + Flutter embedding)
  src/main/kotlin/...    Main.kt, MainActivity.kt, ManagerBridge.kt, NativeTweaks.kt
  src/main/assets/       betterchudcord.bundle (build output), phoenix/ JS API, phoenix-plugins/
phoenix/                 Rust Phoenix runtime (QuickJS plugin engine, native hooks, JNI)
bundle/                  JS bundle source (esbuild + hermes-compiler)
  src/metro.js           __d / __r hooks, module registry, finders
  src/patcher.js         before / after / instead
  src/storage.js         settings persistence in Discord's files dir
  src/runtime.js         built-in patches, AMOLED, external plugins, settings UI
  src/ui/settings.js     Discord settings page injection
keystore/                fixed module signing key (self-use, non-secret)
.github/workflows/       CI: build Hermes bundle + debug APK
```

## Build

Requirements: Node.js 20+, JDK 17+, Android SDK (platform 36, build-tools 36.0.0).

```bash
cd bundle
npm ci
npm run build          # writes android/app/src/main/assets/betterchudcord.bundle

cd ..
./gradlew :app:assembleDebug
```

Output: `build/app/outputs/flutter-apk/app-debug.apk`.

Pushing to `master`/`main` runs `.github/workflows/build.yml`, which rebuilds the Hermes bundle, builds the APK, and uploads the `BetterChudcord-debug` artifact.

## Install

1. Install the debug APK.
2. Enable **BetterChudcord** in LSPosed / Vector.
3. Scope it to **Discord (`com.discord`)**.
4. Restart Discord (or reboot the device).

Debug builds show a `BetterChudcord JS injected` toast on startup after the bundle is injected.

## Settings

- UI: Discord Settings -> **BetterChudcord** section.
- File: `/data/data/com.discord/files/betterchudcord/settings.json`

Defaults:

```json
{
  "noTrack": true,
  "developerSettings": false,
  "silentTyping": false,
  "amoled": false,
  "animationSpeed": 1,
  "plugins": {
    "dontRoundMyTimestamps": false,
    "noTypingIndicator": false,
    "platformSpoof": false,
    "noPendingCount": false,
    "fakeNitro": false,
    "unindent": false
  },
  "pluginSettings": {
    "fakeNitro": {
      "enableEmojiBypass": true,
      "emojiSize": 48,
      "transformEmojis": true,
      "enableStickerBypass": true,
      "stickerSize": 160,
      "transformStickers": true,
      "transformCompoundSentence": false,
      "enableStreamQualityBypass": true,
      "enableClipsBypass": true,
      "useStickerHyperLinks": true,
      "useEmojiHyperLinks": true,
      "hyperLinkText": "{{NAME}}",
      "disableEmbedPermissionCheck": false
    }
  },
  "externalPlugins": []
}
```

The native animation hook re-reads `animationSpeed` about once per second and clamps it to `0.1`–`5`.

## External plugins

Put JS files in:

```
/data/data/com.discord/files/betterchudcord/plugins/<file>.js
```

List the filenames in `settings.json` under `externalPlugins`, for example `["example.js"]`. A plugin file is a function body that returns `onLoad` / `onUnload`:

```js
// file contents
return {
    onLoad: function () {
        var api = betterchudcord;
        var store = api.metro.findByProps("getChannel");
        api.log("example plugin loaded", !!store);
    },
    onUnload: function () {}
};
```

Injected `betterchudcord` API:

- `betterchudcord.metro`: `findByProps`, `findByPropsAll`, `findByName`, `findByStoreName`, `findAllByProps`, `requireModule`, `forEachModule`, `addModuleHook`
- `betterchudcord.patcher`: `before`, `after`, `instead`
- `betterchudcord.settings`, `saveSettings()`, `applySetting(key)`
- `betterchudcord.native`: `getNativeModule`, `readFileText`, `writeFileText`, `documentsDir`
- `betterchudcord.log`, `betterchudcord.warn`
- `betterchudcord.equicord`: Equicord-compatible API (see below)

## Equicord-compatible plugin API

External plugin files can be CommonJS modules using the Equicord plugin shape. The loader provides a `require()` that resolves these virtual modules:

- `@webpack`: `find`, `findAll`, `findByProps`, `findByPropsLazy`, `findByCode`, `findByCodeLazy`, `findStore`, `findStoreLazy`, `findComponentByCode`, `findComponentLazy`, `mapMangledModule`, `mapMangledModuleLazy`, `waitFor`, `waitForStore`, `onceReady`, `proxyLazy`, `filters` (`byProps`, `byCode`, `byStoreName`, `componentByCode`), `common`
- `@webpack/common`: `Flux`, `FluxDispatcher`, `React`, `moment`, `useStateFromStores`, store proxies (`UserStore`, `ChannelStore`, `GuildStore`, `GuildMemberStore`, `MessageStore`, `SelectedChannelStore`, `TypingStore`, `EmojiStore`, `StickersStore`, `PermissionStore`, etc.), `IconUtils`, `PermissionsBits`, `DraftType`, `StickerFormatType`, `UploadHandler`, `openModal`, `showToast`, ...
- `@api/Settings`: `definePluginSettings`, `Settings`, `SettingsStore`, `useSettings`
- `@api/MessageEvents`: pre-send / pre-edit listeners (`addMessagePreSendListener`, `addMessagePreEditListener`, ...)
- `@api/PluginManager`: `isPluginEnabled`, `isPluginRequired`, ...
- `@utils/types`: `definePlugin`, `makeRange`, `OptionType`, `StartAt`, `ReporterTestable`, `PluginTags`
- `@utils/Logger`: `Logger`
- `@utils/constants`: `Devs`, `EquicordDevs` (placeholder author objects)
- `@utils/lazy`: `proxyLazy`, `makeLazy`, `lazyDestructure`
- `@utils/misc`: `classes`, `parseUrl`, `sleep`, `escapeRegExp`, `isValidHttpUrl`, ...
- `@utils/react`, `@utils/discord`: small helper sets
- Unknown `@api/*`, `@utils/*`, `@components/*`, `@webpack/*` imports resolve to warning stubs so plugins can at least load.

Plugin definition example:

```js
const { definePlugin, definePluginSettings, OptionType } = require("@utils/types");
const { findByProps } = require("@webpack");

const settings = definePluginSettings({
    flag: { type: OptionType.BOOLEAN, description: "Example toggle", default: true },
    mode: {
        type: OptionType.SELECT,
        description: "Example select",
        options: [{ label: "A", value: "a", default: true }, { label: "B", value: "b" }]
    }
});

module.exports = definePlugin({
    name: "MyPlugin",
    description: "Ported from Equicord",
    settings,
    start() {
        const platform = findByProps("getPlatform");
        betterchudcord.log("started", !!platform, settings.store.flag);
    },
    stop() {}
});
```

Plugin settings are stored under `pluginSettings[<plugin name>]` in `settings.json`, and the Plugins tab automatically shows a gear button for plugins with settings.

### Porting caveats

- Equicord `patches` are regex replacements against Discord's JavaScript source. Discord Android ships Hermes bytecode, so source patches cannot be applied. Translate those patches to runtime hooks in `start()` using `@webpack` finders and `betterchudcord.patcher` (`before` / `after` / `instead`), or to `onBeforeMessageSend` / `onBeforeMessageEdit` + `@api/MessageEvents`.
- Desktop-only APIs (DOM, CSS stylesheets, context menus, chat bar buttons, profile decorations, native Electron/IPC) are stubs on mobile.
- `onBeforeMessageSend` / `onBeforeMessageEdit` listeners run synchronously in the current mobile send/edit hooks; async listeners returning a Promise are not awaited before sending.
- Raw Equicord `.tsx` sources are not evaluated directly. Bundle them to CommonJS first (e.g. `esbuild --bundle --format=cjs --platform=neutral`), keeping `@webpack`, `@api/*`, `@utils/*` external so the compat `require()` can resolve them.
- `Devs` / `EquicordDevs` are placeholder author objects (name + id 0) for display; they do not contain the real author IDs.

## How injection works

- Kotlin hooks React Native's public `com.facebook.react.bridge.JSBundleLoader` factory methods (`createAssetLoader`, `createFileLoader`, etc.) and hooks `loadScript` on the returned loader instance. The loader is asked to load `assets://betterchudcord.bundle` from the module APK before Discord's own bundle runs.
- The JS bundle intercepts Metro's `__d` definition function. Discord 361.5 calls `__d(global, factory, moduleId, dependencyMap)` and keeps its module map private (its `__c` is `clear()`, not a getter), so BetterChudcord records every definition and wraps each factory itself. Finders and module hooks operate on this captured registry.
- The JS bundle intercepts `__r(0)` to initialize before Discord's entry module runs.

## Known limitations

- Only static/build verification and basic runtime smoke checks have been done; every feature has not been exhaustively verified in the live UI.
- Discord updates can change R8 names, Metro internals, or `SemanticColor` structure. The loader hooks target public React Native classes rather than obfuscated names, but future RN/Discord changes may still require updates.
- AMOLED is experimental and only rewrites dark background semantic tokens; it may not cover every screen.
- The settings page depends on Discord settings modules (`SETTING_RENDERER_CONFIG`, `createList`, `getRootNavigationRef`, `NavigationContainer`); if they are missing it logs a diagnostic and skips the UI, while `settings.json` remains editable.
- Only the main process is hooked; Discord's `:phoenix` restart process is ignored.
- The keystore in `keystore/***REMOVED***.jks` is a self-use module key (password `***REMOVED***`) kept in the repo so CI builds keep a stable signature for in-place updates. It is not intended for publishing to any app store.

## Credits and license

Design inspired by RevengeXposed / Revenge, ShiggyXposed, Vendetta/Bunny, and Equicord/Vencord. Licensed under GPL-3.0.
