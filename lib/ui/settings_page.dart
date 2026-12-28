import 'package:flutter/widgets.dart';
import 'package:prism_ui/icons/icons.dart';
import 'package:prism_ui/prism_ui.dart';

import '../l10n.dart';
import 'glyphs.dart';
import '../manager_controller.dart';
import 'navigation.dart';
import 'widgets.dart';

class SettingsPage extends StatelessWidget {
  const SettingsPage({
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
    if (tab == 0) return _core(context);
    if (tab == 1) return _phoenix(context);
    return _legacy(context);
  }

  Widget _core(BuildContext context) {
    final legacy = controller.legacySettings;
    if (subtab == 0) {
      return ManagerPageScroll(
        children: [
          const SizedBox(height: 8),
          SectionCard(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  context.t('Manager language'),
                  style: AppTextStyle.headline.of(context),
                ),
                const SizedBox(height: 4),
                Text(
                  context.t('Applies only to this manager app. Discord is not affected.'),
                  style: AppTextStyle.footnote
                      .of(context)
                      .copyWith(color: context.colorScheme.onSurfaceVariant),
                ),
                const SizedBox(height: 12),
                SegmentedControl<String>(
                  segments: const [('zh', '简体中文'), ('en', 'English')],
                  value: controller.language,
                  onChanged: (value) => _setLanguage(context, value),
                ),
              ],
            ),
          ),
          const SizedBox(height: 8),
          ManagerSection(
            title: context.t('General'),
            caption: context.t('Applied to the legacy ReactJS client (settings.json)'),
            items: [
              ToggleRow(
                title: context.t('No Track'),
                subtitle: context.t('Block Sentry and analytics hooks in the ReactJS client'),
                glyph: ManagerGlyphs.runtime,
                value: legacy['noTrack'] == true,
                onChanged: (value) => _setLegacy(context, ['noTrack'], value),
              ),
              ToggleRow(
                title: context.t('Developer Settings'),
                subtitle: context.t('Expose Discord developer experiment settings'),
                glyph: ManagerGlyphs.code,
                value: legacy['developerSettings'] == true,
                onChanged: (value) => _setLegacy(context, ['developerSettings'], value),
              ),
              ToggleRow(
                title: context.t('Silent Typing (ReactJS)'),
                subtitle: context.t('Suppress typing indicators in the legacy client'),
                glyph: ManagerGlyphs.plugins,
                value: legacy['silentTyping'] == true,
                onChanged: (value) => _setLegacy(context, ['silentTyping'], value),
              ),
            ],
          ),
        ],
      );
    }
    if (subtab == 1) {
      return ManagerPageScroll(
        children: [
          const SizedBox(height: 8),
          ManagerSection(
            title: context.t('Appearance'),
            caption: context.t('Legacy ReactJS client theme options'),
            items: [
              ToggleRow(
                title: context.t('AMOLED Theme'),
                subtitle: context.t(
                  'Best-effort pure-black dark theme for the ReactJS client',
                ),
                glyph: ManagerGlyphs.settings,
                value: legacy['amoled'] == true,
                onChanged: (value) => _setLegacy(context, ['amoled'], value),
              ),
            ],
          ),
        ],
      );
    }
    return ManagerPageScroll(
      children: [
        const SizedBox(height: 8),
        _AnimationSpeedTile(
          value: (legacy['animationSpeed'] as num?)?.toDouble() ?? 1.0,
          onSave: (value) => _setLegacy(context, ['animationSpeed'], value),
        ),
        const SizedBox(height: 8),
        Padding(
          padding: EdgeInsets.symmetric(horizontal: context.listInsets.margin),
          child: Text(
            context.t(
              'Animation speed scales native ValueAnimator and Animation durations in the Discord process.',
            ),
            style: AppTextStyle.footnote
                .of(context)
                .copyWith(color: context.colorScheme.onSurfaceVariant),
          ),
        ),
      ],
    );
  }

  Widget _phoenix(BuildContext context) {
    if (subtab == 0) {
      return ManagerPageScroll(
        children: [
          const SizedBox(height: 8),
          KeyValueCard(
            entries: [
              (context.t('Engine'), '${controller.runtimeInfo['engine'] ?? 'Rust + QuickJS'}'),
              (
                context.t('Equicord API'),
                '${controller.runtimeInfo['equicordApi'] ?? 'Equicord 2 compatible'}'
              ),
              (
                context.t('BetterChudcord API'),
                'v${controller.runtimeInfo['betterchudcordApi'] ?? 1}'
              ),
              (context.t('DataStore'), '${controller.runtimeInfo['dataStore'] ?? 'File-backed'}'),
              (
                context.t('Runtime log'),
                context.t(
                  controller.runtimeLogUpdatedAt == 0 ? 'Not received' : 'Mirrored',
                ),
              ),
              (context.t('Settings file'), controller.settingsPath),
            ],
          ),
          const SizedBox(height: 8),
          ManagerSection(
            title: context.t('Phoenix runtime'),
            items: const [],
          ),
          Padding(
            padding: EdgeInsets.symmetric(horizontal: context.listInsets.margin),
            child: Text(
              context.t(
                'Phoenix plugins are configured in the Plugins category. Per-plugin values are stored '
                'in equicord-settings.json and hot-reloaded by the Rust runtime.',
              ),
              style: AppTextStyle.footnote
                  .of(context)
                  .copyWith(color: context.colorScheme.onSurfaceVariant),
            ),
          ),
        ],
      );
    }
    return ManagerPageScroll(
      children: [
        const SizedBox(height: 8),
        KeyValueCard(
          entries: [
            (context.t('Plugin dir'), controller.pluginDir),
            (context.t('External dir'), controller.externalDir),
            (context.t('Settings file'), controller.settingsPath),
            (context.t('Legacy settings'), controller.legacySettingsPath),
          ],
        ),
        if (controller.plugins.isNotEmpty) ...[
          const SizedBox(height: 8),
          ManagerSection(
            title: context.t('Plugin settings data'),
            caption: context.t('Reset manager overrides for a bundled plugin'),
            items: [
              for (final plugin in controller.plugins)
                ActionTile(
                  glyph: ManagerGlyphs.refresh,
                  title: context.t('Reset {name}', {'name': '${plugin['name']}'}),
                  subtitle: context.t('Restore default plugin setting values'),
                  onPressed: () async {
                    final pushed = await controller.resetPluginSettings('${plugin['name']}');
                    if (!context.mounted) return;
                    showManagerBanner(
                      context,
                      pushed
                          ? context.t('Reset {name}', {'name': '${plugin['name']}'})
                          : context.t('Reset locally (LSPosed offline)'),
                      level: pushed ? BannerLevel.success : BannerLevel.warning,
                    );
                  },
                ),
            ],
          ),
        ],
      ],
    );
  }

  Widget _legacy(BuildContext context) {
    final legacy = controller.legacySettings;
    if (subtab == 0) {
      final plugins = Map<String, dynamic>.from((legacy['plugins'] as Map?) ?? const {});
      const entries = [
        ('fakeNitro', 'FakeNitro', 'Bypass Nitro capability checks and transform emoji/sticker links'),
        ('dontRoundMyTimestamps', "Don't Round My Timestamps", 'Round relative timestamps down'),
        ('unindent', 'Unindent', 'Trim leading indentation from outgoing code blocks'),
        ('noTypingIndicator', 'Hide Typing Indicator', 'Hide the typing indicator in the ReactJS client'),
        ('platformSpoof', 'Platform Spoof (iOS)', 'Report the client platform as iOS'),
        ('noPendingCount', 'Hide Friend Request Badge', 'Hide the pending friend request count'),
      ];
      return ManagerPageScroll(
        children: [
          const SizedBox(height: 8),
          ManagerSection(
            title: context.t('Legacy ReactJS plugins'),
            caption: context.t('Stored in settings.json · applies on next ReactJS launch'),
            items: [
              for (final entry in entries)
                ToggleRow(
                  title: context.t(entry.$2),
                  subtitle: context.t(entry.$3),
                  glyph: ManagerGlyphs.plugins,
                  value: plugins[entry.$1] == true,
                  onChanged: (value) => _setLegacy(context, ['plugins', entry.$1], value),
                ),
            ],
          ),
        ],
      );
    }
    final fakeNitro = Map<String, dynamic>.from(
      (((legacy['pluginSettings'] as Map?) ?? const {})['fakeNitro'] as Map?) ?? const {},
    );
    const fakeEntries = [
      ('enableEmojiBypass', 'Enable Emoji Bypass', 'Allow using emojis everywhere'),
      ('transformEmojis', 'Transform Emojis', 'Convert unusable custom emoji to links'),
      ('enableStickerBypass', 'Enable Sticker Bypass', 'Allow using stickers everywhere'),
      ('transformStickers', 'Transform Stickers', 'Convert unusable stickers to links'),
      ('enableStreamQualityBypass', 'Stream Quality Bypass', 'Unlock high stream quality'),
      ('enableClipsBypass', 'Clips Bypass', 'Unlock Clips features'),
      ('useEmojiHyperLinks', 'Emoji Hyperlinks', 'Use markdown hyperlinks for emojis'),
      ('useStickerHyperLinks', 'Sticker Hyperlinks', 'Use markdown hyperlinks for stickers'),
      ('transformCompoundSentence', 'Transform Compound Sentences', 'Transform emoji in longer sentences'),
      ('disableEmbedPermissionCheck', 'Disable Embed Permission Check', 'Skip embed permission checks'),
    ];
    return ManagerPageScroll(
      children: [
        const SizedBox(height: 8),
        ManagerSection(
          title: context.t('FakeNitro settings'),
          caption: context.t('Legacy ReactJS plugin settings'),
          items: [
            for (final entry in fakeEntries)
              ToggleRow(
                title: context.t(entry.$2),
                subtitle: context.t(entry.$3),
                glyph: ManagerGlyphs.plugins,
                value: fakeNitro[entry.$1] == true,
                onChanged: (value) =>
                    _setLegacy(context, ['pluginSettings', 'fakeNitro', entry.$1], value),
              ),
          ],
        ),
      ],
    );
  }

  Future<void> _setLanguage(BuildContext context, String language) async {
    if (language == controller.language) return;
    final ok = await controller.setLanguage(language);
    if (!context.mounted) return;
    final zh = language == 'zh';
    showManagerBanner(
      context,
      ok
          ? (zh ? '已保存管理器语言' : 'Manager language saved')
          : (zh ? '保存管理器语言失败' : 'Could not save manager language'),
      level: ok ? BannerLevel.success : BannerLevel.error,
    );
  }

  Future<void> _setLegacy(BuildContext context, List<String> path, Object? value) async {
    final settings = controller.legacySettings;
    Map<String, dynamic> node = settings;
    for (var i = 0; i < path.length - 1; i++) {
      final child = node[path[i]];
      final next = child is Map ? Map<String, dynamic>.from(child) : <String, dynamic>{};
      node[path[i]] = next;
      node = next;
    }
    node[path.last] = value;
    final pushed = await controller.saveLegacySettings(settings);
    if (!context.mounted) return;
    showManagerBanner(
      context,
      pushed
          ? context.t('Saved legacy setting')
          : context.t('Saved locally (LSPosed offline)'),
      level: pushed ? BannerLevel.success : BannerLevel.warning,
    );
  }
}

