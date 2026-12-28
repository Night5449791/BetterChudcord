import 'dart:convert';

import 'package:flutter/foundation.dart';

import 'manager_api.dart';

/// Shared state and actions for the manager shell and pages.
class ManagerController extends ChangeNotifier {
  Map<String, dynamic>? state;
  bool loading = true;
  String? error;

  /// Manager-only UI language ("zh" or "en"). Changing it rebuilds the app.
  final ValueNotifier<String> languageNotifier = ValueNotifier<String>('en');

  ManagerController() {
    ManagerApi.setServiceListener((_) {
      load(silent: true);
    });
    load();
  }

  @override
  void dispose() {
    languageNotifier.dispose();
    super.dispose();
  }

  String get language => languageNotifier.value;

  Future<void> load({bool silent = false}) async {
    if (!silent) {
      loading = state == null;
      notifyListeners();
    }
    try {
      state = await ManagerApi.getState();
      error = null;
      final savedLanguage = state?['managerLanguage'];
      if ((savedLanguage == 'zh' || savedLanguage == 'en') &&
          savedLanguage != languageNotifier.value) {
        languageNotifier.value = savedLanguage as String;
      }
    } catch (e) {
      error = '$e';
    }
    loading = false;
    notifyListeners();
  }

  Future<bool> setLanguage(String language) async {
    if (language != 'zh' && language != 'en') return false;
    final ok = await ManagerApi.setManagerLanguage(language);
    if (ok) {
      state?['managerLanguage'] = language;
      languageNotifier.value = language;
      notifyListeners();
    }
    return ok;
  }

  String get moduleVersion => '${state?['moduleVersion'] ?? '?'}';
  int get moduleVersionCode => (state?['moduleVersionCode'] as num?)?.toInt() ?? 0;
  String get discordVersion => '${state?['discordVersion'] ?? 'unknown'}';
  int get discordVersionCode => (state?['discordVersionCode'] as num?)?.toInt() ?? 0;
  bool get discordInstalled => state?['discordInstalled'] == true;
  String get clientMode => '${state?['clientMode'] ?? ''}';
  bool get serviceBound => state?['serviceBound'] == true;
  bool get remotePluginsSynced => state?['remotePluginsSynced'] == true;
  String get runtimeLog => '${state?['runtimeLog'] ?? ''}';
  int get runtimeLogUpdatedAt => (state?['runtimeLogUpdatedAt'] as num?)?.toInt() ?? 0;
  String get settingsPath => '${state?['settingsPath'] ?? ''}';
  String get legacySettingsPath => '${state?['legacySettingsPath'] ?? ''}';
  String get pluginDir => '${state?['pluginDir'] ?? ''}';
  String get externalDir => '${state?['externalDir'] ?? ''}';

  Map<String, dynamic> get runtimeInfo =>
      Map<String, dynamic>.from((state?['runtimeInfo'] as Map?) ?? const {});

  List<Map<String, dynamic>> get plugins =>
      ((state?['plugins'] as List?) ?? const [])
          .map((item) => Map<String, dynamic>.from(item as Map))
          .toList(growable: false);

  List<Map<String, dynamic>> get externalPlugins =>
      ((state?['externalPlugins'] as List?) ?? const [])
          .map((item) => Map<String, dynamic>.from(item as Map))
          .toList(growable: false);

  int get enabledPluginCount =>
      plugins.where((plugin) => plugin['enabled'] == true).length +
      externalPlugins.where((plugin) => plugin['enabled'] == true).length;

  Future<bool> setClientMode(String mode) async {
    final pushed = await ManagerApi.setClientMode(mode);
    await load(silent: true);
    return pushed;
  }

  Future<bool> setPluginEnabled(String name, bool enabled) async {
    final pushed = await ManagerApi.setPluginEnabled(name, enabled);
    await load(silent: true);
    return pushed;
  }

  Future<bool> setPluginSetting(String plugin, String key, Object? value) async {
    final pushed = await ManagerApi.setPluginSetting(plugin, key, value);
    await load(silent: true);
    return pushed;
  }

  Future<bool> resetPluginSettings(String plugin) async {
    final pushed = await ManagerApi.resetPluginSettings(plugin);
    await load(silent: true);
    return pushed;
  }

  Future<bool> importExternalPlugin(String name, List<int> bytes) async {
    final ok = await ManagerApi.importExternalPlugin(name, bytes);
    await load(silent: true);
    return ok;
  }

  Future<String?> pickExternalPlugin() async {
    final name = await ManagerApi.pickExternalPlugin();
    if (name != null) await load(silent: true);
    return name;
  }

  Future<bool> deleteExternalPlugin(String file) async {
    final ok = await ManagerApi.deleteExternalPlugin(file);
    await load(silent: true);
    return ok;
  }

  Future<bool> openDiscord() => ManagerApi.openDiscord();

  Future<bool> openDiscordSettings() => ManagerApi.openDiscordSettings();

  Map<String, dynamic> get legacySettings {
    final defaults = defaultLegacySettings();
    final raw = state?['legacySettings'];
    if (raw is String && raw.isNotEmpty) {
      final parsed = jsonDecode(raw);
      if (parsed is Map) {
        _deepMerge(defaults, Map<String, dynamic>.from(parsed));
      }
    }
    return defaults;
  }

  Future<bool> saveLegacySettings(Map<String, dynamic> settings) async {
    final pushed = await ManagerApi.setLegacySettings(jsonEncode(settings));
    await load(silent: true);
    return pushed;
  }

  static Map<String, dynamic> defaultLegacySettings() => <String, dynamic>{
        'noTrack': true,
        'developerSettings': false,
        'silentTyping': false,
        'amoled': false,
        'animationSpeed': 1.0,
        'phoenix': <String, dynamic>{
          'allowSwitchWithoutNitro': true,
          'forcePhoenix': false,
        },
        'plugins': <String, dynamic>{
          'dontRoundMyTimestamps': false,
          'noTypingIndicator': false,
          'platformSpoof': false,
          'noPendingCount': false,
          'fakeNitro': false,
          'unindent': false,
        },
        'pluginSettings': <String, dynamic>{
          'fakeNitro': <String, dynamic>{
            'enableEmojiBypass': true,
            'emojiSize': 48,
            'transformEmojis': true,
            'enableStickerBypass': true,
            'stickerSize': 160,
            'transformStickers': true,
            'transformCompoundSentence': false,
            'enableStreamQualityBypass': true,
            'enableClipsBypass': true,
            'useStickerHyperLinks': true,
            'useEmojiHyperLinks': true,
            'hyperLinkText': '{{NAME}}',
            'disableEmbedPermissionCheck': false,
          },
        },
      };

  static void _deepMerge(Map<String, dynamic> target, Map<String, dynamic> source) {
    for (final entry in source.entries) {
      final existing = target[entry.key];
      if (existing is Map && entry.value is Map) {
        final merged = Map<String, dynamic>.from(existing);
        _deepMerge(merged, Map<String, dynamic>.from(entry.value as Map));
        target[entry.key] = merged;
      } else {
        target[entry.key] = entry.value;
      }
    }
  }
}
