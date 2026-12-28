import 'dart:typed_data';

import 'package:flutter/services.dart';

/// Channel bridge to [ManagerBridge] in the Android host.
class ManagerApi {
  static const MethodChannel _channel = MethodChannel(
    'com.betterchudcord.xposed/manager',
  );

  static Future<Map<String, dynamic>> getState() async {
    final result = await _channel.invokeMethod<Map<dynamic, dynamic>>('getState');
    return result == null ? <String, dynamic>{} : Map<String, dynamic>.from(result);
  }

  static Future<bool> setClientMode(String mode) async =>
      (await _channel.invokeMethod<bool>('setClientMode', {'mode': mode})) ?? false;

  static Future<bool> setPluginEnabled(String name, bool enabled) async =>
      (await _channel.invokeMethod<bool>('setPluginEnabled', {
        'name': name,
        'enabled': enabled,
      })) ??
      false;

  static Future<bool> setPluginSetting(String plugin, String key, Object? value) async =>
      (await _channel.invokeMethod<bool>('setPluginSetting', {
        'plugin': plugin,
        'key': key,
        'value': value,
      })) ??
      false;

  static Future<bool> resetPluginSettings(String plugin) async =>
      (await _channel.invokeMethod<bool>('resetPluginSettings', {'plugin': plugin})) ?? false;

  static Future<bool> importExternalPlugin(String name, List<int> bytes) async =>
      (await _channel.invokeMethod<bool>('importExternalPlugin', {
        'name': name,
        'bytes': Uint8List.fromList(bytes),
      })) ??
      false;

  static Future<String?> pickExternalPlugin() =>
      _channel.invokeMethod<String>('pickExternalPlugin');

  static Future<bool> deleteExternalPlugin(String file) async =>
      (await _channel.invokeMethod<bool>('deleteExternalPlugin', {'file': file})) ?? false;

  static Future<bool> setLegacySettings(String json) async =>
      (await _channel.invokeMethod<bool>('setLegacySettings', {'json': json})) ?? false;

  static Future<bool> setManagerLanguage(String language) async =>
      (await _channel.invokeMethod<bool>('setManagerLanguage', {'language': language})) ?? false;

  static Future<bool> openDiscord() async =>
      (await _channel.invokeMethod<bool>('openDiscord')) ?? false;

  static Future<bool> openDiscordSettings() async =>
      (await _channel.invokeMethod<bool>('openDiscordSettings')) ?? false;

  static void setServiceListener(void Function(bool bound) listener) {
    _channel.setMethodCallHandler((call) async {
      if (call.method == 'serviceChanged') {
        final args = call.arguments;
        final bound = args is Map && args['bound'] == true;
        listener(bound);
      }
      return null;
    });
  }
}
