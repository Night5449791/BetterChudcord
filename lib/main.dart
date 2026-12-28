import 'package:flutter/foundation.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:prism_ui/prism_ui.dart';

import 'l10n.dart';
import 'manager_controller.dart';
import 'ui/shell.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  runApp(const BetterChudcordApp());
}

class BetterChudcordApp extends StatefulWidget {
  const BetterChudcordApp({super.key});

  @override
  State<BetterChudcordApp> createState() => _BetterChudcordAppState();
}

class _BetterChudcordAppState extends State<BetterChudcordApp> {
  late final ManagerController _controller = ManagerController();

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return ValueListenableBuilder<String>(
      valueListenable: _controller.languageNotifier,
      builder: (context, language, _) {
        final zh = language == 'zh';
        return PrismApp(
          title: 'BetterChudcord',
          debugShowCheckedModeBanner: false,
          themeMode: ThemeMode.dark,
          theme: ThemeData(
            colorScheme: ColorScheme.fromSeed(
              seedColor: const Color(0xFF5865F2),
              brightness: Brightness.dark,
              style: ColorStyle.vivid,
            ),
          ),
          locale: Locale(zh ? 'zh' : 'en', zh ? 'CN' : 'US'),
          localizationsDelegates: const [
            AppUiLocalizationsDelegate(),
            GlobalWidgetsLocalizations.delegate,
          ],
          supportedLocales: const [
            Locale('zh', 'CN'),
            Locale('en', 'US'),
          ],
          liquidGlass: LiquidGlassQuality.standard,
          builder: (context, child) {
            final size = MediaQuery.sizeOf(context);
            return ManagerLocale(
              language: language,
              child: ViewScope(size: size, isMobile: size.width < 600, child: child!),
            );
          },
          home: ManagerShell(controller: _controller),
        );
      },
    );
  }
}

class AppUiLocalizations implements UiLocalizations {
  const AppUiLocalizations({this.zh = false});

  final bool zh;

  @override
  String get back => zh ? '返回' : 'Back';
  @override
  String get cancel => zh ? '取消' : 'Cancel';
  @override
  String get clearSearch => zh ? '清除搜索' : 'Clear search';
  @override
  String get close => zh ? '关闭' : 'Close';
  @override
  String get copy => zh ? '复制' : 'Copy';
  @override
  String get cut => zh ? '剪切' : 'Cut';
  @override
  String get dialog => zh ? '对话框' : 'Dialog';
  @override
  String get hidePassword => zh ? '隐藏密码' : 'Hide password';
  @override
  String get more => zh ? '更多' : 'More';
  @override
  String get noSearchResults => zh ? '没有匹配结果' : 'No matching results';
  @override
  String get paste => zh ? '粘贴' : 'Paste';
  @override
  String get reset => zh ? '重置' : 'Reset';
  @override
  String get select => zh ? '选择' : 'Select';
  @override
  String get search => zh ? '搜索' : 'Search';
  @override
  String get selectAll => zh ? '全选' : 'Select all';
  @override
  String get showLess => zh ? '收起' : 'Collapse';
  @override
  String get showMore => zh ? '展开' : 'Expand';
  @override
  String get showPassword => zh ? '显示密码' : 'Show password';
  @override
  String get sort => zh ? '排序' : 'Sort';
  @override
  String get submit => zh ? '提交' : 'Submit';
}

class AppUiLocalizationsDelegate extends LocalizationsDelegate<UiLocalizations> {
  const AppUiLocalizationsDelegate();

  @override
  bool isSupported(Locale locale) =>
      locale.languageCode == 'zh' || locale.languageCode == 'en';

  @override
  Future<UiLocalizations> load(Locale locale) => SynchronousFuture<UiLocalizations>(
        AppUiLocalizations(zh: locale.languageCode == 'zh'),
      );

  @override
  bool shouldReload(AppUiLocalizationsDelegate old) => false;
}
