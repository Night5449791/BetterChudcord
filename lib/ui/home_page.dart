import 'package:flutter/widgets.dart';
import 'package:prism_ui/icons/icons.dart';
import 'package:prism_ui/prism_ui.dart';

import 'glyphs.dart';
import '../manager_controller.dart';
import 'navigation.dart';
import 'widgets.dart';

class HomePage extends StatelessWidget {
  const HomePage({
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
    if (tab == 0 && subtab == 0) return _summary(context);
    if (tab == 0) return _health(context);
    if (tab == 1 && subtab == 0) return _quickClient(context);
    return _quickMaintenance(context);
  }

  Widget _summary(BuildContext context) {
    final scheme = context.colorScheme;
    final plugins = controller.plugins;
    final external = controller.externalPlugins;
    return ManagerPageScroll(
      children: [
        const SizedBox(height: 8),
        SectionCard(
          padding: const EdgeInsets.all(18),
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Container(
                width: 46,
                height: 46,
                decoration: ShapeDecoration(
                  color: scheme.primary,
                  shape: AppShape.all(AppCorner.listGroup),
                ),
                child: Center(
                  child: GlyphIcon(ManagerGlyphs.bolt, size: 26, color: scheme.onPrimary),
                ),
              ),
              const SizedBox(width: 14),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'BetterChudcord',
                      style: AppTextStyle.title2.of(context).copyWith(color: scheme.onSurface),
                    ),
                    const SizedBox(height: 2),
                    Text(
                      'Discord manager · v${controller.moduleVersion} (${controller.moduleVersionCode})',
                      style: AppTextStyle.footnote
                          .of(context)
                          .copyWith(color: scheme.onSurfaceVariant),
                    ),
                    const SizedBox(height: 10),
                    Wrap(
                      spacing: 8,
                      runSpacing: 6,
                      children: [
                        ManagerPill(
                          label: controller.serviceBound ? 'LSPosed connected' : 'LSPosed offline',
                          tone: controller.serviceBound ? 'good' : 'bad',
                        ),
                        ManagerPill(
                          label: controller.clientMode == 'phoenix'
                              ? 'Phoenix'
                              : controller.clientMode == 'legacy'
                                  ? 'ReactJS'
                                  : 'Not forced',
                          tone: controller.clientMode == 'phoenix' ? 'good' : 'neutral',
                        ),
                        ManagerPill(
                          label: controller.discordInstalled
                              ? 'Discord ${controller.discordVersion}'
                              : 'Discord missing',
                          tone: controller.discordInstalled ? 'neutral' : 'bad',
                        ),
                      ],
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
        KeyValueCard(
          entries: [
            ('Runtime', '${controller.runtimeInfo['engine'] ?? 'Rust + QuickJS'}'),
            ('Equicord API', '${controller.runtimeInfo['equicordApi'] ?? 'Equicord 2 compatible'}'),
            ('BetterChudcord API', 'v${controller.runtimeInfo['betterchudcordApi'] ?? 1}'),
            ('Plugins', '${plugins.length} bundled · ${external.length} external'),
            ('Enabled', '${controller.enabledPluginCount} active'),
            ('Plugin sync', controller.remotePluginsSynced ? 'Remote prefs available' : 'Not synced yet'),
          ],
        ),
        const SizedBox(height: 8),
        SectionCard(
          child: Wrap(
            spacing: 10,
            runSpacing: 10,
            children: [
              PillButton(
                glyph: ManagerGlyphs.discord,
                label: 'Open Discord',
                filled: true,
                onPressed: () async {
                  final ok = await controller.openDiscord();
                  if (context.mounted) {
                    showManagerBanner(
                      context,
                      ok ? 'Opening Discord' : 'Could not open Discord',
                      level: ok ? BannerLevel.info : BannerLevel.error,
                    );
                  }
                },
              ),
              PillButton(
                glyph: ManagerGlyphs.settings,
                label: 'Discord app info',
                onPressed: () async {
                  final ok = await controller.openDiscordSettings();
                  if (context.mounted && !ok) {
                    showManagerBanner(context, 'Could not open app info', level: BannerLevel.error);
                  }
                },
              ),
              PillButton(
                glyph: ManagerGlyphs.refresh,
                label: 'Refresh',
                onPressed: () => controller.load(),
              ),
            ],
          ),
        ),
        const SizedBox(height: 8),
        Padding(
          padding: EdgeInsets.symmetric(horizontal: context.listInsets.margin),
          child: Text(
            'Phoenix plugins run inside Discord through the Rust runtime. '
            'The Equicord 2 API and BetterChudcord API are available to every plugin.',
            style: AppTextStyle.footnote
                .of(context)
                .copyWith(color: context.colorScheme.onSurfaceVariant),
          ),
        ),
      ],
    );
  }

  Widget _health(BuildContext context) {
    final log = controller.runtimeLog;
    final gate = log.contains('ClientAccessGate bypass active') ||
        log.contains('patched Phoenix ClientAccessGate');
    final silentTyping = log.contains('silent typing patched');
    final runtimeStarted = log.contains('Phoenix runtime starting');
    final loadedPlugins = RegExp(r'loaded plugin (\w+) \(enabled=(true|false)\)')
        .allMatches(log)
        .map((match) => '${match.group(1)} (${match.group(2)})')
        .toList();
    final tail = log.split('\n').where((line) => line.trim().isNotEmpty).toList();
    final recent = tail.length > 8 ? tail.sublist(tail.length - 8) : tail;

    return ManagerPageScroll(
      children: [
        const SizedBox(height: 8),
        KeyValueCard(
          entries: [
            ('Runtime log', runtimeStarted ? 'Started in this session' : 'No runtime log yet'),
            ('ClientAccessGate', gate ? 'Bypass active' : 'Not observed'),
            ('Silent typing hook', silentTyping ? 'Patched' : 'Inactive'),
            ('Loaded plugins', loadedPlugins.isEmpty ? 'None' : loadedPlugins.join(', ')),
            ('Log updated', controller.runtimeLogUpdatedAt == 0
                ? 'Never'
                : DateTime.fromMillisecondsSinceEpoch(controller.runtimeLogUpdatedAt)
                    .toLocal()
                    .toString()
                    .split('.')
                    .first),
          ],
        ),
        if (recent.isNotEmpty) ...[
          const SizedBox(height: 8),
          const _SectionLabel('Recent runtime log'),
          MonospaceBlock(text: recent.join('\n'), maxHeight: 220),
        ] else
          Padding(
            padding: EdgeInsets.symmetric(horizontal: context.listInsets.margin, vertical: 8),
            child: Text(
              'Launch Discord in Phoenix mode to start the runtime and populate logs.',
              style: AppTextStyle.footnote
                  .of(context)
                  .copyWith(color: context.colorScheme.onSurfaceVariant),
            ),
          ),
      ],
    );
  }

  Widget _quickClient(BuildContext context) {
    return ManagerPageScroll(
      children: [
        const SizedBox(height: 8),
        ClientModeCard(
          title: 'ReactJS (legacy)',
          subtitle: 'The classic React Native Discord client with the injected BetterChudcord Hermes bundle.',
          glyph: ManagerGlyphs.code,
          selected: controller.clientMode == 'legacy',
          onTap: () => _setMode(context, 'legacy'),
        ),
        ClientModeCard(
          title: 'Phoenix (Rust)',
          subtitle: 'Discord\'s native Rust client with the Rust plugin runtime, gate bypass and plugin hooks.',
          glyph: ManagerGlyphs.bolt,
          selected: controller.clientMode == 'phoenix',
          onTap: () => _setMode(context, 'phoenix'),
        ),
        const SizedBox(height: 8),
        Padding(
          padding: EdgeInsets.symmetric(horizontal: context.listInsets.margin),
          child: Text(
            'Discord applies the selected client on its next launch. Close Discord completely before reopening it.',
            style: AppTextStyle.footnote
                .of(context)
                .copyWith(color: context.colorScheme.onSurfaceVariant),
          ),
        ),
      ],
    );
  }

  Widget _quickMaintenance(BuildContext context) {
    return ManagerPageScroll(
      children: [
        const SizedBox(height: 8),
        ManagerSection(
          items: [
            ActionTile(
              glyph: ManagerGlyphs.discord,
              title: 'Open Discord',
              subtitle: 'Launch the selected client',
              onPressed: () => controller.openDiscord(),
            ),
            ActionTile(
              glyph: ManagerGlyphs.settings,
              title: 'Discord app info',
              subtitle: 'Open Android application settings',
              onPressed: () => controller.openDiscordSettings(),
            ),
            ActionTile(
              glyph: ManagerGlyphs.refresh,
              title: 'Refresh manager state',
              subtitle: 'Reload remote preferences, plugins and runtime logs',
              onPressed: () => controller.load(),
            ),
          ],
        ),
        const SizedBox(height: 8),
        ActionTile(
          glyph: ManagerGlyphs.plugins,
          title: 'Manage Phoenix plugins',
          subtitle: 'Open the bundled plugin manager',
          onPressed: () => onNavigate(category: 2, tab: 0, subtab: 0),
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
      pushed ? 'Saved: $label' : 'Saved locally: $label (LSPosed service not connected)',
      level: pushed ? BannerLevel.success : BannerLevel.warning,
    );
  }
}

class _SectionLabel extends StatelessWidget {
  const _SectionLabel(this.text);

  final String text;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: EdgeInsets.fromLTRB(
        context.listInsets.margin + context.listInsets.leading,
        10,
        context.listInsets.margin,
        6,
      ),
      child: Text(
        text.toUpperCase(),
        style: AppTextStyle.caption1
            .of(context, emphasized: true)
            .copyWith(color: context.colorScheme.onSurfaceVariant, letterSpacing: 0.7),
      ),
    );
  }
}
