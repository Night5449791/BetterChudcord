import 'package:flutter/widgets.dart';
import 'package:prism_ui/icons/icons.dart';
import 'package:prism_ui/prism_ui.dart';

import '../l10n.dart';
import '../manager_controller.dart';
import 'discord_page.dart';
import 'glyphs.dart';
import 'home_page.dart';
import 'navigation.dart';
import 'plugins_page.dart';
import 'runtime_page.dart';
import 'settings_page.dart';
import 'widgets.dart';

class _TabDef {
  const _TabDef(this.label, this.subtabs);

  final String label;
  final List<String> subtabs;
}

class _CategoryDef {
  const _CategoryDef(this.title, this.glyph, this.tabs);

  final String title;
  final Glyph glyph;
  final List<_TabDef> tabs;
}

const _categories = <_CategoryDef>[
  _CategoryDef('Home', ManagerGlyphs.home, [
    _TabDef('Overview', ['Summary', 'Health']),
    _TabDef('Quick', ['Client', 'Maintenance']),
  ]),
  _CategoryDef('Discord', ManagerGlyphs.discord, [
    _TabDef('Client', ['Launch mode', 'Gate bypass']),
    _TabDef('Tools', ['Shortcuts', 'Package']),
    _TabDef('Info', []),
  ]),
  _CategoryDef('Plugins', ManagerGlyphs.plugins, [
    _TabDef('Bundled', ['All', 'Chat', 'Privacy']),
    _TabDef('External', ['Installed', 'Folder']),
    _TabDef('Install', ['From URL', 'From file']),
  ]),
  _CategoryDef('Settings', ManagerGlyphs.settings, [
    _TabDef('Core', ['General', 'Appearance', 'Performance']),
    _TabDef('Phoenix', ['Runtime', 'Data']),
    _TabDef('Legacy', ['Plugins', 'FakeNitro']),
  ]),
  _CategoryDef('Runtime', ManagerGlyphs.runtime, [
    _TabDef('Status', ['Engine', 'Hooks']),
    _TabDef('Logs', ['All', 'Plugins', 'Errors']),
    _TabDef('Environment', ['Paths', 'Versions']),
  ]),
];

class ManagerShell extends StatefulWidget {
  const ManagerShell({super.key, required this.controller});

  final ManagerController controller;

  @override
  State<ManagerShell> createState() => _ManagerShellState();
}

class _ManagerShellState extends State<ManagerShell> with WidgetsBindingObserver {
  ManagerController get _controller => widget.controller;
  final ValueNotifier<bool> _loading = ValueNotifier<bool>(false);
  int _category = 0;
  final Map<int, int> _tabs = {};
  final Map<int, int> _subtabs = {};

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
  }

  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    _loading.dispose();
    super.dispose();
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    if (state == AppLifecycleState.resumed) {
      _controller.load(silent: true);
    }
  }

  void _navigate({int? category, int? tab, int? subtab}) {
    setState(() {
      if (category != null && category >= 0 && category < _categories.length) {
        _category = category;
        if (tab != null) _tabs[category] = tab;
        if (subtab != null) _subtabs[category] = subtab;
      }
    });
  }

  @override
  Widget build(BuildContext context) {
    return AnimatedBuilder(
      animation: _controller,
      builder: (context, _) {
        final category = _categories[_category];
        final tabIndex = (_tabs[_category] ?? 0).clamp(0, category.tabs.length - 1);
        final tab = category.tabs[tabIndex];
        final subIndex = tab.subtabs.isEmpty
            ? 0
            : (_subtabs[_category] ?? 0).clamp(0, tab.subtabs.length - 1);
        final Widget body;
        if (_controller.state == null && _controller.loading) {
          body = const Center(child: ActivityIndicator());
        } else if (_controller.state == null && _controller.error != null) {
          body = ManagerPageScroll(
            children: [
              const SizedBox(height: 8),
              EmptyCard(
                glyph: ManagerGlyphs.runtime,
                title: context.t('Manager bridge unavailable'),
                description: '${_controller.error}',
                action: PillButton(
                  glyph: ManagerGlyphs.refresh,
                  label: context.t('Retry'),
                  onPressed: () => _controller.load(),
                ),
              ),
            ],
          );
        } else {
          body = _page(category, tabIndex, subIndex);
        }

        return PrismScaffold(
          bar: ScaffoldBar(
            isCompact: false,
            listenable: Listenable.merge(const []),
            loading: _loading,
            builder: (_) => AppBar(
              title: Text(context.t(category.title)),
              actions: [
                GlyphActionButton(
                  glyph: ManagerGlyphs.refresh,
                  tooltip: context.t('Refresh'),
                  onPressed: () => _controller.load(),
                ),
              ],
            ),
          ),
          headerBuilder: (context) => Padding(
            padding: const EdgeInsets.fromLTRB(16, 4, 16, 8),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                SegmentedControl<String>(
                  segments: [
                    for (final item in category.tabs) (item.label, context.t(item.label)),
                  ],
                  value: tab.label,
                  onChanged: (value) {
                    setState(() {
                      _tabs[_category] = category.tabs.indexWhere((item) => item.label == value);
                      _subtabs[_category] = 0;
                    });
                  },
                ),
                if (tab.subtabs.length > 1) ...[
                  const SizedBox(height: 8),
                  SegmentedControl<String>(
                    segments: [for (final item in tab.subtabs) (item, context.t(item))],
                    value: tab.subtabs[subIndex],
                    onChanged: (value) {
                      setState(() {
                        _subtabs[_category] = tab.subtabs.indexOf(value);
                      });
                    },
                  ),
                ],
              ],
            ),
          ),
          body: KeyedSubtree(key: ValueKey('page-$_category'), child: body),
          foot: NavigationDock(
            destinations: [
              for (final item in _categories)
                NavigationDockDestination(glyph: item.glyph, label: context.t(item.title)),
            ],
            selectedIndex: _category,
            onSelected: (index) => setState(() => _category = index),
          ),
        );
      },
    );
  }

  Widget _page(_CategoryDef category, int tab, int subtab) {
    final index = _categories.indexOf(category);
    return switch (index) {
      0 => HomePage(
          controller: _controller,
          tab: tab,
          subtab: subtab,
          onNavigate: _navigate,
        ),
      1 => DiscordPage(
          controller: _controller,
          tab: tab,
          subtab: subtab,
          onNavigate: _navigate,
        ),
      2 => PluginsPage(
          controller: _controller,
          tab: tab,
          subtab: subtab,
          onNavigate: _navigate,
        ),
      3 => SettingsPage(
          controller: _controller,
          tab: tab,
          subtab: subtab,
          onNavigate: _navigate,
        ),
      _ => RuntimePage(
          controller: _controller,
          tab: tab,
          subtab: subtab,
          onNavigate: _navigate,
        ),
    };
  }
}
