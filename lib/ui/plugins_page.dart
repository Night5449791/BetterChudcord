import 'dart:convert';
import 'dart:io';

import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';
import 'package:prism_ui/icons/icons.dart';
import 'package:prism_ui/prism_ui.dart';

import '../l10n.dart';
import 'glyphs.dart';
import '../manager_controller.dart';
import 'navigation.dart';
import 'widgets.dart';

class PluginsPage extends StatefulWidget {
  const PluginsPage({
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
  State<PluginsPage> createState() => _PluginsPageState();
}

class _PluginsPageState extends State<PluginsPage> {
  final TextEditingController _searchController = TextEditingController();
  final TextEditingController _urlController = TextEditingController();
  String? _selectedPlugin;
  int _detailTab = 0;
  bool _downloading = false;

  @override
  void dispose() {
    _searchController.dispose();
    _urlController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    if (widget.tab == 0) return _bundled(context);
    if (widget.tab == 1) return _external(context);
    return _install(context);
  }

  Widget _bundled(BuildContext context) {
    final selected = _selectedPlugin;
    if (selected != null) {
      for (final plugin in widget.controller.plugins) {
        if (plugin['name'] == selected) return _pluginDetail(context, plugin);
      }
    }

    final query = _searchController.text.trim().toLowerCase();
    final tagFilter = switch (widget.subtab) {
      1 => 'chat',
      2 => 'privacy',
      _ => null,
    };
    final filtered = widget.controller.plugins.where((plugin) {
      final name = '${plugin['name'] ?? ''}'.toLowerCase();
      final description = '${plugin['description'] ?? ''}'.toLowerCase();
      final tags = (plugin['tags'] as List? ?? const [])
          .map((tag) => '$tag'.toLowerCase())
          .toList();
      if (tagFilter != null && !tags.contains(tagFilter)) return false;
      if (query.isNotEmpty &&
          !name.contains(query) &&
          !description.contains(query) &&
          !tags.any((tag) => tag.contains(query))) {
        return false;
      }
      return true;
    }).toList();

    return ManagerPageScroll(
      children: [
        const SizedBox(height: 8),
        Padding(
          padding: EdgeInsets.symmetric(horizontal: context.listInsets.margin),
          child: SearchField(
            controller: _searchController,
            hintText: context.t('Search bundled plugins'),
            onChanged: (_) => setState(() {}),
          ),
        ),
        const SizedBox(height: 6),
        if (filtered.isEmpty)
          EmptyCard(
            glyph: ManagerGlyphs.plugins,
            title: context.t('No plugins match'),
            description: context.t('Try another search or tag filter.'),
          )
        else
          ManagerSection(
            items: [
              for (final plugin in filtered)
                DecorationListItem(
                  leading: GlyphIcon(ManagerGlyphs.plugins, size: 22),
                  title: Text('${plugin['name'] ?? context.t('Plugin')}'),
                  subtitle: Text(
                    '${plugin['description'] ?? ''}\n'
                    '${(plugin['tags'] as List? ?? const []).join(' · ')}',
                  ),
                  trailing: Switch(
                    value: plugin['enabled'] == true,
                    semanticLabel: '${plugin['name']}',
                    onChanged: (value) => _togglePlugin(context, plugin, value),
                  ),
                  onPressed: () => setState(() {
                    _selectedPlugin = '${plugin['name']}';
                    _detailTab = 0;
                  }),
                ),
            ],
          ),
        const SizedBox(height: 8),
        Padding(
          padding: EdgeInsets.symmetric(horizontal: context.listInsets.margin),
          child: Text(
            context.t(
              'Tap a plugin to inspect its metadata and settings. Toggling a plugin writes to '
              'equicord-settings.json; the Rust runtime reloads it automatically.',
            ),
            style: AppTextStyle.footnote
                .of(context)
                .copyWith(color: context.colorScheme.onSurfaceVariant),
          ),
        ),
      ],
    );
  }

  Widget _pluginDetail(BuildContext context, Map<String, dynamic> plugin) {
    final name = '${plugin['name']}';
    final settings = (plugin['settings'] as List? ?? const [])
        .map((item) => Map<String, dynamic>.from(item as Map))
        .toList();
    final values = Map<String, dynamic>.from((plugin['values'] as Map?) ?? const {});
    final tags = (plugin['tags'] as List? ?? const []).map((tag) => '$tag').toList();
    final authors = (plugin['authors'] as List? ?? const [])
        .map((author) => author is Map ? '${author['name'] ?? ''}' : '$author')
        .where((author) => author.isNotEmpty)
        .toList();
    final detailTab = switch (_detailTab) {
      1 => 'settings',
      2 => 'raw',
      _ => 'overview',
    };

    return ManagerPageScroll(
      children: [
        const SizedBox(height: 4),
        Padding(
          padding: EdgeInsets.symmetric(horizontal: context.listInsets.margin),
          child: Row(
            children: [
              IconButton(
                tooltip: context.t('Back to plugins'),
                onPressed: () => setState(() => _selectedPlugin = null),
                icon: GlyphIcon(Glyphs.arrowBack, size: 22),
              ),
              const SizedBox(width: 4),
              Expanded(
                child: Text(
                  name,
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: AppTextStyle.title3.of(context),
                ),
              ),
              Switch(
                value: plugin['enabled'] == true,
                semanticLabel: name,
                onChanged: (value) => _togglePlugin(context, plugin, value),
              ),
            ],
          ),
        ),
        Padding(
          padding: EdgeInsets.symmetric(horizontal: context.listInsets.margin),
          child: SegmentedControl<String>(
            segments: [
              ('overview', context.t('Overview')),
              ('settings', context.t('Settings')),
              ('raw', context.t('Raw')),
            ],
            value: detailTab,
            onChanged: (value) => setState(() {
              _detailTab = switch (value) {
                'settings' => 1,
                'raw' => 2,
                _ => 0,
              };
            }),
          ),
        ),
        const SizedBox(height: 10),
        if (_detailTab == 0) ...[
          SectionCard(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  '${plugin['description'] ?? ''}',
                  style: AppTextStyle.body.of(context),
                ),
                if (tags.isNotEmpty) ...[
                  const SizedBox(height: 12),
                  Wrap(
                    spacing: 8,
                    runSpacing: 8,
                    children: [
                      for (final tag in tags) Chip(label: tag, selected: false),
                    ],
                  ),
                ],
                if (authors.isNotEmpty) ...[
                  const SizedBox(height: 12),
                  Text(
                    context.t('Authors: {authors}', {'authors': authors.join(', ')}),
                    style: AppTextStyle.footnote
                        .of(context)
                        .copyWith(color: context.colorScheme.onSurfaceVariant),
                  ),
                ],
                const SizedBox(height: 6),
                Text(
                  context.t('Bundle: {file}', {'file': '${plugin['file'] ?? '$name.js'}'}),
                  style: AppTextStyle.footnote
                      .of(context)
                      .copyWith(color: context.colorScheme.onSurfaceVariant),
                ),
              ],
            ),
          ),
          const SizedBox(height: 8),
          ManagerSection(
            items: [
              ToggleRow(
                title: context.t('Enabled'),
                subtitle: context.t('Load this plugin in the Phoenix runtime'),
                value: plugin['enabled'] == true,
                onChanged: (value) => _togglePlugin(context, plugin, value),
              ),
            ],
          ),
        ] else if (_detailTab == 1) ...[
          if (settings.isEmpty)
            EmptyCard(
              glyph: ManagerGlyphs.settings,
              title: context.t('No plugin settings'),
              description: context.t('This plugin does not define any configurable settings.'),
            )
          else
            for (final setting in settings)
              _PluginSettingField(
                key: ValueKey('$name-${setting['key']}'),
                controller: widget.controller,
                pluginName: name,
                setting: setting,
                value: values[setting['key']] ?? setting['default'],
              ),
        ] else ...[
          MonospaceBlock(
            text: const JsonEncoder.withIndent('  ').convert(values),
            maxHeight: 360,
          ),
          const SizedBox(height: 8),
          SectionCard(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  context.t(
                    'Stored in equicord-settings.json under plugins.{name}.',
                    {'name': name},
                  ),
                  style: AppTextStyle.footnote
                      .of(context)
                      .copyWith(color: context.colorScheme.onSurfaceVariant),
                ),
                const SizedBox(height: 12),
                PillButton(
                  glyph: ManagerGlyphs.refresh,
                  label: context.t('Reset plugin settings'),
                  onPressed: () async {
                    final pushed = await widget.controller.resetPluginSettings(name);
                    if (!context.mounted) return;
                    showManagerBanner(
                      context,
                      pushed
                          ? context.t('Reset {name} settings', {'name': name})
                          : context.t('Reset locally (LSPosed offline)'),
                      level: pushed ? BannerLevel.success : BannerLevel.warning,
                    );
                  },
                ),
              ],
            ),
          ),
        ],
      ],
    );
  }

  Widget _external(BuildContext context) {
    if (widget.subtab == 1) {
      return ManagerPageScroll(
        children: [
          const SizedBox(height: 8),
          KeyValueCard(
            entries: [
              (context.t('Manager folder'), widget.controller.externalDir),
              (context.t('Discord plugin dir'), widget.controller.pluginDir),
              (context.t('Sync channel'), context.t('LSPosed remote files (plugin-*.js)')),
              (context.t('Reload'), context.t('Automatic on file change')),
            ],
          ),
          const SizedBox(height: 8),
          Padding(
            padding: EdgeInsets.symmetric(horizontal: context.listInsets.margin),
            child: Text(
              context.t(
                'Imported plugins are stored in the manager app, copied to LSPosed remote files, '
                'then extracted into Discord\'s plugin folder by the module on the next sync.',
              ),
              style: AppTextStyle.footnote
                  .of(context)
                  .copyWith(color: context.colorScheme.onSurfaceVariant),
            ),
          ),
        ],
      );
    }

    final external = widget.controller.externalPlugins;
    return ManagerPageScroll(
      children: [
        const SizedBox(height: 8),
        if (external.isEmpty)
          EmptyCard(
            glyph: ManagerGlyphs.file,
            title: context.t('No external plugins'),
            description: context.t(
              'Import an Equicord 2-compatible .js bundle from a URL or a local file.',
            ),
            action: PillButton(
              glyph: ManagerGlyphs.plus,
              label: context.t('Import a plugin'),
              onPressed: () => widget.onNavigate(category: 2, tab: 2, subtab: 0),
            ),
          )
        else
          ManagerSection(
            items: [
              for (final plugin in external)
                DecorationListItem(
                  leading: GlyphIcon(ManagerGlyphs.file, size: 22),
                  title: Text('${plugin['name'] ?? plugin['file']}'),
                  subtitle: Text(
                    '${plugin['file']} · ${_formatBytes((plugin['size'] as num?)?.toInt() ?? 0)}'
                    '${'${plugin['description'] ?? ''}'.isEmpty ? '' : '\n${plugin['description']}'}',
                  ),
                  trailing: Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Switch(
                        value: plugin['enabled'] == true,
                        semanticLabel: '${plugin['name']}',
                        onChanged: (value) => _togglePlugin(context, plugin, value),
                      ),
                      IconButton(
                        tooltip: context.t('Delete plugin'),
                        onPressed: () => _deleteExternal(context, plugin),
                        icon: GlyphIcon(ManagerGlyphs.trash, size: 20),
                      ),
                    ],
                  ),
                ),
            ],
          ),
        const SizedBox(height: 8),
        Padding(
          padding: EdgeInsets.symmetric(horizontal: context.listInsets.margin),
          child: Text(
            context.t(
              'External plugins use the same Equicord 2 / BetterChudcord APIs as bundled plugins.',
            ),
            style: AppTextStyle.footnote
                .of(context)
                .copyWith(color: context.colorScheme.onSurfaceVariant),
          ),
        ),
      ],
    );
  }

  Widget _install(BuildContext context) {
    if (widget.subtab == 1) {
      return ManagerPageScroll(
        children: [
          const SizedBox(height: 8),
          SectionCard(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  context.t('Pick a local plugin bundle'),
                  style: AppTextStyle.headline.of(context),
                ),
                const SizedBox(height: 6),
                Text(
                  context.t(
                    'Choose a .js bundle with a // @name manifest header. It is copied into the '
                    'manager and synced to Discord through LSPosed remote files.',
                  ),
                  style: AppTextStyle.footnote
                      .of(context)
                      .copyWith(color: context.colorScheme.onSurfaceVariant),
                ),
                const SizedBox(height: 14),
                PillButton(
                  glyph: ManagerGlyphs.file,
                  label: context.t('Pick .js file'),
                  filled: true,
                  onPressed: () async {
                    final name = await widget.controller.pickExternalPlugin();
                    if (!context.mounted) return;
                    showManagerBanner(
                      context,
                      name == null
                          ? context.t('No plugin imported')
                          : context.t('Imported {name}', {'name': name}),
                      level: name == null ? BannerLevel.info : BannerLevel.success,
                    );
                  },
                ),
              ],
            ),
          ),
        ],
      );
    }

    return ManagerPageScroll(
      children: [
        const SizedBox(height: 8),
        SectionCard(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                context.t('Install from URL'),
                style: AppTextStyle.headline.of(context),
              ),
              const SizedBox(height: 6),
              Text(
                context.t(
                  'Download an Equicord 2-compatible .js bundle over HTTPS and install it as an '
                  'external plugin.',
                ),
                style: AppTextStyle.footnote
                    .of(context)
                    .copyWith(color: context.colorScheme.onSurfaceVariant),
              ),
              const SizedBox(height: 12),
              TextField(
                controller: _urlController,
                keyboardType: TextInputType.url,
                textInputAction: TextInputAction.go,
                onSubmitted: (_) => _downloadPlugin(context),
                style: AppTextStyle.body.of(context),
              ),
              const SizedBox(height: 12),
              PillButton(
                glyph: ManagerGlyphs.download,
                label: context.t(_downloading ? 'Downloading…' : 'Download & import'),
                filled: true,
                onPressed: _downloading ? null : () => _downloadPlugin(context),
              ),
            ],
          ),
        ),
      ],
    );
  }

  Future<void> _downloadPlugin(BuildContext context) async {
    final url = _urlController.text.trim();
    final uri = Uri.tryParse(url);
    if (uri == null || (uri.scheme != 'http' && uri.scheme != 'https')) {
      showManagerBanner(
        context,
        context.t('Enter a valid http(s) plugin URL'),
        level: BannerLevel.error,
      );
      return;
    }
    setState(() => _downloading = true);
    try {
      final client = HttpClient();
      final request = await client.getUrl(uri);
      final response = await request.close();
      if (response.statusCode != 200) {
        client.close(force: true);
        throw 'HTTP ${response.statusCode}';
      }
      final bytes = <int>[];
      await for (final chunk in response) {
        bytes.addAll(chunk);
      }
      client.close();
      var name = uri.pathSegments.isNotEmpty ? uri.pathSegments.last : 'plugin.js';
      if (name.isEmpty) name = 'plugin.js';
      if (!name.endsWith('.js')) name = '$name.js';
      final ok = await widget.controller.importExternalPlugin(name, bytes);
      if (!mounted) return;
      setState(() {
        _downloading = false;
        if (ok) _urlController.clear();
      });
      if (!context.mounted) return;
      showManagerBanner(
        context,
        ok ? context.t('Imported {name}', {'name': name}) : context.t('Import failed'),
        level: ok ? BannerLevel.success : BannerLevel.error,
      );
    } catch (error) {
      if (!mounted) return;
      setState(() => _downloading = false);
      if (!context.mounted) return;
      showManagerBanner(
        context,
        context.t('Download failed: {error}', {'error': '$error'}),
        level: BannerLevel.error,
      );
    }
  }

  Future<void> _togglePlugin(
    BuildContext context,
    Map<String, dynamic> plugin,
    bool value,
  ) async {
    final name = '${plugin['name']}';
    final pushed = await widget.controller.setPluginEnabled(name, value);
    if (!context.mounted) return;
    showManagerBanner(
      context,
      pushed
          ? context.t(value ? 'Enabled {name}' : 'Disabled {name}', {'name': name})
          : context.t('Saved locally: {state} {name}', {
              'state': context.t(value ? 'enabled' : 'disabled'),
              'name': name,
            }),
      level: pushed ? BannerLevel.success : BannerLevel.warning,
    );
  }

  Future<void> _deleteExternal(BuildContext context, Map<String, dynamic> plugin) async {
    final file = '${plugin['file']}';
    final ok = await widget.controller.deleteExternalPlugin(file);
    if (!context.mounted) return;
    showManagerBanner(
      context,
      ok
          ? context.t('Deleted {file}', {'file': file})
          : context.t('Could not delete {file}', {'file': file}),
      level: ok ? BannerLevel.success : BannerLevel.error,
    );
  }

  static String _formatBytes(int bytes) {
    if (bytes < 1024) return '$bytes B';
    if (bytes < 1024 * 1024) return '${(bytes / 1024).toStringAsFixed(1)} KB';
    return '${(bytes / (1024 * 1024)).toStringAsFixed(1)} MB';
  }
}

