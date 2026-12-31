# BetterChudcord

BetterChudcord 是一个面向官方 Discord Android（`com.discord`）的 LSPosed 模块。它不需要修改
Discord 的 APK，就能加上类似 Equicord 的增强功能，还自带一个管理器应用，日常使用基本不用手改
JSON 文件。

管理器里可以在两种客户端之间切换：

- **Phoenix（推荐）**：Discord 原生的 Rust 客户端，加上我们用 Rust 写的插件运行时（QuickJS），
  支持 Equicord 2 插件。
- **ReactJS（旧版）**：Discord 经典的 React Native 客户端，在它自己的 bundle 之前注入
  BetterChudcord 的 Hermes bundle。

> 第一次用？先看 [安装](#安装)，再看 [使用管理器](#使用管理器)。
> 想改代码？从 [从源码构建](#从源码构建) 和 [docs/PHOENIX_API.md](docs/PHOENIX_API.md) 开始。

当前版本：**0.8.0 (28)**。已在 Discord **361.5 Alpha (361205)** Android arm64 上验证；
旧版 bundle 也验证过 Discord **359.20 Stable**。

## 项目里有什么

| 部分 | 位置 | 作用 |
|---|---|---|
| 管理器应用 | `lib/`、`android/` | 用 `prism_ui` 做的 Flutter 应用：切换客户端、管理插件和设置、导入插件、看日志、切换界面语言 |
| Android 宿主 | `android/app/src/main/kotlin/...` | LSPosed 入口（`Main.kt`）、管理器后端（`ManagerBridge.kt`）、Flutter 页面容器（`MainActivity.kt`） |
| Phoenix 运行时 | `phoenix/` | Rust + QuickJS 运行时：绕过 Phoenix 门禁、加载插件、执行原生 Hook |
| Phoenix JS 层 | `android/app/src/main/assets/phoenix/` | Equicord 2 兼容层（`prelude.js`、`polyfills.js`）、宿主适配（`host.js`）、BetterChudcord API（`betterchudcord.js`） |
| 内置插件 | `android/app/src/main/assets/phoenix-plugins/` | 目前没有内置插件；`index.json` 保存管理器用的元数据与设置结构 |
| 旧版 bundle | `bundle/` | ReactJS 的 Hermes bundle 源码（esbuild + Hermes 编译器） |
| 文档 | `docs/PHOENIX_API.md`、`TODO.md`、`AGENTS.md` | API 参考、待办清单、贡献者说明 |

## 安装

1. 安装模块 APK（CI 产物或本地构建的 `app-release.apk`）。
2. 打开 LSPosed（或兼容的管理器），启用 **BetterChudcord**，作用域勾选 **Discord（`com.discord`）**。
3. 彻底关闭 Discord，再重新打开。（如果首次启用后 LSPosed 提示需要重启设备，按它的提示操作。）
4. 打开 **BetterChudcord** 管理器应用，选择客户端、插件和设置。

所有版本使用同一把外部 PKCS12 签名密钥（别名 `night5449791`），CI 通过仓库 secrets
（`ANDROID_KEYSTORE_BASE64`、`ANDROID_KEYSTORE_PASSWORD`、`ANDROID_KEY_ALIAS`、`ANDROID_KEY_PASSWORD`）
注入，不把私钥或密码写进仓库。这样新版本可以直接覆盖安装，不用重新配置 LSPosed 作用域。

## 使用管理器

管理器底部有五个分类：

- **主页**：一眼看到模块/Discord 版本、LSPosed 连接状态、运行时信息和快捷操作（打开 Discord、
  打开 Discord 应用信息、刷新）。`主页 → 概览 → 状态` 可以看到 Phoenix 门禁绕过和插件是否已加载。
- **Discord**：切换 **ReactJS（旧版）** 和 **Phoenix（Rust）**，查看当前生效的原生 Hook，
  打开 Discord，以及查看 Discord 的包版本。
- **插件**：浏览内置插件（支持搜索和标签筛选）、开关插件，点进详情页看 **概览**、**设置**
  （按插件结构渲染的可编辑项）或 **原始数据** JSON。`插件 → 外部` 管理已导入的插件（启用/删除）；
  `插件 → 安装` 可以从 URL 或本地 `.js` 文件导入插件。
- **设置**：`核心` 里编辑旧版 ReactJS 选项（No Track、开发者设置、静默输入、动画速度）
  以及**管理器语言**；`Phoenix` 显示运行时信息并可以重置插件覆盖值；`旧版` 编辑旧的 ReactJS
  插件开关和 FakeNitro 选项。
- **运行时**：引擎/Hook 状态、从 Discord 镜像过来的运行时日志（全部 / 插件相关 / 错误），
  以及排错用的路径和版本信息。

### Discord 内设置（Phoenix）

Discord 以 **Phoenix** 模式运行时，打开你的头像 → **设置**。在前几项设置（Account / Content &
Social / Data & Privacy）之后会多出一行 **BetterChudcord**，点开是 Discord 风格的原生应用内设置页，目前里面提供
**No Track** 开关（实时控制 Sentry、AppsFlyer 和崩溃上报 Hook 是否拦截）；
Phoenix 没有内置 **Silent Typing** 插件，也没有输入 Hook，静默输入仅旧版 ReactJS 客户端可用。
还提供 **Fake Nitro** 开关（表情能力绕过）；完整的链接转换仍在计划中。
这个弹窗和管理器读写同一份 `settings.json`，No Track 改动在重启 Discord 后仍会保留；
不过管理器界面仍显示上次保存的远程值，直到再次编辑；目前只在 ReactJS 客户端可用的功能会标注为 Phoenix 暂不可用。

### 管理器语言

`设置 → 核心 → 通用 → 管理器语言` 可以在 **简体中文** 和 **English** 之间切换。这个设置只影响
管理器应用本身，不会影响 Discord。选择保存在管理器自己的偏好文件 `manager_prefs.xml` 里；
首次启动会跟随系统语言（中文系统用简体中文，其他用 English）。

### 切换客户端

在 `Discord → 客户端 → 启动模式`（或 `主页 → 快捷 → 客户端`）选择 **ReactJS（旧版）** 或
**Phoenix（Rust）**。选择会通过 LSPosed 远程偏好写入 Discord 的 `discord_fat_client` 配置，
彻底关闭并重新打开 Discord 后生效。

### 插件

- **内置插件**：目前模块 APK 里没有内置 Phoenix 插件——Phoenix 的 Silent Typing 插件与输入
  Hook 已移除，静默输入仅旧版 ReactJS 客户端可用。插件开关和设置仍写入
  `equicord-settings.json`，Rust 运行时会在大约 400 ms 内自动重载。
- **外部插件**是兼容 Equicord 2 的 `.js` bundle。可以从 URL 或 Android 文件选择器导入；管理器
  会保存文件并通过 LSPosed 远程文件同步，模块再把它复制到 Discord 的
  `files/betterchudcord/phoenix-plugins/`，运行时自动加载。
- 插件文件需要带清单头，例如：
  ```js
  // @name MyPlugin
  // @description Does something useful
  // @author Your Name
  // @tags Chat
  // @enabled false
  ```
  插件本身是 esbuild 打出来的 IIFE，内部调用 `equicord.definePlugin(...)`。完整的 API、设置结构、
  `dataStore`、`betterchudcord` 全局对象和示例见 [docs/PHOENIX_API.md](docs/PHOENIX_API.md)。

### 配置文件在哪

Discord 数据目录（`/data/data/com.discord/files/betterchudcord/`）下：

| 文件/目录 | 用途 |
|---|---|
| `equicord-settings.json` | Phoenix 插件开关和每个插件的设置 |
| `phoenix-plugins/*.js` | 外部 Phoenix 插件 |
| `phoenix-plugin-data/` | 插件存储和 `equicord.dataStore` 文件 |
| `phoenix-runtime.log` | Rust 运行时日志（也会镜像到管理器） |
| `settings.json` | 旧版 ReactJS 设置 |
| `plugins/*.js` | 旧版 ReactJS 外部插件（需要在 `settings.json` 的 `externalPlugins` 中列出） |

管理器自己的文件在管理器应用的数据目录：`external-plugins/` 存放导入的插件 bundle，
`runtime/phoenix-runtime.log` 是镜像日志，`shared_prefs/manager_prefs.xml` 保存管理器语言。

## 工作原理（简版）

- **旧版 ReactJS**：Kotlin Hook React Native 公开的 `JSBundleLoader` 工厂方法，让返回的 loader
  先加载模块 APK 里的 `assets://betterchudcord.bundle`，再加载 Discord 自己的 bundle。JS bundle
  再 Hook Metro 的 `__d` / `__r`，建立模块注册表并应用运行时补丁。
- **Phoenix**：Kotlin 加载 `libbetterchudcord.so`，它等待 Discord 的 `libapp.so`，校验原始指令
  字节后绕过 `ClientAccessGate` 访问检查，然后启动 QuickJS。每个插件都有独立的 QuickJS 上下文，
  可以使用 `equicord` 和 `betterchudcord` 两套 API。
- **管理器 ↔ Discord**：管理器写入 LSPosed 远程偏好（`betterchudcord_native`）和远程文件
  （`plugin-*.js`）；`Main.kt` 监听变化并更新 Discord 数据目录里的文件。Discord 的运行时日志
  通过显式广播发给管理器里的 `LogReceiver`，这样管理器就能看到日志。
- **原生 Hook**：Discord 361.5 arm64 的偏移写在 `phoenix/src/hooks.rs` 里，写入前会校验原始
  字节；遇到不认识的 Discord 版本会保持原样并记录日志。

## 从源码构建

### 环境要求

- Node.js 20+（CI 用 22），用来构建旧版 Hermes bundle
- JDK 21、Android SDK platform 36、build-tools 36.0.0、NDK `27.2.12479018`
- Rust stable，并安装 `aarch64-linux-android` target
- Flutter stable（`prism_ui ^0.2.0` 需要 Flutter ≥ 3.47 / Dart ≥ 3.10）

最省事的方式是走 GitHub Actions：推送到 `master`/`main`（或在 Actions 页面手动运行 **Build APK**）。
它会依次构建 Hermes bundle、测试并编译 Rust 运行时、运行 `flutter analyze`、构建 release APK，
并上传为 **`BetterChudcord-debug`** artifact（artifact 名字是历史遗留，里面的 APK 是
`app-release.apk`）。

本地构建时，请在仓库根目录按顺序执行：

```bash
# 1. 旧版 Hermes bundle -> android/app/src/main/assets/betterchudcord.bundle
cd bundle
npm ci
npm run build
cd ..

# 2. Rust 运行时测试（在电脑上跑）
cargo test --manifest-path phoenix/Cargo.toml

# 3. 编译 Android arm64 的 Rust 运行时
#    ANDROID_HOME 改成你的 SDK 路径
NDK="$ANDROID_HOME/ndk/27.2.12479018"
TOOLCHAIN="$NDK/toolchains/llvm/prebuilt/linux-x86_64"
export CC_aarch64_linux_android="$TOOLCHAIN/bin/aarch64-linux-android24-clang"
export AR_aarch64_linux_android="$TOOLCHAIN/bin/llvm-ar"
export CARGO_TARGET_AARCH64_LINUX_ANDROID_LINKER="$TOOLCHAIN/bin/aarch64-linux-android24-clang"
cargo build --manifest-path phoenix/Cargo.toml --release --target aarch64-linux-android
mkdir -p android/app/src/main/jniLibs/arm64-v8a
cp phoenix/target/aarch64-linux-android/release/libbetterchudcord.so \
   android/app/src/main/jniLibs/arm64-v8a/

# 4. Flutter 管理器 APK
cat > android/local.properties <<EOF
sdk.dir=$ANDROID_HOME
flutter.sdk=$(dirname "$(dirname "$(which flutter)")")
EOF
flutter pub get
flutter analyze --no-fatal-infos --no-fatal-warnings
chmod +x android/gradlew
flutter build apk --release --target-platform android-arm64
```

APK 输出在 `build/app/outputs/flutter-apk/app-release.apk`。

开发时常用的小命令：

- `cargo run --manifest-path phoenix/Cargo.toml --example sim -- /tmp/bc-sim`：不用 Android 就能在
  电脑上跑一遍 QuickJS 插件引擎（目录里放 `betterchudcord/equicord-settings.json`，需要的话再放
  `betterchudcord/phoenix-plugins/`）。
- `cargo test --manifest-path phoenix/Cargo.toml`：运行 `phoenix/tests/runtime.rs` 里的 Rust 测试。

## 旧版 ReactJS 客户端说明

旧版客户端保留原来的 BetterChudcord bundle 和设置页：

- 核心选项：No Track、开发者设置、静默输入、动画速度（原生 Hook，0.1×–5×）。
- 内置插件：FakeNitro、Don't Round My Timestamps、Unindent、隐藏输入状态提示、平台伪装（iOS）、
  隐藏好友请求角标，以及生成的 Equicord 插件目录（未移植的条目会保持禁用并显示
  “Not ported yet”）。
- 旧版外部 ReactJS 插件放在 `files/betterchudcord/plugins/<file>.js`，并要在 `settings.json`
  的 `externalPlugins` 里列出。它们可以使用旧版 `betterchudcord.metro`、`betterchudcord.patcher`、
  `betterchudcord.settings` API，或者 `bundle/src/` 里实现的 CommonJS 风格 Equicord 兼容层
  （`require("@webpack")`、`@webpack/common`、`@api/Settings`、`@api/MessageEvents`、`@utils/*`）。
  未实现的虚拟模块会解析成带警告日志的 stub，至少保证插件能加载。
- Equicord 的正则 `patches` 是针对 Discord JS 源码的，而 Hermes 字节码里没有源码；需要改成运行时
  Hook 或发送前/编辑前监听器。

## 已知限制

- Phoenix 原生 Hook 目前固定针对 Discord **361.5 Alpha（361205）arm64** 的偏移。运行时定位和
  多版本表还在计划中，所以 Discord 更新后 Hook 可能会暂时失效，需要更新偏移。
- Phoenix 没有内置 **Silent Typing** 插件，也没有原生输入 Hook；静默输入仅旧版 ReactJS 客户端可用。
- Phoenix 里不少 Equicord gateway/REST/store/UI API 还是安全的 stub；插件能加载，但依赖实时
  Discord 数据或 UI 插槽的功能还没移植。
- 旧版 ReactJS 功能依赖 Discord 内部模块，Discord 更新可能改动 R8 名称或 Metro 内部结构，需要
  跟着调整。
- 只 Hook Discord 主进程，`:phoenix` 重启进程不处理。

完整待办见 [TODO.md](TODO.md)。

## 致谢与许可

设计参考了 RevengeXposed / Revenge、ShiggyXposed、Vendetta/Bunny、Equicord/Vencord，以及
`prism_ui` 项目。采用 GPL-3.0 许可。
