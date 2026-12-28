import 'package:flutter/widgets.dart';
import 'package:prism_ui/icons/icons.dart';
import 'package:prism_ui/prism_ui.dart';

import '../l10n.dart';
import 'glyphs.dart';
import '../manager_controller.dart';
import 'navigation.dart';
import 'widgets.dart';

class DiscordPage extends StatelessWidget {
  const DiscordPage({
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
    if (tab == 0 && subtab == 0) return _launchMode(context);
    if (tab == 0) return _gateBypass(context);
    if (tab == 1 && subtab == 0) return _shortcuts(context);
    if (tab == 1) return _package(context);
    return _info(context);
  }

  Widget _launchMode(BuildContext context) {
    return ManagerPageScroll(
      children: [
        const SizedBox(height: 8),
        ClientModeCard(
          title: context.t('ReactJS (legacy)'),
          subtitle: context.t(
            'React Native client with BetterChudcord Hermes bundle, Metro hooks, settings UI and legacy plugins.',
          ),
          glyph: ManagerGlyphs.code,
          selected: controller.clientMode == 'legacy',
          badge: context.t('Legacy'),
          onTap: () => _setMode(context, 'legacy'),
        ),
        ClientModeCard(
          title: context.t('Phoenix (Rust)'),
          subtitle: context.t(
            'Native Rust client with the BetterChudcord Rust runtime, QuickJS plugin engine, Equicord 2 API and native hooks.',
          ),
          glyph: ManagerGlyphs.bolt,
          selected: controller.clientMode == 'phoenix',
          badge: context.t('Recommended'),
          onTap: () => _setMode(context, 'phoenix'),
        ),
        const SizedBox(height: 8),
        Padding(
          padding: EdgeInsets.symmetric(horizontal: context.listInsets.margin),
          child: Text(
            context.t(
              'The selection is written to Discord\'s fat-client preference. Fully close Discord and reopen it to switch clients.',
            ),
            style: AppTextStyle.footnote
                .of(context)
                .copyWith(color: context.colorScheme.onSurfaceVariant),
          ),
        ),
      ],
    );
  }

  Widget _gateBypass(BuildContext context) {
    final log = controller.runtimeLog;
    final gate = log.contains('ClientAccessGate bypass active') ||
        log.contains('patched Phoenix ClientAccessGate');
    return ManagerPageScroll(
      children: [
        const SizedBox(height: 8),
        KeyValueCard(
          entries: [
            (
              context.t('ClientAccessGate'),
              context.t(gate ? 'Bypassed in current runtime' : 'Not observed yet'),
            ),
            (context.t('Hook 1'), context.t('state producer · libapp.so+0x3904894')),
            (context.t('Hook 2'), context.t('selector · libapp.so+0x3916308')),
            (
              context.t('Typing hook'),
              context.t(
                log.contains('silent typing patched')
                    ? 'Patched · libapp.so+0x899C2C'
                    : 'Inactive',
              ),
            ),
          ],
        ),
        const SizedBox(height: 8),
        Padding(
          padding: EdgeInsets.symmetric(horizontal: context.listInsets.margin),
          child: Text(
            context.t(
              'The Rust runtime verifies the original instruction bytes before writing. '
              'A different Discord build is left untouched and logged in Runtime → Logs.',
            ),
            style: AppTextStyle.footnote
                .of(context)
                .copyWith(color: context.colorScheme.onSurfaceVariant),
          ),
        ),
      ],
    );
  }

  Widget _shortcuts(BuildContext context) {
    return ManagerPageScroll(
      children: [
        const SizedBox(height: 8),
        ManagerSection(
          items: [
            ActionTile(
              glyph: ManagerGlyphs.discord,
              title: context.t('Open Discord'),
              subtitle: context.t(
                controller.clientMode == 'phoenix'
                    ? 'Launch Phoenix (Rust client)'
                    : controller.clientMode == 'legacy'
                        ? 'Launch ReactJS (legacy client)'
                        : 'Launch Discord',
              ),
              onPressed: () async {
                final ok = await controller.openDiscord();
                if (context.mounted) {
                  showManagerBanner(
                    context,
                    context.t(ok ? 'Opening Discord' : 'Could not open Discord'),
                    level: ok ? BannerLevel.info : BannerLevel.error,
                  );
                }
              },
            ),
            ActionTile(
              glyph: ManagerGlyphs.settings,
              title: context.t('Discord app info'),
              subtitle: context.t('Version, storage and permissions in Android settings'),
              onPressed: () => controller.openDiscordSettings(),
            ),
            ActionTile(
              glyph: ManagerGlyphs.refresh,
              title: context.t('Refresh state'),
              subtitle: context.t('Reload preferences and runtime status'),
              onPressed: () => controller.load(),
            ),
          ],
        ),
      ],
    );
  }

  Widget _package(BuildContext context) {
    return ManagerPageScroll(
      children: [
        const SizedBox(height: 8),
        KeyValueCard(
          entries: [
            (
              context.t('Installed'),
              context.t(controller.discordInstalled ? 'Yes' : 'No'),
            ),
            (context.t('Version name'), controller.discordVersion),
            (context.t('Version code'), '${controller.discordVersionCode}'),
            (context.t('Package'), 'com.discord'),
            (context.t('Module package'), 'com.betterchudcord.xposed'),
          ],
        ),
      ],
    );
  }

  Widget _info(BuildContext context) {
    return ManagerPageScroll(
      children: [
        const SizedBox(height: 8),
        KeyValueCard(
          entries: [
            (context.t('Runtime'), '${controller.runtimeInfo['engine'] ?? 'Rust + QuickJS'}'),
            (
              context.t('Equicord API'),
              '${controller.runtimeInfo['equicordApi'] ?? 'Equicord 2 API'}'
            ),
            (
              context.t('BetterChudcord API'),
              'v${controller.runtimeInfo['betterchudcordApi'] ?? 1}'
            ),
            (context.t('Plugin engine'), context.t('QuickJS via rquickjs')),
            (context.t('Settings file'), controller.settingsPath),
          ],
        ),
      ],
    );
  }

  Future<void> _setMode(BuildContext context, String mode) async {
    final pushed = await controller.setClientMode(mode);
    if (!context.mounted) return;
    final label = mode == 'phoenix' ? 'Phoenix' : 'ReactJS';
    showManagerBanner(
      context,
      pushed
          ? context.t('Saved: {label}', {'label': label})
          : context.t(
              'Saved locally: {label} (LSPosed service not connected)',
              {'label': label},
            ),
      level: pushed ? BannerLevel.success : BannerLevel.warning,
    );
  }
}
