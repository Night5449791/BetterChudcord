import 'package:flutter/widgets.dart';
import 'package:prism_ui/icons/icons.dart';
import 'package:prism_ui/prism_ui.dart';

import 'glyphs.dart';
import 'navigation.dart';

class ManagerPill extends StatelessWidget {
  const ManagerPill({super.key, required this.label, this.tone = 'neutral'});

  final String label;
  final String tone;

  @override
  Widget build(BuildContext context) {
    final scheme = context.colorScheme;
    final (background, foreground) = switch (tone) {
      'good' => (scheme.primaryContainer, scheme.onPrimaryContainer),
      'bad' => (scheme.errorContainer, scheme.onErrorContainer),
      _ => (scheme.surfaceContainerHighest, scheme.onSurfaceVariant),
    };
    return DecoratedBox(
      decoration: ShapeDecoration(color: background, shape: AppShape.full),
      child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
        child: Text(
          label,
          maxLines: 1,
          overflow: TextOverflow.ellipsis,
          style: AppTextStyle.caption1
              .of(context, emphasized: true)
              .copyWith(color: foreground),
        ),
      ),
    );
  }
}

class SectionCard extends StatelessWidget {
  const SectionCard({super.key, required this.child, this.padding = const EdgeInsets.all(16)});

  final Widget child;
  final EdgeInsets padding;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: EdgeInsets.symmetric(horizontal: context.listInsets.margin),
      child: Card(padding: padding, child: child),
    );
  }
}

class SectionRow extends StatelessWidget {
  const SectionRow({
    super.key,
    required this.glyph,
    required this.title,
    required this.subtitle,
    this.trailing,
  });

  final Glyph glyph;
  final String title;
  final String subtitle;
  final Widget? trailing;

  @override
  Widget build(BuildContext context) {
    final scheme = context.colorScheme;
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Padding(
          padding: const EdgeInsets.only(top: 2),
          child: GlyphIcon(glyph, size: 22, color: scheme.onSurfaceVariant),
        ),
        const SizedBox(width: 12),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                title,
                style: AppTextStyle.subheadline
                    .of(context, emphasized: true)
                    .copyWith(color: scheme.onSurface),
              ),
              const SizedBox(height: 2),
              Text(
                subtitle,
                style: AppTextStyle.footnote
                    .of(context)
                    .copyWith(color: scheme.onSurfaceVariant),
              ),
            ],
          ),
        ),
        if (trailing != null) ...[const SizedBox(width: 12), trailing!],
      ],
    );
  }
}

class ManagerSection extends StatelessWidget {
  const ManagerSection({
    super.key,
    this.title,
    this.caption,
    this.footer,
    required this.items,
  });

  final String? title;
  final String? caption;
  final String? footer;
  final List<Widget> items;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: EdgeInsets.symmetric(horizontal: context.listInsets.margin),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          if (items.isNotEmpty)
            if (title != null)
              ListHeader(title: title!, caption: caption)
            else
              const ListSectionGap(),
          generateGroup(items),
          if (items.isNotEmpty && footer != null) ListFooter(text: footer!),
        ],
      ),
    );
  }
}

class ToggleRow extends StatelessWidget {
  const ToggleRow({
    super.key,
    required this.title,
    required this.subtitle,
    required this.value,
    required this.onChanged,
    this.glyph,
    this.enabled = true,
  });

  final String title;
  final String subtitle;
  final bool value;
  final ValueChanged<bool> onChanged;
  final Glyph? glyph;
  final bool enabled;

  @override
  Widget build(BuildContext context) {
    final glyph = this.glyph;
    return DecorationListItem(
      leading: glyph == null ? null : GlyphIcon(glyph, size: 22),
      title: Text(title),
      subtitle: Text(subtitle),
      onPressed: enabled ? () => onChanged(!value) : null,
      trailing: Switch(
        value: value,
        onChanged: enabled ? onChanged : null,
        semanticLabel: title,
      ),
    );
  }
}

class ValueRow extends StatelessWidget {
  const ValueRow({
    super.key,
    required this.title,
    required this.value,
    this.subtitle,
    this.glyph,
    this.onPressed,
  });

  final String title;
  final String value;
  final String? subtitle;
  final Glyph? glyph;
  final VoidCallback? onPressed;

  @override
  Widget build(BuildContext context) {
    final glyph = this.glyph;
    return DecorationListItem(
      leading: glyph == null ? null : GlyphIcon(glyph, size: 22),
      title: Text(title),
      subtitle: subtitle == null ? null : Text(subtitle!),
      trailing: Text(
        value,
        maxLines: 1,
        overflow: TextOverflow.ellipsis,
        style: AppTextStyle.footnote
            .of(context)
            .copyWith(color: context.colorScheme.onSurfaceVariant),
      ),
      onPressed: onPressed,
    );
  }
}

class ActionTile extends StatelessWidget {
  const ActionTile({
    super.key,
    required this.glyph,
    required this.title,
    required this.subtitle,
    required this.onPressed,
    this.trailing,
  });

  final Glyph glyph;
  final String title;
  final String subtitle;
  final VoidCallback? onPressed;
  final Widget? trailing;

  @override
  Widget build(BuildContext context) {
    return DecorationListItem(
      leading: GlyphIcon(glyph, size: 22),
      title: Text(title),
      subtitle: Text(subtitle),
      trailing: trailing,
      onPressed: onPressed,
    );
  }
}

class EmptyCard extends StatelessWidget {
  const EmptyCard({
    super.key,
    required this.glyph,
    required this.title,
    required this.description,
    this.action,
  });

  final Glyph glyph;
  final String title;
  final String description;
  final Widget? action;

