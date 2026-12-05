import 'package:flutter/material.dart';

import '../../../core/theme/colors.dart';
import '../../../core/theme/typography.dart';
import '../../../core/theme/spacing.dart';
import '../../../shared/widgets/app_card.dart';
import '../../../shared/widgets/collaborator.dart';

/// A section-level card used to group related dashboard items.
///
/// This provides a clear visual label for a section and an optional action
/// slot. The intent is to give each dashboard band a clear role without
/// creating a wall of floating cards.
class DashboardSectionCard extends StatelessWidget {
  const DashboardSectionCard({
    super.key,
    required this.title,
    required this.child,
    this.subtitle,
    this.action,
    this.actionLabel,
    this.variant = DashboardSectionVariant.neutral,
    this.padding,
    this.semantics,
    this.onActionTap,
  });

  final String title;
  final Widget child;
  final String? subtitle;
  final Widget? action;
  final String? actionLabel;
  final DashboardSectionVariant variant;
  final EdgeInsetsGeometry? padding;
  final String? semantics;
  final VoidCallback? onActionTap;

  @override
  Widget build(BuildContext context) {
    final (headerFg, headerContainer, accentBottom) = switch (variant) {
      DashboardSectionVariant.neutral => (
        AppColors.neutral20,
        AppColors.neutral90,
        null,
      ),
      DashboardSectionVariant.attention => (
        AppColors.neutral20,
        AppColors.statusAttentionLight,
        AppColors.statusAttention,
      ),
      DashboardSectionVariant.urgent => (
        AppColors.neutral10,
        AppColors.statusUrgentLight,
        AppColors.statusUrgent,
      ),
    };

    Widget card = IntrinsicWidth(
      child: ConstrainedBox(
        constraints: const BoxConstraints(minWidth: 0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
            Padding(
              padding: const EdgeInsets.only(bottom: AppSpacing.sm),
              child: Row(
                children: [
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          title,
                          style: AppTypography.titleMedium.copyWith(
                            color: headerFg,
                          ),
                        ),
                        if (subtitle != null)
                          Padding(
                            padding: const EdgeInsets.only(top: AppSpacing.xs),
                            child: Text(
                              subtitle!,
                              style: AppTypography.bodySmall.copyWith(
                                color: AppColors.neutral50,
                              ),
                              maxLines: 2,
                              overflow: TextOverflow.ellipsis,
                            ),
                          ),
                      ],
                    ),
                  ),
                  if (action != null) action ?? _defaultAction(context, onActionTap),
                ],
              ),
            ),
            if (accentBottom != null)
              Container(
                width: double.infinity,
                height: 3,
                margin: const EdgeInsets.only(bottom: AppSpacing.sm),
                decoration: BoxDecoration(
                  color: accentBottom,
                  borderRadius: const BorderRadius.horizontal(left: Radius.circular(2), right: Radius.circular(2)),
                ),
              ),
            child,
          ],
        ),
      ),
    );

    return AppCard(
      padding: padding ??
        const EdgeInsets.only(bottom: AppSpacing.sectionGap),
      bgColor: Colors.white,
      child: card,
      semanticsLabel: semantics ?? 'Section: $title',
    );
  }

  Widget _defaultAction(BuildContext context, VoidCallback? onTap) {
    return IconActionButton(
      icon: const Icon(Icons.more_horiz, size: 18),
      onPressed: onTap ?? () {},
      label: actionLabel ?? 'More options',
    );
  }
}

enum DashboardSectionVariant { neutral, attention, urgent }
