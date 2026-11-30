import 'package:flutter/material.dart';

import '../../core/theme/spacing.dart';

/// Simple responsive layout decision helper for dashboard widgets.
///
/// Most dashboard sections start single-column on phones and only break into
/// two columns on wider screens. This helper keeps that logic in one place
/// instead of repeating [LayoutBuilder] in every card grid.
class ResponsiveGrid extends StatelessWidget {
  const ResponsiveGrid({
    super.key,
    required this.children,
    this.spacing = AppSpacing.itemGap,
    this.runSpacing = AppSpacing.itemGap,
    this.minColumnWidth = 280.0,
  });

  final List<Widget> children;
  final double spacing;
  final double runSpacing;
  final double minColumnWidth;

  @override
  Widget build(BuildContext context) {
    final width = MediaQuery.sizeOf(context).width;

    if (width >= AppSpacing.twoColumnMinWidth) {
      return Wrap(
        spacing: spacing,
        runSpacing: runSpacing,
        alignment: WrapAlignment.start,
        children: children,
      );
    }

    final columnChildren = <Widget>[];
    for (final child in children) {
      columnChildren.add(child);
      columnChildren.add(SizedBox(height: runSpacing));
    }
    if (columnChildren.isNotEmpty) {
      columnChildren.removeLast();
    }

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: columnChildren,
    );
  }
}