  @override
  Widget build(BuildContext context) {
    final scheme = context.colorScheme;
    return SectionCard(
      padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 24),
      child: Column(
        children: [
          GlyphIcon(glyph, size: 36, color: scheme.onSurfaceVariant),
          const SizedBox(height: 12),
          Text(
            title,
            textAlign: TextAlign.center,
            style: AppTextStyle.headline.of(context).copyWith(color: scheme.onSurface),
          ),
          const SizedBox(height: 6),
          Text(
            description,
            textAlign: TextAlign.center,
            style: AppTextStyle.subheadline
                .of(context)
                .copyWith(color: scheme.onSurfaceVariant),
          ),
          if (action != null) ...[const SizedBox(height: 16), action!],
        ],
      ),
    );
  }
}

class PillButton extends StatelessWidget {
  const PillButton({
    super.key,
    required this.glyph,
    required this.label,
    required this.onPressed,
    this.filled = false,
  });

  final Glyph glyph;
  final String label;
  final VoidCallback? onPressed;
  final bool filled;

  @override
  Widget build(BuildContext context) {
    return TonalButton(
      size: TonalButtonSize.section,
      glyph: glyph,
      label: label,
      onPressed: onPressed,
    );
  }
}

class KeyValueCard extends StatelessWidget {
  const KeyValueCard({super.key, required this.entries});

  final List<(String, String)> entries;

  @override
  Widget build(BuildContext context) {
    final scheme = context.colorScheme;
    return SectionCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          for (var i = 0; i < entries.length; i++) ...[
            if (i > 0) const Divider(height: 18),
            Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Expanded(
                  child: Text(
                    entries[i].$1,
                    style: AppTextStyle.footnote
                        .of(context)
                        .copyWith(color: scheme.onSurfaceVariant),
                  ),
                ),
                const SizedBox(width: 12),
                Flexible(
                  child: Text(
                    entries[i].$2,
                    textAlign: TextAlign.right,
                    style: AppTextStyle.footnote
                        .of(context, emphasized: true)
                        .copyWith(color: scheme.onSurface),
                  ),
                ),
              ],
            ),
          ],
        ],
      ),
    );
  }
}

class ManagerPageScroll extends StatelessWidget {
  const ManagerPageScroll({super.key, required this.children, this.controller});

  final List<Widget> children;
  final ScrollController? controller;

  @override
  Widget build(BuildContext context) {
    return ListView(
      controller: controller,
      padding: EdgeInsets.only(
        top: context.contentTopPadding,
        bottom: NavigationDock.insetOf(context) + 24,
      ),
      children: children,
    );
  }
}

class GlyphActionButton extends StatelessWidget {
  const GlyphActionButton({
    super.key,
    required this.glyph,
    required this.tooltip,
    required this.onPressed,
  });

  final Glyph glyph;
  final String tooltip;
  final VoidCallback? onPressed;

  @override
  Widget build(BuildContext context) {
    return IconButton(
      onPressed: onPressed,
      tooltip: tooltip,
      icon: GlyphIcon(glyph, size: 22),
    );
  }
}

/// Convenience wrapper for pages that want the manager glyph set.
Glyph get managerRefreshGlyph => ManagerGlyphs.refresh;

class ClientModeCard extends StatelessWidget {
  const ClientModeCard({
    super.key,
    required this.title,
    required this.subtitle,
    required this.glyph,
    required this.selected,
    required this.onTap,
    this.badge,
  });

  final String title;
  final String subtitle;
  final Glyph glyph;
  final bool selected;
  final VoidCallback onTap;
  final String? badge;

  @override
  Widget build(BuildContext context) {
    final scheme = context.colorScheme;
    return Padding(
      padding: EdgeInsets.symmetric(horizontal: context.listInsets.margin, vertical: 4),
      child: Card(
        isSelected: selected,
        fillsSelection: true,
        onPressed: onTap,
        padding: const EdgeInsets.all(16),
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            GlyphIcon(
              glyph,
              size: 28,
              color: selected ? scheme.onPrimary : scheme.primary,
            ),
            const SizedBox(width: 14),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      Expanded(
                        child: Text(
                          title,
                          style: AppTextStyle.headline
                              .of(context)
                              .copyWith(
                                color: selected ? scheme.onPrimary : scheme.onSurface,
                              ),
                        ),
                      ),
                      if (badge != null)
                        ManagerPill(
                          label: badge!,
                          tone: selected ? 'good' : 'neutral',
                        ),
                    ],
                  ),
                  const SizedBox(height: 4),
                  Text(
                    subtitle,
                    style: AppTextStyle.footnote.of(context).copyWith(
                          color: selected
                              ? scheme.onPrimary.withValues(alpha: 0.85)
                              : scheme.onSurfaceVariant,
                        ),
                  ),
                ],
              ),
            ),
            const SizedBox(width: 8),
            GlyphIcon(
              selected ? Glyphs.check : Glyphs.chevronForward,
              size: 20,
              color: selected ? scheme.onPrimary : scheme.onSurfaceVariant,
            ),
          ],
        ),
      ),
    );
  }
}

class MonospaceBlock extends StatelessWidget {
  const MonospaceBlock({super.key, required this.text, this.maxHeight});

  final String text;
  final double? maxHeight;

  @override
  Widget build(BuildContext context) {
    final scheme = context.colorScheme;
    final child = Text(
      text,
      style: TextStyle(
        fontFamily: 'monospace',
        fontSize: 11.5,
        height: 1.35,
        color: scheme.onSurfaceVariant,
      ),
    );
    return SectionCard(
      padding: const EdgeInsets.all(14),
      child: maxHeight == null
          ? child
          : ConstrainedBox(
              constraints: BoxConstraints(maxHeight: maxHeight!),
              child: SingleChildScrollView(child: child),
            ),
    );
  }
}
