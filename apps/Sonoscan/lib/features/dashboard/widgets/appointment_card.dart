import 'package:flutter/material.dart';

import '../../../core/theme/colors.dart';
import '../../../core/theme/typography.dart';
import '../../../core/theme/spacing.dart';
import '../../../shared/widgets/app_card.dart';
import '../../../shared/widgets/status_chip.dart';

/// A dashboard card for patient / appointment summaries.
///
/// Kept deliberately focused: one primary title line, a secondary line, and
/// optional meta rows. This keeps the card scannable and lets the dashboard
/// list remain readable on small screens.
class AppointmentCard extends StatelessWidget {
  const AppointmentCard({
    super.key,
    required this.title,
    this.subtitle,
    this.time,
    this.meta,
    this.statusChip,
    this.leading,
    this.trailing,
    this.onTap,
    this.onTapHint,
    this.padding,
  });

  final String title;
  final String? subtitle;
  final String? time;
  final List<Widget>? meta;
  final StatusChip? statusChip;
  final Widget? leading;
  final Widget? trailing;
  final VoidCallback? onTap;
  final String? onTapHint;
  final EdgeInsetsGeometry? padding;

  @override
  Widget build(BuildContext context) {
    Widget body = Row(
      children: [
        if (leading != null) ...[
          SizedBox(
            width: 44,
            height: 44,
            child: Material(
              color: AppColors.neutral90.withOpacity(0.18),
              shape: const CircleBorder(),
              child: leading,
            ),
          ),
          const SizedBox(width: AppSpacing.md),
        ],
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            mainAxisSize: MainAxisSize.min,
            children: [
              Text(
                title,
                style: AppTypography.titleMedium,
                maxLines: 2,
                overflow: TextOverflow.ellipsis,
              ),
              if (subtitle != null) ...[
                const SizedBox(height: AppSpacing.xs + 1),
                Text(
                  subtitle!,
                  style: AppTypography.bodySmall.copyWith(
                    color: AppColors.neutral50,
                  ),
                  maxLines: 2,
                  overflow: TextOverflow.ellipsis,
                ),
              ],
              if (time != null) ...[
                const SizedBox(height: AppSpacing.xs + 1),
                Row(
                  children: [
                    Text(
                      time!,
                      style: AppTypography.labelSmall.copyWith(
                        color: AppColors.neutral50,
                      ),
                    ),
                    if (statusChip != null) ...[
                      const SizedBox(width: AppSpacing.sm),
                      statusChip,
                    ],
                  ],
                ),
              ],
            ],
          ),
        ),
        if (trailing != null) ...[
          const SizedBox(width: AppSpacing.md),
          trailing!,
        ],
      ],
    );

    if (meta != null && meta!.isNotEmpty) {
      body = Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          body,
          const SizedBox(height: AppSpacing.sm),
          ...meta!,
        ],
      );
    }

    if (onTap != null) {
      body = Semantics(
        label: onTapHint ?? 'Tap for $title details',
        child: Material(
          color: Colors.transparent,
          child: InkWell(
            borderRadius: BorderRadius.circular(AppSpacing.cardRadius),
            onTap: onTap,
            splashColor: AppColors.brandPrimaryLight.withOpacity(0.5),
            highlightColor: AppColors.brandPrimaryLight.withOpacity(0.4),
            child: body,
          ),
        ),
      );
    }

    return AppCard(
      padding: padding ??
        const EdgeInsets.symmetric(
          horizontal: AppSpacing.cardPaddingX,
          vertical: AppSpacing.md,
        ),
      child: body,
      onTap: onTap,
      onTapHint: onTapHint,
    );
  }
}
