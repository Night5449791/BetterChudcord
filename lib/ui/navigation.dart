import 'package:flutter/widgets.dart';
import 'package:prism_ui/prism_ui.dart';

typedef ManagerNavigate = void Function({int? category, int? tab, int? subtab});

void showManagerBanner(
  BuildContext context,
  String message, {
  BannerLevel level = BannerLevel.info,
}) {
  BannerHost.maybeOf(context)?.show(message, level: level);
}