class _PluginSettingField extends StatefulWidget {
  const _PluginSettingField({
    super.key,
    required this.controller,
    required this.pluginName,
    required this.setting,
    required this.value,
  });

  final ManagerController controller;
  final String pluginName;
  final Map<String, dynamic> setting;
  final Object? value;

  @override
  State<_PluginSettingField> createState() => _PluginSettingFieldState();
}

class _PluginSettingFieldState extends State<_PluginSettingField> {
  late double _sliderValue;

  @override
  void initState() {
    super.initState();
    _sliderValue = (widget.value as num?)?.toDouble() ??
        (widget.setting['min'] as num?)?.toDouble() ??
        0;
  }

  @override
  void didUpdateWidget(covariant _PluginSettingField oldWidget) {
    super.didUpdateWidget(oldWidget);
    final next = (widget.value as num?)?.toDouble();
    if (next != null && next != _sliderValue) _sliderValue = next;
  }

  Future<void> _save(Object? next) async {
    final key = '${widget.setting['key']}';
    final pushed = await widget.controller.setPluginSetting(widget.pluginName, key, next);
    if (!mounted) return;
    showManagerBanner(
      context,
      pushed
          ? context.t('Saved {key}', {'key': key})
          : context.t('Saved locally (LSPosed offline)'),
      level: pushed ? BannerLevel.success : BannerLevel.warning,
    );
  }

