import 'package:flutter/widgets.dart';
import 'package:prism_ui/icons/icons.dart';
import 'package:prism_ui/prism_ui.dart';

import '../l10n.dart';
import 'glyphs.dart';
import '../manager_controller.dart';
import 'navigation.dart';
import 'widgets.dart';

class RuntimePage extends StatelessWidget {
  const RuntimePage({
    super.key,
    required this.controller,
    required this.tab,
    required this.subtab,
    required this.onNavigate,
  });

  final ManagerController controller;
  final int tab;
  final int subtab;
  final ManagerNavigate onNavigate;

  @override
  Widget build(BuildContext context) {
    if (tab == 0) return _status(context);
    if (tab == 1) return _logs(context);
    return _environment(context);
  }

  Widget _status(BuildContext context) {
    if (subtab == 1) {
      final hookLines = _lines()
          .where((line) =>
              line.toLowerCase().contains('patched') ||
              line.toLowerCase().contains('clientaccessgate') ||
              line.toLowerCase().contains('silent typing') ||
              line.toLowerCase().contains('hook'))
          .toList();
      return ManagerPageScroll(
        children: [
          const SizedBox(height: 8),
          if (hookLines.isEmpty)
            EmptyCard(
              glyph: ManagerGlyphs.runtime,
              title: context.t('No hook activity yet'),
              description: context.t('Start Discord in Phoenix mode to load the native hooks.'),
            )
          else
            MonospaceBlock(text: hookLines.join('\n'), maxHeight: 420),
        ],
      );
    }
    return ManagerPageScroll(
      children: [
        const SizedBox(height: 8),
        KeyValueCard(
          entries: [
            (context.t('Engine'), '${controller.runtimeInfo['engine'] ?? 'Rust + QuickJS'}'),
            (context.t('Plugin engine'), context.t('QuickJS via rquickjs')),
            (
              context.t('Equicord API'),
              '${controller.runtimeInfo['equicordApi'] ?? 'Equicord 2 compatible'}'
            ),
            (
              context.t('BetterChudcord API'),
              'v${controller.runtimeInfo['betterchudcordApi'] ?? 1}'
            ),
            (context.t('DataStore'), '${controller.runtimeInfo['dataStore'] ?? 'File-backed'}'),
            (context.t('Bundled plugins'), '${controller.plugins.length}'),
            (context.t('External plugins'), '${controller.externalPlugins.length}'),
            (context.t('Enabled plugins'), '${controller.enabledPluginCount}'),
            (
              context.t('Plugin sync'),
              context.t(
                controller.remotePluginsSynced ? 'Remote prefs available' : 'Not synced',
              ),
            ),
            (
              context.t('Runtime log'),
              context.t(controller.runtimeLogUpdatedAt == 0 ? 'Not received' : 'Mirrored'),
            ),
          ],
        ),
        const SizedBox(height: 8),
        ManagerSection(
          items: [
            ActionTile(
              glyph: ManagerGlyphs.refresh,
              title: context.t('Refresh runtime state'),
              subtitle: context.t('Reload plugin status, logs and remote preferences'),
              onPressed: () => controller.load(),
            ),
          ],
        ),
      ],
    );
  }

  Widget _logs(BuildContext context) {
    var lines = _lines();
    if (subtab == 1) {
      lines = lines
          .where((line) =>
              line.toLowerCase().contains('plugin') ||
              line.toLowerCase().contains('equicord-settings'))
          .toList();
    } else if (subtab == 2) {
      lines = lines
          .where((line) {
            final lower = line.toLowerCase();
            return lower.contains('error') ||
                lower.contains('warn') ||
                lower.contains('failed') ||
                lower.contains('mismatch') ||
                lower.contains('not found');
          })
          .toList();
    }
    if (lines.length > 250) {
      lines = lines.sublist(lines.length - 250);
    }
    if (lines.isEmpty) {
      return ManagerPageScroll(
        children: [
          const SizedBox(height: 8),
          EmptyCard(
            glyph: ManagerGlyphs.runtime,
            title: context.t('No runtime logs'),
            description: context.t(
              'Launch Discord Phoenix and open this tab again to see runtime output.',
            ),
          ),
        ],
      );
    }
    return ManagerPageScroll(
      children: [
        const SizedBox(height: 8),
        Padding(
          padding: EdgeInsets.symmetric(horizontal: context.listInsets.margin),
          child: Text(
            context.t(
              '{count} lines · mirrored from phoenix-runtime.log',
              {'count': '${lines.length}'},
            ),
            style: AppTextStyle.caption1
                .of(context)
                .copyWith(color: context.colorScheme.onSurfaceVariant),
          ),
        ),
        const SizedBox(height: 4),
        MonospaceBlock(text: lines.join('\n'), maxHeight: 560),
      ],
    );
  }

  Widget _environment(BuildContext context) {
    if (subtab == 1) {
      return ManagerPageScroll(
        children: [
          const SizedBox(height: 8),
          KeyValueCard(
            entries: [
              (
                context.t('Module version'),
                '${controller.moduleVersion} (${controller.moduleVersionCode})'
              ),
              (context.t('Discord version'), controller.discordVersion),
              (context.t('Discord version code'), '${controller.discordVersionCode}'),
              (
                context.t('Discord installed'),
                context.t(controller.discordInstalled ? 'Yes' : 'No'),
              ),
              (
                context.t('Runtime API'),
                'BetterChudcord API v${controller.runtimeInfo['betterchudcordApi'] ?? 1}'
              ),
              (
                context.t('Compatibility'),
                '${controller.runtimeInfo['equicordApi'] ?? 'Equicord 2 API'}'
              ),
            ],
          ),
        ],
      );
    }
    return ManagerPageScroll(
      children: [
        const SizedBox(height: 8),
        KeyValueCard(
          entries: [
            (context.t('Equicord settings'), controller.settingsPath),
            (context.t('Legacy settings'), controller.legacySettingsPath),
            (context.t('Discord plugin dir'), controller.pluginDir),
            (context.t('Manager external dir'), controller.externalDir),
            (context.t('Runtime log'), 'files/betterchudcord/phoenix-runtime.log'),
          ],
        ),
      ],
    );
  }

  List<String> _lines() => controller.runtimeLog
      .split('\n')
      .map((line) => line.trimRight())
      .where((line) => line.trim().isNotEmpty)
      .toList();
}
