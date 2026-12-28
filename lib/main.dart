import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  runApp(const BetterChudcordApp());
}

const _bg = Color(0xFF111214);
const _card = Color(0xFF1E1F22);
const _fg = Color(0xFFF2F3F5);
const _muted = Color(0xFFB5BAC1);
const _accent = Color(0xFF5865F2);
const _good = Color(0xFF3BA55D);
const _bad = Color(0xFFED4245);

class BetterChudcordApp extends StatelessWidget {
  const BetterChudcordApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'BetterChudcord',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        useMaterial3: true,
        brightness: Brightness.dark,
        scaffoldBackgroundColor: _bg,
        colorScheme: const ColorScheme.dark(
          primary: _accent,
          secondary: _accent,
          surface: _card,
          onPrimary: Colors.white,
          onSurface: _fg,
        ),
        appBarTheme: const AppBarTheme(
          backgroundColor: _bg,
          foregroundColor: _fg,
          elevation: 0,
          centerTitle: false,
        ),
        dividerColor: Color(0xFF2B2D31),
      ),
      home: const ManagerHome(),
    );
  }
}

class ManagerHome extends StatefulWidget {
  const ManagerHome({super.key});

  @override
  State<ManagerHome> createState() => _ManagerHomeState();
}

class _ManagerHomeState extends State<ManagerHome> with WidgetsBindingObserver {
  static const _channel = MethodChannel('com.betterchudcord.xposed/manager');