  @override
  Widget build(BuildContext context) {
    final setting = widget.setting;
    final key = '${setting['key']}';
    final label = '${setting['label'] ?? key}';
    final description = '${setting['description'] ?? ''}';
    final type = '${setting['type'] ?? 'string'}';

    if (type == 'boolean') {
      return Padding(
        padding: EdgeInsets.symmetric(
          horizontal: context.listInsets.margin,
          vertical: 4,
        ),
        child: generateGroup([
          ToggleRow(
            title: label,
            subtitle: description,
            value: widget.value == true,
            onChanged: _save,
          ),
        ]),
      );
    }

    if (type == 'select') {
      final options = (setting['options'] as List? ?? const [])
          .map((item) => Map<String, dynamic>.from(item as Map))
          .toList();
      return Padding(
        padding: EdgeInsets.fromLTRB(
          context.listInsets.margin,
          6,
          context.listInsets.margin,
          6,
        ),
        child: SectionCard(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(label, style: AppTextStyle.subheadline.of(context, emphasized: true)),
              if (description.isNotEmpty) ...[
                const SizedBox(height: 3),
                Text(
                  description,
                  style: AppTextStyle.footnote
                      .of(context)
                      .copyWith(color: context.colorScheme.onSurfaceVariant),
                ),
              ],
              const SizedBox(height: 10),
              Wrap(
                spacing: 8,
                runSpacing: 8,
                children: [
                  for (final option in options)
                    Chip(
                      label: '${option['label'] ?? option['value']}',
                      selected: option['value'] == widget.value,
                      onPressed: () => _save(option['value']),
                    ),
                ],
              ),
            ],
          ),
        ),
      );
    }

    if (type == 'slider') {
      final min = (setting['min'] as num?)?.toDouble() ?? 0;
      final max = (setting['max'] as num?)?.toDouble() ?? 1;
      final markers = setting['markers'] as List?;
      final divisions = markers != null && markers.length > 1 ? markers.length - 1 : 20;
      return Padding(
        padding: EdgeInsets.fromLTRB(
          context.listInsets.margin,
          6,
          context.listInsets.margin,
          6,
        ),
        child: SectionCard(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  Expanded(
                    child: Text(
                      label,
                      style: AppTextStyle.subheadline.of(context, emphasized: true),
                    ),
                  ),
                  Text(
                    _sliderValue.toStringAsFixed(2),
                    style: AppTextStyle.footnote.of(context),
                  ),
                ],
              ),
              if (description.isNotEmpty) ...[
                const SizedBox(height: 3),
                Text(
                  description,
                  style: AppTextStyle.footnote
                      .of(context)
                      .copyWith(color: context.colorScheme.onSurfaceVariant),
                ),
              ],
              const SizedBox(height: 6),
              Slider(
                value: _sliderValue.clamp(min, max).toDouble(),
                min: min,
                max: max,
                divisions: divisions,
                onChanged: (value) => setState(() => _sliderValue = value),
                onChangeEnd: (value) => _save(value),
              ),
            ],
          ),
        ),
      );
    }

    if (type == 'number') {
      return _TextSettingField(
        label: label,
        description: description,
        initialValue: '${widget.value ?? setting['default'] ?? 0}',
        keyboardType: const TextInputType.numberWithOptions(decimal: true, signed: true),
        onSave: (text) {
          final value = num.tryParse(text.trim());
          if (value != null) _save(value);
        },
      );
    }

    return _TextSettingField(
      label: label,
      description: description,
      initialValue: '${widget.value ?? setting['default'] ?? ''}',
      multiline: setting['multiline'] == true,
      onSave: (text) => _save(text),
    );
  }
}

