import 'package:flutter/material.dart';

import '../../core/theme/colors.dart';
import '../../core/theme/typography.dart';
import '../../core/theme/spacing.dart';

/// A compact status chip for clinical workflow states.
///
/// Color supports meaning, but the chip always carries a visible label so
/// status is not communicated by color alone. This matters for accessibility
/// and for patients/results where color perception varies.
enum StatusChipStyle {
  filled,
  tonal,
  outlined,
}

class StatusChip extends StatelessWidget {
  const StatusChip({
    super.key,
    required this.label,
    required this.style,
    this.color,
    this.onTap,
    this.statusSemanticLabel,
  });

  final String label;
  final StatusChipStyle style;
  final Color? color;
  final VoidCallback? onTap;
  final String? statusSemanticLabel;

  @override
  Widget build(BuildContext context) {
    final effectiveColor = color ?? AppColors.neutral50;

    final textColor = switch (style) {
      StatusChipStyle.filled => Theme.of(context).colorScheme.onPrimary,
      StatusChipStyle.tonal => effectiveColor.withOpacity(0.9),
      StatusChipStyle.outlined => effectiveColor,
    };

    final backgroundColor = switch (style) {
      StatusChipStyle.filled => effectiveColor,
      StatusChipStyle.tonal => effectiveColor.withOpacity(0.12),
      StatusChipStyle.outlined => Colors.transparent,
    };

    final borderSide = switch (style) {
      StatusChipStyle.outlined =>
        BorderSide(color: effectiveColor.withOpacity(0.45), width: 1),
      _ => BorderSide.none,
    };

    Widget chip = Container(
      padding: const EdgeInsets.symmetric(
        horizontal: AppSpacing.sm + AppSpacing.xs / 2,
        vertical: AppSpacing.xs + 2,
      ),
      decoration: BoxDecoration(
        color: backgroundColor,
        borderRadius: BorderRadius.circular(AppSpacing.radiusPill),
        border: borderSide.style == BorderStyle.none
            ? null
            : Border.all(
                color: borderSide.color,
                width: borderSide.width,
              ),
      ),
      child: Text(
        label,
        style: AppTypography.statusLabel(textColor),
        semanticsLabel: statusSemanticLabel ?? 'Status: $label',
      ),
    );

    if (onTap != null) {
      chip = InkWell(
        highlightColor: effectiveColor.withOpacity(0.18),
        splashColor: effectiveColor.withOpacity(0.22),
        borderRadius: BorderRadius.circular(AppSpacing.radiusPill),
        onTap: onTap,
        child: chip,
      );
    }

    return Semantics(
      label: statusSemanticLabel ?? 'Status: $label',
      child: chip,
    );
  }