  Map<String, dynamic>? _state;
  bool _loading = true;
  String? _error;
  String? _busyPlugin;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
    _channel.setMethodCallHandler((call) async {
      if (call.method == 'serviceChanged') {
        await _load();
      }
      return null;
    });
    _load();
  }

  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    _channel.setMethodCallHandler(null);
    super.dispose();
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    if (state == AppLifecycleState.resumed) {
      _load();
    }
  }

  Future<void> _load() async {
    try {
      final result = await _channel.invokeMethod<Map<dynamic, dynamic>>('getState');
      if (!mounted) return;
      setState(() {
        _state = result == null ? null : Map<String, dynamic>.from(result);
        _loading = false;
        _error = null;
      });
    } catch (error) {
      if (!mounted) return;
      setState(() {
        _loading = false;
        _error = '$error';
      });
    }
  }

  void _toast(String message) {
    if (!mounted) return;
    ScaffoldMessenger.of(context)
      ..hideCurrentSnackBar()
      ..showSnackBar(SnackBar(content: Text(message), behavior: SnackBarBehavior.floating));
  }

  Future<void> _setClientMode(String mode) async {
    final label = mode == 'phoenix' ? 'Phoenix' : 'ReactJS';
    try {
      final pushed = await _channel.invokeMethod<bool>('setClientMode', {'mode': mode});
      await _load();
      _toast(pushed == true ? 'Saved: $label' : 'Saved locally: $label (LSPosed service not bound yet)');
    } catch (error) {
      _toast('Could not save client mode: $error');
    }
  }

  Future<void> _setPluginEnabled(String name, bool enabled) async {
    setState(() => _busyPlugin = name);
    try {
      final pushed = await _channel.invokeMethod<bool>('setPluginEnabled', {
        'name': name,
        'enabled': enabled,
      });
      await _load();
      final suffix = pushed == true ? '' : ' (will sync when LSPosed service connects)';
      _toast('${enabled ? 'Enabled' : 'Disabled'} $name$suffix');
    } catch (error) {
      _toast('Could not update $name: $error');
    } finally {
      if (mounted) setState(() => _busyPlugin = null);
    }
  }

  Future<void> _action(String method, String okMessage, String failMessage) async {
    try {
      final ok = await _channel.invokeMethod<bool>(method);
      _toast(ok == true ? okMessage : failMessage);
    } catch (error) {
      _toast('$failMessage: $error');
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('BetterChudcord', style: TextStyle(fontWeight: FontWeight.w700)),
        actions: [
          IconButton(
            tooltip: 'Refresh',
            onPressed: _loading ? null : _load,
            icon: const Icon(Icons.refresh),
          ),
        ],
      ),
      body: RefreshIndicator(
        color: _accent,
        onRefresh: _load,
        child: ListView(
          physics: const AlwaysScrollableScrollPhysics(),
          padding: const EdgeInsets.fromLTRB(16, 8, 16, 32),
          children: [
            if (_loading) const Padding(
              padding: EdgeInsets.symmetric(vertical: 48),
              child: Center(child: CircularProgressIndicator()),
            ),
            if (!_loading && _error != null) _ErrorCard(message: _error!, onRetry: _load),
            if (!_loading && _state != null) ..._buildContent(_state!),
          ],
        ),
      ),
    );
  }

  List<Widget> _buildContent(Map<String, dynamic> state) {
    final serviceBound = state['serviceBound'] == true;
    final clientMode = (state['clientMode'] ?? '').toString();
    final plugins = (state['plugins'] as List?) ?? const [];
    final runtime = (state['runtimeInfo'] as Map?) ?? const {};
    final remoteSynced = state['remotePluginsSynced'] == true;

    return [
      _SectionHeader('Status', trailing: _Pill(
        label: serviceBound ? 'LSPosed connected' : 'LSPosed not connected',
        color: serviceBound ? _good : _bad,
      )),
      _CardBox(
        child: Column(
          children: [
            _InfoTile(
              icon: Icons.extension_outlined,
              title: 'BetterChudcord',
              subtitle: 'Version ${state['moduleVersion'] ?? '?'} (${state['moduleVersionCode'] ?? '?'})',
            ),
            const Divider(height: 1),
            _InfoTile(
              icon: Icons.discord,
              title: 'Discord',
              subtitle: state['discordInstalled'] == true
                  ? 'Installed: ${state['discordVersion'] ?? 'unknown'}'
                  : 'Discord is not installed',
            ),
            const Divider(height: 1),
            _InfoTile(
              icon: Icons.devices_other,
              title: 'Selected client',
              subtitle: clientMode == 'phoenix'
                  ? 'Phoenix (Rust client)'
                  : clientMode == 'legacy'
                      ? 'ReactJS (legacy React Native client)'
                      : 'Not forced (Discord decides)',
            ),
            const Divider(height: 1),
            _InfoTile(
              icon: Icons.sync_alt,
              title: 'Plugin sync',
              subtitle: remoteSynced
                  ? 'Remote plugin preferences are available'
                  : 'Plugin preferences have not been pushed to LSPosed yet',
            ),
          ],
        ),
      ),
      const _SectionHeader('Discord client'),
      _CardBox(
        padding: const EdgeInsets.fromLTRB(16, 16, 16, 16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            SegmentedButton<String>(
              segments: const [
                ButtonSegment<String>(
                  value: 'legacy',
                  label: Text('ReactJS'),
                  icon: Icon(Icons.code),
                ),
                ButtonSegment<String>(
                  value: 'phoenix',
                  label: Text('Phoenix'),
                  icon: Icon(Icons.bolt),
                ),
              ],
              selected: <String>{
                if (clientMode == 'legacy' || clientMode == 'phoenix') clientMode,
              },
              emptySelectionAllowed: true,
              onSelectionChanged: (selection) {
                if (selection.isNotEmpty) {
                  _setClientMode(selection.first);
                }
              },
            ),
            const SizedBox(height: 12),
            const Text(
              'Discord restarts into the selected client on its next launch. '
              'Phoenix also receives the Rust native runtime and plugin hooks.',
              style: TextStyle(color: _muted, fontSize: 13),
            ),
            const SizedBox(height: 8),
            Row(
              children: [
                Expanded(
                  child: ElevatedButton.icon(
                    onPressed: () => _action('openDiscord', 'Opening Discord', 'Could not open Discord'),
                    icon: const Icon(Icons.open_in_new),
                    label: const Text('Open Discord'),
                  ),
                ),
                const SizedBox(width: 8),
                Expanded(
                  child: OutlinedButton.icon(
                    onPressed: () => _action(
                      'openDiscordSettings',
                      'Opening Discord app info',
                      'Could not open app info',
                    ),
                    icon: const Icon(Icons.settings_applications),
                    label: const Text('App info'),
                  ),
                ),
              ],
            ),
          ],
        ),
      ),
      _SectionHeader('Phoenix plugins', trailing: _Pill(
        label: '${plugins.length} bundled',
        color: _accent,
      )),
      _CardBox(
        padding: EdgeInsets.zero,
        child: Column(
          children: [
            if (plugins.isEmpty)
              const Padding(
                padding: EdgeInsets.all(16),
                child: Text(
                  'No bundled plugins found in module assets.',
                  style: TextStyle(color: _muted),
                ),
              )
            else
              for (var i = 0; i < plugins.length; i++) ...[
                if (i > 0) const Divider(height: 1),
                _PluginSwitch(
                  plugin: Map<String, dynamic>.from(plugins[i] as Map),
                  busy: _busyPlugin == (plugins[i] as Map)['name'],
                  onChanged: (enabled) {
                    final map = Map<String, dynamic>.from(plugins[i] as Map);
                    _setPluginEnabled(map['name'].toString(), enabled);
                  },
                ),
              ],
          ],
        ),
      ),
      const Padding(
        padding: EdgeInsets.fromLTRB(4, 10, 4, 0),
        child: Text(
          'Plugins run inside Discord Phoenix on QuickJS. Bundled plugins use the '
          'Equicord 2 API and can also use the BetterChudcord API. Restart Discord '
          'after enabling or disabling a plugin.',
          style: TextStyle(color: _muted, fontSize: 13),
        ),
      ),
      const _SectionHeader('Runtime'),
      _CardBox(
        child: Column(
          children: [
            _InfoTile(
              icon: Icons.memory,
              title: 'Engine',
              subtitle: '${runtime['engine'] ?? 'Rust + QuickJS'}',
            ),
            const Divider(height: 1),
            _InfoTile(
              icon: Icons.extension,
              title: 'Equicord compatibility',
              subtitle: '${runtime['equicordApi'] ?? 'Equicord 2 API'}',
            ),
            const Divider(height: 1),
            _InfoTile(
              icon: Icons.api,
              title: 'BetterChudcord API',
              subtitle: 'v${runtime['betterchudcordApi'] ?? 1}',
            ),
            const Divider(height: 1),
            _InfoTile(
              icon: Icons.folder_outlined,
              title: 'Plugin settings file',
              subtitle: '${state['settingsPath'] ?? ''}',
            ),
          ],
        ),
      ),
    ];
  }
}