class _TextSettingField extends StatefulWidget {
  const _TextSettingField({
    required this.label,
    required this.description,
    required this.initialValue,
    required this.onSave,
    this.keyboardType,
    this.multiline = false,
  });

  final String label;
  final String description;
  final String initialValue;
  final ValueChanged<String> onSave;
  final TextInputType? keyboardType;
  final bool multiline;

  @override
  State<_TextSettingField> createState() => _TextSettingFieldState();
}

class _TextSettingFieldState extends State<_TextSettingField> {
  late final TextEditingController _controller =
      TextEditingController(text: widget.initialValue);

  @override
  void didUpdateWidget(covariant _TextSettingField oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (oldWidget.initialValue != widget.initialValue &&
        _controller.text != widget.initialValue) {
      _controller.text = widget.initialValue;
    }
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: EdgeInsets.fromLTRB(
        context.listInsets.margin,
        6,
        context.listInsets.margin,
        6,
      ),
      child: SectionCard(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(widget.label, style: AppTextStyle.subheadline.of(context, emphasized: true)),
            if (widget.description.isNotEmpty) ...[
              const SizedBox(height: 3),
              Text(
                widget.description,
                style: AppTextStyle.footnote
                    .of(context)
                    .copyWith(color: context.colorScheme.onSurfaceVariant),
              ),
            ],
            const SizedBox(height: 10),
            Row(
              crossAxisAlignment: CrossAxisAlignment.end,
              children: [
                Expanded(
                  child: TextField(
                    controller: _controller,
                    keyboardType: widget.keyboardType,
                    maxLines: widget.multiline ? 3 : 1,
                    style: AppTextStyle.body.of(context),
                    onSubmitted: widget.onSave,
                  ),
                ),
                const SizedBox(width: 10),
                TonalButton(
                  size: TonalButtonSize.section,
                  label: context.t('Save'),
                  onPressed: () => widget.onSave(_controller.text),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }
}
