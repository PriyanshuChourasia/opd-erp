import 'package:flutter/material.dart';

import '../../../core/theme/colors.dart';
import '../../../core/theme/typography.dart';
import '../../../core/theme/spacing.dart';
import '../../../shared/widgets/app_card.dart';
import '../../../shared/widgets/status_chip.dart';

/// A compact glance metric tile used in the dashboard KPI band.
///
/// Each tile shows a single primary metric, an optional subtitle, and an
/// optional status chip for clinical meaning. Tap behavior is optional and
/// is surfaced through the tile's action, not a separate button widget.
class GlanceTile extends StatelessWidget {
  const GlanceTile({
    super.key,
    required this.title,
    required this.value,
    this.subtitle,
    this.valueStyle,
    this.icon,
    this.trailing,
    this.statusChip,
    this.onTap,
    this.onTapHint,
    this.padding,
  });

  final String title;
  final String value;
  final String? subtitle;
  final TextStyle? valueStyle;
  final Widget? icon;
  final Widget? trailing;
  final StatusChip? statusChip;
  final VoidCallback? onTap;
  final String? onTapHint;
  final EdgeInsetsGeometry? padding;

  @override
  Widget build(BuildContext context) {
    Widget child = Padding(
      padding: padding ??
        const EdgeInsets.symmetric(
          horizontal: AppSpacing.lg,
          vertical: AppSpacing.md,
        ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              if (icon != null) ...[
                SizedBox(
                  width: 22,
                  height: 22,
                  child: IconTheme(
                    data: IconThemeData(
                      color: AppColors.brandPrimary,
                      size: 22,
                    ),
                    child: icon,
                  ),
                ),
                const SizedBox(width: AppSpacing.sm),
              ],
              Expanded(
                child: Text(
                  title,
                  style: AppTypography.labelMedium.copyWith(
                    color: AppColors.neutral50,
                  ),
                  maxLines: 2,
                  overflow: TextOverflow.ellipsis,
                ),
              ),
              if (trailing != null) ...[
                const SizedBox(width: AppSpacing.sm),
                trailing!,
              ],
            ],
          ),
          const SizedBox(height: AppSpacing.xs),
          Text(
            value,
            style: valueStyle ??
            AppTypography.displaySmall.copyWith(
              color: AppColors.neutral10,
            ),
          ),
          if (subtitle != null) ...[
            const SizedBox(height: AppSpacing.xs + 1),
            Text(
              subtitle!,
              style: AppTypography.bodySmall.copyWith(
                color: AppColors.neutral50,
              ),
            ),
          ],
          if (statusChip != null) ...[
            const SizedBox(height: AppSpacing.sm),
            statusChip!,
        ],
      ),
    );

    if (onTap != null) {
      child = Semantics(
        label: onTapHint ?? 'Tap for $title details',
        child: Material(
          color: Colors.transparent,
          child: InkWell(
            borderRadius: BorderRadius.circular(AppSpacing.cardRadius),
            onTap: onTap,
            splashColor: AppColors.brandPrimaryLight.withOpacity(0.5),
            highlightColor: AppColors.brandPrimaryLight.withOpacity(0.4),
            child: child,
          ),
        ),
      );
    }

    return AppCard(
      child: child,
      onTap: onTap,
      onTapHint: onTapHint,
    );
  }
}
