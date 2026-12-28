import 'package:flutter/widgets.dart';

/// Manager-only UI language. Stored in the manager app's own preferences and
/// never synced to Discord.
class ManagerLocale extends InheritedWidget {
  const ManagerLocale({
    super.key,
    required this.language,
    required super.child,
  });

  final String language;

  static String of(BuildContext context) =>
      context.dependOnInheritedWidgetOfExactType<ManagerLocale>()?.language ?? 'en';

  @override
  bool updateShouldNotify(ManagerLocale oldWidget) => oldWidget.language != language;
}

extension ManagerL10n on BuildContext {
  String get managerLanguage => ManagerLocale.of(this);

  bool get isChinese => managerLanguage == 'zh';

  /// Looks up a Simplified Chinese translation for an English source string.
  /// Supports `{placeholder}` substitution for dynamic values.
  String t(String english, [Map<String, String>? args]) {
    var text = isChinese ? (_zh[english] ?? english) : english;
    if (args != null) {
      args.forEach((key, value) {
        text = text.replaceAll('{$key}', value);
      });
    }
    return text;
  }
}

const Map<String, String> _zh = <String, String>{
  // Categories, tabs and subtabs
  'Home': '主页',
  'Discord': 'Discord',
  'Plugins': '插件',
  'Settings': '设置',
  'Runtime': '运行时',
  'Overview': '概览',
  'Quick': '快捷',
  'Summary': '摘要',
  'Health': '状态',
  'Client': '客户端',
  'Launch mode': '启动模式',
  'Gate bypass': '网关绕过',
  'Tools': '工具',
  'Shortcuts': '快捷操作',
  'Package': '应用包',
  'Info': '信息',
  'Bundled': '内置',
  'All': '全部',
  'Chat': '聊天',
  'Privacy': '隐私',
  'External': '外部',
  'Installed': '已安装',
  'Folder': '文件夹',
  'Install': '安装',
  'From URL': '从 URL',
  'From file': '从文件',
  'Core': '核心',
  'General': '通用',
  'Appearance': '外观',
  'Performance': '性能',
  'Data': '数据',
  'Legacy': '旧版',
  'FakeNitro': 'FakeNitro',
  'Status': '状态',
  'Engine': '引擎',
  'Hooks': 'Hook',
  'Logs': '日志',
  'Errors': '错误',
  'Environment': '环境',
  'Paths': '路径',
  'Versions': '版本',
  'Maintenance': '维护',
  'Phoenix': 'Phoenix',

  // Shared labels and statuses
  'Refresh': '刷新',
  'Retry': '重试',
  'Save': '保存',
  'Yes': '是',
  'No': '否',
  'None': '无',
  'Never': '从未',
  'Enabled': '已启用',
  'Inactive': '未启用',
  'Patched': '已打补丁',
  'Not observed': '未检测到',
  'Not observed yet': '尚未检测到',
  'Not received': '未收到',
  'Mirrored': '已镜像',
  'Not synced': '未同步',
  'Not synced yet': '尚未同步',
  'Remote prefs available': '远程偏好可用',
  'Bypass active': '绕过已生效',
  'Started in this session': '本次会话已启动',
  'No runtime log yet': '暂无运行时日志',
  'Plugin sync': '插件同步',
  'Runtime log': '运行时日志',
  'Loaded plugins': '已加载插件',
  'Log updated': '日志更新于',
  'Recent runtime log': '最近运行时日志',
  'Silent typing hook': '静默输入 Hook',
  'ClientAccessGate': 'ClientAccessGate',
  'Equicord API': 'Equicord API',
  'BetterChudcord API': 'BetterChudcord API',
  'Not forced': '未强制',
  'LSPosed connected': 'LSPosed 已连接',
  'LSPosed offline': 'LSPosed 未连接',
  'Discord missing': '未安装 Discord',
  'Open Discord': '打开 Discord',
  'Opening Discord': '正在打开 Discord',
  'Could not open Discord': '打开 Discord 失败',
  'Discord app info': 'Discord 应用信息',
  'Could not open app info': '打开应用信息失败',
  'Plugin engine': '插件引擎',
  'Settings file': '设置文件',
  'Runtime API': '运行时 API',
  'Compatibility': '兼容性',
  'Module version': '模块版本',
  'Discord version': 'Discord 版本',
  'Discord version code': 'Discord 版本代码',
  'Discord installed': '已安装 Discord',
  'Equicord settings': 'Equicord 设置',
  'Legacy settings': '旧版设置',
  'Discord plugin dir': 'Discord 插件目录',
  'Manager external dir': '管理器外部插件目录',
  'Plugin dir': '插件目录',
  'External dir': '外部插件目录',
  'DataStore': 'DataStore',
  'Version name': '版本名称',
  'Version code': '版本代码',
  'Module package': '模块包名',
  'QuickJS via rquickjs': 'QuickJS via rquickjs',
  'Equicord 2 API': 'Equicord 2 API',

  // Home
  'Discord manager · v{version} ({code})': 'Discord 管理器 · v{version} ({code})',
  'Discord {version}': 'Discord {version}',
  '{count} bundled · {external} external': '{count} 个内置 · {external} 个外部',
  '{count} active': '{count} 个生效',
  'Phoenix plugins run inside Discord through the Rust runtime. The Equicord 2 API and BetterChudcord API are available to every plugin.':
      'Phoenix 插件通过 Rust 运行时在 Discord 内运行。所有插件均可使用 Equicord 2 API 和 BetterChudcord API。',
  'Launch Discord in Phoenix mode to start the runtime and populate logs.':
      '以 Phoenix 模式启动 Discord 后即可启动运行时并产生日志。',
  'ReactJS (legacy)': 'ReactJS（旧版）',
  'The classic React Native Discord client with the injected BetterChudcord Hermes bundle.':
      '经典 React Native Discord 客户端，注入 BetterChudcord Hermes bundle。',
  'Phoenix (Rust)': 'Phoenix（Rust）',
  "Discord's native Rust client with the Rust plugin runtime, gate bypass and plugin hooks.":
      'Discord 原生 Rust 客户端，带 Rust 插件运行时、网关绕过和插件 Hook。',
  'Discord applies the selected client on its next launch. Close Discord completely before reopening it.':
      'Discord 会在下次启动时应用所选客户端。重新打开前请先彻底关闭 Discord。',
  'Launch the selected client': '启动所选客户端',
  'Open Android application settings': '打开 Android 应用设置',
  'Refresh manager state': '刷新管理器状态',
  'Reload remote preferences, plugins and runtime logs': '重新读取远程偏好、插件和运行时日志',
  'Manage Phoenix plugins': '管理 Phoenix 插件',
  'Open the bundled plugin manager': '打开内置插件管理',
  'Saved: {label}': '已保存：{label}',
  'Saved locally: {label} (LSPosed service not connected)':
      '已保存到本地：{label}（LSPosed 服务未连接）',

  // Discord
  'React Native client with BetterChudcord Hermes bundle, Metro hooks, settings UI and legacy plugins.':
      'React Native 客户端，带 BetterChudcord Hermes bundle、Metro Hook、设置界面和旧版插件。',
  'Native Rust client with the BetterChudcord Rust runtime, QuickJS plugin engine, Equicord 2 API and native hooks.':
      '原生 Rust 客户端，带 BetterChudcord Rust 运行时、QuickJS 插件引擎、Equicord 2 API 和原生 Hook。',
  'Recommended': '推荐',
  "The selection is written to Discord's fat-client preference. Fully close Discord and reopen it to switch clients.":
      '选择会写入 Discord 的 fat-client 偏好。彻底关闭并重新打开 Discord 后切换生效。',
  'Bypassed in current runtime': '当前运行时已绕过',
  'Hook 1': 'Hook 1',
  'state producer · libapp.so+0x3904894': '状态生成器 · libapp.so+0x3904894',
  'Hook 2': 'Hook 2',
  'selector · libapp.so+0x3916308': '选择器 · libapp.so+0x3916308',
  'Typing hook': '输入 Hook',
  'Patched · libapp.so+0x899C2C': '已打补丁 · libapp.so+0x899C2C',
  'The Rust runtime verifies the original instruction bytes before writing. A different Discord build is left untouched and logged in Runtime → Logs.':
      'Rust 运行时写入前会校验原始指令字节。不同的 Discord 版本会保持原样并记录到“运行时 → 日志”。',
  'Launch Phoenix (Rust client)': '启动 Phoenix（Rust 客户端）',
  'Launch ReactJS (legacy client)': '启动 ReactJS（旧版客户端）',
  'Launch Discord': '启动 Discord',
  'Version, storage and permissions in Android settings': '在 Android 设置中查看版本、存储和权限',
  'Refresh state': '刷新状态',
  'Reload preferences and runtime status': '重新读取偏好和运行时状态',

  // Plugins
  'Search bundled plugins': '搜索内置插件',
  'No plugins match': '没有匹配的插件',
  'Try another search or tag filter.': '试试其他搜索词或标签筛选。',
  'Plugin': '插件',
  'Tap a plugin to inspect its metadata and settings. Toggling a plugin writes to equicord-settings.json; the Rust runtime reloads it automatically.':
      '点击插件查看元数据和设置。切换开关会写入 equicord-settings.json，Rust 运行时会自动重载。',
  'Back to plugins': '返回插件列表',
  'Raw': '原始数据',
  'Authors: {authors}': '作者：{authors}',
  'Bundle: {file}': '文件：{file}',
  'Load this plugin in the Phoenix runtime': '在 Phoenix 运行时中加载此插件',
  'No plugin settings': '没有插件设置',
  'This plugin does not define any configurable settings.': '此插件没有定义可配置的设置。',
  'Stored in equicord-settings.json under plugins.{name}.':
      '保存在 equicord-settings.json 的 plugins.{name} 下。',
  'Reset plugin settings': '重置插件设置',
  'Reset {name} settings': '已重置 {name} 设置',
  'Reset locally (LSPosed offline)': '已在本地重置（LSPosed 未连接）',
  'Manager folder': '管理器目录',
  'Sync channel': '同步通道',
  'LSPosed remote files (plugin-*.js)': 'LSPosed 远程文件（plugin-*.js）',
  'Reload': '重载',
  'Automatic on file change': '文件变化时自动重载',
  "Imported plugins are stored in the manager app, copied to LSPosed remote files, then extracted into Discord's plugin folder by the module on the next sync.":
      '导入的插件保存在管理器应用中，复制到 LSPosed 远程文件，随后模块会在下次同步时解压到 Discord 的插件目录。',
  'No external plugins': '暂无外部插件',
  'Import an Equicord 2-compatible .js bundle from a URL or a local file.':
      '从 URL 或本地文件导入兼容 Equicord 2 的 .js bundle。',
  'Import a plugin': '导入插件',
  'Delete plugin': '删除插件',
  'External plugins use the same Equicord 2 / BetterChudcord APIs as bundled plugins.':
      '外部插件与内置插件使用相同的 Equicord 2 / BetterChudcord API。',
  'Pick a local plugin bundle': '选择本地插件 bundle',
  'Choose a .js bundle with a // @name manifest header. It is copied into the manager and synced to Discord through LSPosed remote files.':
      '选择带 // @name 清单头的 .js bundle。它会复制到管理器中并通过 LSPosed 远程文件同步到 Discord。',
  'Pick .js file': '选择 .js 文件',
  'No plugin imported': '未导入插件',
  'Imported {name}': '已导入 {name}',
  'Install from URL': '从 URL 安装',
  'Download an Equicord 2-compatible .js bundle over HTTPS and install it as an external plugin.':
      '通过 HTTPS 下载兼容 Equicord 2 的 .js bundle 并作为外部插件安装。',
  'Downloading…': '下载中…',
  'Download & import': '下载并导入',
  'Enter a valid http(s) plugin URL': '请输入有效的 http(s) 插件 URL',
  'Import failed': '导入失败',
  'Download failed: {error}': '下载失败：{error}',
  'Enabled {name}': '已启用 {name}',
  'Disabled {name}': '已禁用 {name}',
  'enabled': '已启用',
  'disabled': '已禁用',
  'Saved locally: {state} {name}': '已保存到本地：{state} {name}',
  'Deleted {file}': '已删除 {file}',
  'Could not delete {file}': '删除 {file} 失败',
  'Saved {key}': '已保存 {key}',
  'Saved locally (LSPosed offline)': '已保存到本地（LSPosed 未连接）',

  // Settings
  'Applied to the legacy ReactJS client (settings.json)':
      '应用于旧版 ReactJS 客户端（settings.json）',
  'No Track': 'No Track',
  'Block Sentry and analytics hooks in the ReactJS client':
      '在 ReactJS 客户端中屏蔽 Sentry 和分析 Hook',
  'Developer Settings': '开发者设置',
  'Expose Discord developer experiment settings': '显示 Discord 开发者实验设置',
  'Silent Typing (ReactJS)': '静默输入（ReactJS）',
  'Suppress typing indicators in the legacy client': '在旧版客户端中隐藏输入状态提示',
  'Legacy ReactJS client theme options': '旧版 ReactJS 客户端主题选项',
  'AMOLED Theme': 'AMOLED 主题',
  'Best-effort pure-black dark theme for the ReactJS client':
      '为 ReactJS 客户端启用尽力而为的纯黑深色主题',
  'Animation speed scales native ValueAnimator and Animation durations in the Discord process.':
      '动画速度会缩放 Discord 进程中原生 ValueAnimator 和 Animation 的时长。',
  'Phoenix runtime': 'Phoenix 运行时',
  'Phoenix plugins are configured in the Plugins category. Per-plugin values are stored in equicord-settings.json and hot-reloaded by the Rust runtime.':
      'Phoenix 插件在“插件”分类中配置。各插件设置保存在 equicord-settings.json 中，由 Rust 运行时热重载。',
  'Plugin settings data': '插件设置数据',
  'Reset manager overrides for a bundled plugin': '重置内置插件的管理器覆盖项',
  'Reset {name}': '重置 {name}',
  'Restore default plugin setting values': '恢复插件设置默认值',
  'Legacy ReactJS plugins': '旧版 ReactJS 插件',
  'Stored in settings.json · applies on next ReactJS launch':
      '保存在 settings.json · 下次启动 ReactJS 时生效',
  'Bypass Nitro capability checks and transform emoji/sticker links':
      '绕过 Nitro 权限检查并转换表情/贴纸链接',
  "Don't Round My Timestamps": '不要舍入我的时间戳',
  'Round relative timestamps down': '将相对时间戳向下取整',
  'Unindent': '取消缩进',
  'Trim leading indentation from outgoing code blocks': '移除发送代码块的前导缩进',
  'Hide Typing Indicator': '隐藏输入状态提示',
  'Hide the typing indicator in the ReactJS client': '在 ReactJS 客户端中隐藏输入状态提示',
  'Platform Spoof (iOS)': '平台伪装（iOS）',
  'Report the client platform as iOS': '将客户端平台上报为 iOS',
  'Hide Friend Request Badge': '隐藏好友请求角标',
  'Hide the pending friend request count': '隐藏待处理好友请求数量',
  'FakeNitro settings': 'FakeNitro 设置',
  'Legacy ReactJS plugin settings': '旧版 ReactJS 插件设置',
  'Enable Emoji Bypass': '启用表情绕过',
  'Allow using emojis everywhere': '允许在任何地方使用表情',
  'Transform Emojis': '转换表情',
  'Convert unusable custom emoji to links': '将不可用的自定义表情转换为链接',
  'Enable Sticker Bypass': '启用贴纸绕过',
  'Allow using stickers everywhere': '允许在任何地方使用贴纸',
  'Transform Stickers': '转换贴纸',
  'Convert unusable stickers to links': '将不可用的贴纸转换为链接',
  'Stream Quality Bypass': '画质绕过',
  'Unlock high stream quality': '解锁高画质直播',
  'Clips Bypass': 'Clips 绕过',
  'Unlock Clips features': '解锁 Clips 功能',
  'Emoji Hyperlinks': '表情超链接',
  'Use markdown hyperlinks for emojis': '为表情使用 Markdown 超链接',
  'Sticker Hyperlinks': '贴纸超链接',
  'Use markdown hyperlinks for stickers': '为贴纸使用 Markdown 超链接',
  'Transform Compound Sentences': '转换复合句',
  'Transform emoji in longer sentences': '转换较长句子中的表情',
  'Disable Embed Permission Check': '禁用嵌入权限检查',
  'Skip embed permission checks': '跳过嵌入权限检查',
  'Saved legacy setting': '已保存旧版设置',
  'Animation Speed': '动画速度',
  'Scale native Android animation durations from 0.1× to 5.0×.':
      '缩放 Android 原生动画时长，范围 0.1× 到 5.0×。',
  'Manager language': '管理器语言',
  'Applies only to this manager app. Discord is not affected.':
      '仅应用于本管理器应用，不影响 Discord。',
  'Manager language saved': '已保存管理器语言',
  'Could not save manager language': '保存管理器语言失败',

  // Runtime
  'No hook activity yet': '暂无 Hook 活动',
  'Start Discord in Phoenix mode to load the native hooks.':
      '以 Phoenix 模式启动 Discord 以加载原生 Hook。',
  'Bundled plugins': '内置插件',
  'External plugins': '外部插件',
  'Enabled plugins': '已启用插件',
  'Refresh runtime state': '刷新运行时状态',
  'Reload plugin status, logs and remote preferences': '重新读取插件状态、日志和远程偏好',
  'No runtime logs': '暂无运行时日志',
  'Launch Discord Phoenix and open this tab again to see runtime output.':
      '启动 Discord Phoenix 后再次打开此标签页查看运行时输出。',
  '{count} lines · mirrored from phoenix-runtime.log':
      '{count} 行 · 镜像自 phoenix-runtime.log',

  // Shell
  'Manager bridge unavailable': '管理器桥未连接',
};