class _AnimationSpeedTile extends StatefulWidget {
  const _AnimationSpeedTile({required this.value, required this.onSave});

  final double value;
  final ValueChanged<double> onSave;

  @override
  State<_AnimationSpeedTile> createState() => _AnimationSpeedTileState();
}

class _AnimationSpeedTileState extends State<_AnimationSpeedTile> {
  late double _value = widget.value.clamp(0.1, 5.0).toDouble();

  @override
  void didUpdateWidget(covariant _AnimationSpeedTile oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (oldWidget.value != widget.value && widget.value != _value) {
      _value = widget.value.clamp(0.1, 5.0).toDouble();
    }
  }

  @override
  Widget build(BuildContext context) {
    return SectionCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Expanded(
                child: Text(
                  context.t('Animation Speed'),
                  style: AppTextStyle.subheadline.of(context, emphasized: true),
                ),
              ),
              Text(
                '${_value.toStringAsFixed(1)}×',
                style: AppTextStyle.footnote.of(context),
              ),
            ],
          ),
          const SizedBox(height: 4),
          Text(
            context.t('Scale native Android animation durations from 0.1× to 5.0×.'),
            style: AppTextStyle.footnote
                .of(context)
                .copyWith(color: context.colorScheme.onSurfaceVariant),
          ),
          const SizedBox(height: 8),
          Slider(
            value: _value,
            min: 0.1,
            max: 5.0,
            divisions: 49,
            onChanged: (value) => setState(() => _value = value),
            onChangeEnd: widget.onSave,
          ),
        ],
      ),
    );
  }
}
