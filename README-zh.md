# BetterChudcord

面向官方 Discord Android（`com.discord`）的 LSPosed 模块：不修改 APK，在 Discord 进程内先注入自己的 Hermes JS bundle，再加载 Discord 原版 bundle。通过 hook React Native 公开的 `JSBundleLoader` 工厂方法完成注入，Kotlin 侧再提供少量原生增强。整体思路类似 Equicord / RevengeXposed。

已验证基线：Discord `359.20 - Stable`、`361.5 - Alpha`（Hermes HBC 98）。

## 功能

- **No Track**（默认开启）：JS 侧屏蔽 `initSentry` 和 analytics `track`；原生侧屏蔽 Sentry 初始化、AppsFlyer `start` 以及 libdiscore 崩溃上报 hook。
- **Developer Settings**：让 `DeveloperExperimentStore.isDeveloper` 跟随设置，便于打开 Discord 开发者实验设置。
- **Silent Typing**：屏蔽 `startTyping` / `stopTyping` / `sendTyping`。
- **AMOLED Theme**（实验性）：基于 `SemanticColor` 模块尽力生成纯黑深色主题，找不到模块时自动跳过。
- **Animation Speed**：原生 hook `ValueAnimator.setDuration` / `Animation.setDuration`，按设置缩放动画时长。
- **BetterChudcord 设置页**：向 Discord 设置列表注入 BetterChudcord 分类，包含 **Settings**（核心选项）和 **Plugins** 两个入口。
- **Plugins 标签页**：内置从 Equicord 思路移植的插件开关，并支持每个插件独立设置页（齿轮按钮）：
  - **FakeNitro**：绕过 Nitro 能力检查（`canUseClientThemes`、`canUsePremiumAppIcons`、`canUseCustomStickersEverywhere`、`canUseEmojisEverywhere`、`canUseAnimatedEmojis`、`canStreamQuality`、`canUseHighVideoUploadQuality`、soundboard 等），并在发送/编辑消息时把不可用自定义 emoji 的 markdown 转为 CDN 链接。自带设置页（emoji/sticker 绕过、尺寸、超链接、推流画质绕过等）。
  - **Don't Round My Timestamps**：通过 `moment.relativeTimeRounding` 让相对时间向下取整。
  - **Hide Typing Indicator**：让 `getTypingUsers` 返回空对象。
  - **Platform Spoof (iOS)**：让 Discord 平台模块返回 `ios`。
  - **Hide Friend Request Badge**：让 `getPendingCount` 返回 `0`。
- **外部插件**：支持从 Discord 文件目录加载简单 JS 插件。

## 目录结构

```
app/                     Android / LSPosed 模块（Kotlin）
  src/main/kotlin/...    Main.kt、NativeTweaks.kt、NativeSettings.kt
  src/main/assets/       xposed_init、betterchudcord.bundle（构建产物）
bundle/                  JS bundle 源码（esbuild + hermes-compiler）
  src/metro.js           __d / __r hook、模块注册表、模块查找
  src/patcher.js         before / after / instead
  src/storage.js         设置读写（Discord 文件目录）
  src/runtime.js         内置增强、AMOLED、外部插件、设置 UI 调度
  src/ui/settings.js     Discord 设置页注入
keystore/                固定模块签名密钥（自用，非机密）
.github/workflows/       CI：构建 Hermes bundle + debug APK
```

## 构建

要求：Node.js 20+、JDK 17+、Android SDK（platform 36、build-tools 36.0.0）。

```bash
cd bundle
npm ci
npm run build          # 生成 app/src/main/assets/betterchudcord.bundle

cd ..
./gradlew :app:assembleDebug
```

APK 输出：`app/build/outputs/apk/debug/app-debug.apk`。

推送到 `master`/`main` 会触发 `.github/workflows/build.yml`，自动重建 Hermes bundle、构建 APK 并上传 `BetterChudcord-debug` artifact。

## 安装

1. 安装 debug APK。
2. 在 LSPosed / Vector 中启用 **BetterChudcord**。
3. 作用域勾选 **Discord（com.discord）**。
4. 重启 Discord（或重启设备）。

debug 构建在 bundle 注入成功后会弹出 `BetterChudcord JS injected` Toast。

## 设置

- 设置页：Discord 设置 → **BetterChudcord** 分类。
- 文件：`/data/data/com.discord/files/betterchudcord/settings.json`

默认值：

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
    "fakeNitro": false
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

原生动画 hook 约每秒重读一次 `animationSpeed`，限制在 `0.1`–`5`。

## 外部插件

将 JS 文件放到：

```
/data/data/com.discord/files/betterchudcord/plugins/<file>.js
```

在 `settings.json` 的 `externalPlugins` 中列出文件名，例如 `["example.js"]`。插件文件内容是一个函数体，返回 `onLoad` / `onUnload`：

```js
// 文件内容
return {
    onLoad: function () {
        var api = betterchudcord;
        var store = api.metro.findByProps("getChannel");
        api.log("example plugin loaded", !!store);
    },
    onUnload: function () {}
};
```

注入的 `betterchudcord` API：

- `betterchudcord.metro`: `findByProps`, `findByPropsAll`, `findByName`, `findByStoreName`, `findAllByProps`, `requireModule`, `forEachModule`, `addModuleHook`
- `betterchudcord.patcher`: `before`, `after`, `instead`
- `betterchudcord.settings`, `saveSettings()`, `applySetting(key)`
- `betterchudcord.native`: `getNativeModule`, `readFileText`, `writeFileText`, `documentsDir`
- `betterchudcord.log`, `betterchudcord.warn`

## 注入原理

- Kotlin hook React Native 公开的 `com.facebook.react.bridge.JSBundleLoader` 工厂方法（`createAssetLoader`、`createFileLoader` 等），再 hook 返回的 loader 实例的 `loadScript`。在 Discord 原 bundle 之前先让 loader 加载模块 APK 里的 `assets://betterchudcord.bundle`。
- JS bundle 拦截 Metro 的 `__d` 定义函数。Discord 361.5 使用 `__d(global, factory, moduleId, dependencyMap)`，模块表保存在闭包里（它的 `__c` 是 `clear()` 而不是读取器），所以 BetterChudcord 自己记录每次定义并包装每个 factory。模块查找和模块 hook 都基于这份捕获的注册表。
- JS bundle 拦截 `__r(0)`，在 Discord 入口模块执行前完成初始化。

## 已知限制

- 目前只做了构建验证和基础运行时冒烟检查，尚未对每个功能做完整的真机 UI 验证。
- Discord 升级可能改变 R8 混淆名、Metro 内部结构或 `SemanticColor` 结构。loader hook 针对 React Native 公开类而非混淆名，但未来 RN/Discord 变更仍可能需要适配。
- AMOLED 为实验性补丁，只重写深色背景 semantic token，不保证所有页面完全纯黑。
- 设置页依赖 Discord 的设置模块（`SETTING_RENDERER_CONFIG`、`createList`、`getRootNavigationRef`、`NavigationContainer`）；缺失时会打日志并跳过 UI，仍可通过 `settings.json` 修改设置。
- 仅 hook 主进程，`:phoenix` 重启进程不重复注入。
- 仓库里的 `keystore/***REMOVED***.jks` 是自用模块签名密钥（密码 `***REMOVED***`），用于让 CI 构建保持固定签名、支持覆盖安装；不要用于发布到应用商店。

## 参考与许可

设计参考了 RevengeXposed / Revenge、ShiggyXposed、Vendetta/Bunny 以及 Equicord/Vencord。采用 GPL-3.0 许可。