class _PluginSwitch extends StatelessWidget {
  const _PluginSwitch({
    required this.plugin,
    required this.busy,
    required this.onChanged,
  });

  final Map<String, dynamic> plugin;
  final bool busy;
  final ValueChanged<bool> onChanged;

  @override
  Widget build(BuildContext context) {
    final name = (plugin['name'] ?? 'Plugin').toString();
    final description = (plugin['description'] ?? '').toString();
    final tags = (plugin['tags'] ?? '').toString();
    final enabled = plugin['enabled'] == true;

    return SwitchListTile(
      contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 4),
      title: Text(name, style: const TextStyle(fontWeight: FontWeight.w600)),
      subtitle: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          if (description.isNotEmpty) Padding(
            padding: const EdgeInsets.only(top: 2),
            child: Text(description, style: const TextStyle(color: _muted, fontSize: 13)),
          ),
          if (tags.isNotEmpty) Padding(
            padding: const EdgeInsets.only(top: 4),
            child: Text(tags, style: const TextStyle(color: _accent, fontSize: 12)),
          ),
        ],
      ),
      value: enabled,
      onChanged: busy ? null : onChanged,
    );
  }
}

class _SectionHeader extends StatelessWidget {
  const _SectionHeader(this.title, {this.trailing});

  final String title;
  final Widget? trailing;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.fromLTRB(4, 20, 4, 8),
      child: Row(
        children: [
          Expanded(
            child: Text(
              title.toUpperCase(),
              style: const TextStyle(
                color: _muted,
                fontSize: 12,
                fontWeight: FontWeight.w700,
                letterSpacing: 0.8,
              ),
            ),
          ),
          if (trailing != null) trailing!,
        ],
      ),
    );
  }
}

class _Pill extends StatelessWidget {
  const _Pill({required this.label, required this.color});

  final String label;
  final Color color;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
      decoration: BoxDecoration(
        color: color.withAlpha(40),
        borderRadius: BorderRadius.circular(999),
        border: Border.all(color: color.withAlpha(160)),
      ),
      child: Text(
        label,
        style: TextStyle(color: color, fontSize: 11, fontWeight: FontWeight.w600),
      ),
    );
  }
}

class _CardBox extends StatelessWidget {
  const _CardBox({required this.child, this.padding = const EdgeInsets.all(4)});

  final Widget child;
  final EdgeInsetsGeometry padding;

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: BoxDecoration(
        color: _card,
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: const Color(0xFF2B2D31)),
      ),
      clipBehavior: Clip.antiAlias,
      child: Padding(padding: padding, child: child),
    );
  }
}

class _InfoTile extends StatelessWidget {
  const _InfoTile({required this.icon, required this.title, required this.subtitle});

  final IconData icon;
  final String title;
  final String subtitle;

  @override
  Widget build(BuildContext context) {
    return ListTile(
      dense: true,
      contentPadding: const EdgeInsets.symmetric(horizontal: 12, vertical: 2),
      leading: Icon(icon, color: _muted, size: 22),
      title: Text(title, style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w600)),
      subtitle: Text(subtitle, style: const TextStyle(color: _muted, fontSize: 13)),
    );
  }
}

class _ErrorCard extends StatelessWidget {
  const _ErrorCard({required this.message, required this.onRetry});

  final String message;
  final VoidCallback onRetry;

  @override
  Widget build(BuildContext context) {
    return _CardBox(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Row(
            children: [
              Icon(Icons.warning_amber_rounded, color: _bad),
              SizedBox(width: 8),
              Text('Manager bridge error', style: TextStyle(fontWeight: FontWeight.w700)),
            ],
          ),
          const SizedBox(height: 8),
          Text(message, style: const TextStyle(color: _muted, fontSize: 13)),
          const SizedBox(height: 12),
          ElevatedButton(onPressed: onRetry, child: const Text('Retry')),
        ],
      ),
    );
  }
}
