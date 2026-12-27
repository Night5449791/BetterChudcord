# BetterChudcord

一个面向官方 Discord Android（`com.discord`）的 LSPosed 模块：不修改 APK，在进程内先注入自己的 Hermes JS bundle，再加载 Discord 原版 bundle。整体思路类似 RevengeXposed / Equicord：JS 侧提供 Metro 模块查找、方法补丁、设置持久化和内置增强，Kotlin 侧负责注入与少量原生 hook。

基线：Discord `359.20 - Stable`（versionCode `359020`），Hermes HBC 98。

## 功能

- **No Track**（默认开启）：JS 侧屏蔽 `initSentry` / analytics `track`；原生侧屏蔽 Sentry 初始化、AppsFlyer `start` 与 libdiscore 崩溃上报。
- **Developer Settings**：让 `DeveloperExperimentStore.isDeveloper` 返回设置值，打开 Discord 开发者实验设置。
- **Silent Typing**：屏蔽 `startTyping` / `stopTyping` / `sendTyping`。
- **AMOLED Theme**（实验性）：尝试基于 `SemanticColor` 模块生成纯黑深色主题，失败时自动跳过。
- **Animation Speed**：原生 hook `ValueAnimator.setDuration` / `Animation.setDuration`，按设置缩放动画时长。
- **BetterChudcord 设置页**：注入 Discord 设置列表，新增 BetterChudcord 分类与开关页。
- **外部插件**：支持从 Discord 文件目录加载简单 JS 插件，见下文。

## 目录结构

```
app/                     Android / LSPosed 模块（Kotlin）
  src/main/kotlin/...    Main.kt, NativeTweaks.kt, NativeSettings.kt
  src/main/assets/       xposed_init, betterchudcord.bundle（构建产物）
bundle/                  JS bundle 源码（esbuild + hermes-compiler）
  src/metro.js           Metro __d/__r hook、模块查找、factory 包装
  src/patcher.js         before / after / instead
  src/storage.js         设置读写（Discord 文件目录）
  src/runtime.js         内置增强、AMOLED、外部插件、设置 UI 调度
  src/ui/settings.js     Discord 设置页注入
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

也可以直接推送到 GitHub，由 `.github/workflows/build.yml` 自动构建并上传 `BetterChudcord-debug` artifact。

## 安装

1. 安装 debug APK。
2. 在 LSPosed / Vector 等管理器中启用 **BetterChudcord**。
3. 作用域勾选 **Discord（com.discord）**。
4. 重启 Discord（或重启设备）。

## 设置

- 设置页：Discord 设置 → 找到 **BetterChudcord** 分类。
- 设置文件：`/data/data/com.discord/files/betterchudcord/settings.json`

默认值：

```json
{
  "noTrack": true,
  "developerSettings": false,
  "silentTyping": false,
  "amoled": false,
  "animationSpeed": 1,
  "externalPlugins": []
}
```

`animationSpeed` 原生侧每秒左右重读一次，取值限制在 `0.1`–`5`。

## 外部插件

将 JS 文件放到：

```
/data/data/com.discord/files/betterchudcord/plugins/<file>.js
```

在 `settings.json` 的 `externalPlugins` 里填入文件名，例如 `["example.js"]`。插件源码格式：

```js
// 文件内容是一个函数体，返回 onLoad / onUnload
return {
    onLoad: function () {
        var api = betterchudcord;
        var store = api.metro.findByProps("getChannel");
        api.log("example plugin loaded", !!store);
    },
    onUnload: function () {}
};
```

注入到插件的 `betterchudcord` API：

- `betterchudcord.metro`: `findByProps`, `findByPropsAll`, `findByName`, `findByStoreName`, `findAllByProps`, `requireModule`, `forEachModule`, `addModuleHook`
- `betterchudcord.patcher`: `before`, `after`, `instead`
- `betterchudcord.settings`, `saveSettings()`, `applySetting(key)`
- `betterchudcord.native`: `getNativeModule`, `readFileText`, `writeFileText`, `documentsDir`
- `betterchudcord.log`, `betterchudcord.warn`

## 已知限制

- 当前只在静态层面验证：JS bundle 可编译为 HBC 98，Android 工程通过 CI 编译；**尚未在真机/模拟器上验证 Discord 内实际效果**。
- Discord 升级后 R8 混淆名、Metro 模块结构或 `SemanticColor` 结构可能变化；DexKit 用于定位 `JSBundleLoaderDelegate`，失败时回退到已知类名。
- AMOLED 为实验性补丁，只修改深色背景相关 semantic token，不保证所有页面完全纯黑。
- 设置页依赖 Discord 设置模块（`SETTING_RENDERER_CONFIG`、`createList`、`SettingsRootNavigationRef` 等）；找不到时会静默跳过，仍可通过 `settings.json` 修改设置。
- 仅支持主进程，`:phoenix` 重启进程不重复注入。

## 参考与许可

设计参考了 RevengeXposed / Revenge、ShiggyXposed、Vendetta/Bunny 的加载与 Metro 模块查找方式，以及 Equicord/Vencord 的插件化思路。本项目采用 GPL-3.0。
