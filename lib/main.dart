import 'package:flutter/foundation.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:prism_ui/prism_ui.dart';

import 'ui/shell.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  runApp(const BetterChudcordApp());
}

class BetterChudcordApp extends StatelessWidget {
  const BetterChudcordApp({super.key});

  @override
  Widget build(BuildContext context) {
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
      localizationsDelegates: const [
        AppUiLocalizationsDelegate(),
        GlobalWidgetsLocalizations.delegate,
      ],
      supportedLocales: const [Locale('en', 'US')],
      liquidGlass: LiquidGlassQuality.standard,
      builder: (context, child) {
        final size = MediaQuery.sizeOf(context);
        return ViewScope(size: size, isMobile: size.width < 600, child: child!);
      },
      home: const ManagerShell(),
    );
  }
}

class AppUiLocalizations implements UiLocalizations {
  const AppUiLocalizations();

  @override
  String get back => 'Back';
  @override
  String get cancel => 'Cancel';
  @override
  String get clearSearch => 'Clear search';
  @override
  String get close => 'Close';
  @override
  String get copy => 'Copy';
  @override
  String get cut => 'Cut';
  @override
  String get dialog => 'Dialog';
  @override
  String get hidePassword => 'Hide password';
  @override
  String get more => 'More';
  @override
  String get noSearchResults => 'No matching results';
  @override
  String get paste => 'Paste';
  @override
  String get reset => 'Reset';
  @override
  String get select => 'Select';
  @override
  String get search => 'Search';
  @override
  String get selectAll => 'Select all';
  @override
  String get showLess => 'Collapse';
  @override
  String get showMore => 'Expand';
  @override
  String get showPassword => 'Show password';
  @override
  String get sort => 'Sort';
  @override
  String get submit => 'Submit';
}

class AppUiLocalizationsDelegate extends LocalizationsDelegate<UiLocalizations> {
  const AppUiLocalizationsDelegate();

  @override
  bool isSupported(Locale locale) => true;

  @override
  Future<UiLocalizations> load(Locale locale) =>
      SynchronousFuture<UiLocalizations>(const AppUiLocalizations());

  @override
  bool shouldReload(AppUiLocalizationsDelegate old) => false;
}
