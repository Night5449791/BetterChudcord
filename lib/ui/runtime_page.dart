import 'package:flutter/widgets.dart';
import 'package:prism_ui/icons/icons.dart';
import 'package:prism_ui/prism_ui.dart';

import '../glyphs.dart';
import '../manager_controller.dart';
import '../navigation.dart';
import '../widgets.dart';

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
            const EmptyCard(
              glyph: ManagerGlyphs.runtime,
              title: 'No hook activity yet',
              description: 'Start Discord in Phoenix mode to load the native hooks.',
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
            ('Engine', '${controller.runtimeInfo['engine'] ?? 'Rust + QuickJS'}'),
            ('Plugin engine', 'QuickJS via rquickjs'),
            ('Equicord API', '${controller.runtimeInfo['equicordApi'] ?? 'Equicord 2 compatible'}'),
            ('BetterChudcord API', 'v${controller.runtimeInfo['betterchudcordApi'] ?? 1}'),
            ('DataStore', '${controller.runtimeInfo['dataStore'] ?? 'File-backed'}'),
            ('Bundled plugins', '${controller.plugins.length}'),
            ('External plugins', '${controller.externalPlugins.length}'),
            ('Enabled plugins', '${controller.enabledPluginCount}'),
            ('Plugin sync', controller.remotePluginsSynced ? 'Remote prefs available' : 'Not synced'),
            ('Runtime log', controller.runtimeLogUpdatedAt == 0 ? 'Not received' : 'Mirrored'),
          ],
        ),
        const SizedBox(height: 8),
        ManagerSection(
          items: [
            ActionTile(
              glyph: ManagerGlyphs.refresh,
              title: 'Refresh runtime state',
              subtitle: 'Reload plugin status, logs and remote preferences',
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
        children: const [
          SizedBox(height: 8),
          EmptyCard(
            glyph: ManagerGlyphs.runtime,
            title: 'No runtime logs',
            description: 'Launch Discord Phoenix and open this tab again to see runtime output.',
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
            '${lines.length} lines · mirrored from phoenix-runtime.log',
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
              ('Module version', '${controller.moduleVersion} (${controller.moduleVersionCode})'),
              ('Discord version', controller.discordVersion),
              ('Discord version code', '${controller.discordVersionCode}'),
              ('Discord installed', controller.discordInstalled ? 'Yes' : 'No'),
              ('Runtime API', 'BetterChudcord API v${controller.runtimeInfo['betterchudcordApi'] ?? 1}'),
              ('Compatibility', '${controller.runtimeInfo['equicordApi'] ?? 'Equicord 2 API'}'),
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
            ('Equicord settings', controller.settingsPath),
            ('Legacy settings', controller.legacySettingsPath),
            ('Discord plugin dir', controller.pluginDir),
            ('Manager external dir', controller.externalDir),
            ('Runtime log', 'files/betterchudcord/phoenix-runtime.log'),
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
