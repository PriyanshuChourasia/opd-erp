import 'package:flutter/material.dart';

import '../../../core/theme/colors.dart';
import '../../../core/theme/typography.dart';
import '../../../core/theme/spacing.dart';
import '../../../shared/widgets/app_card.dart';
import '../../../shared/widgets/collaborator.dart';
import '../../../shared/widgets/status_chip.dart';

/// The top attention band of the dashboard.
///
/// It leads with the most important actionable clinical context. The band is
/// designed to be visually distinct but not alarming by default; when an
/// urgent state is provided, it can be promoted to an urgent variant.
class AttentionBand extends StatelessWidget {
  const AttentionBand({
    super.key,
    required this.title,
    required this.items,
    this.variant = AttentionBandVariant.attention,
    this.empty,
    this.onItemTap,
    this.actions,
  });

  final String title;
  final List<AttentionBandItem> items;
  final AttentionBandVariant variant;
  final Widget? empty;
  final void Function(int index)? onItemTap;
  final List<Widget>? actions;

  @override
  Widget build(BuildContext context) {
    if (items.isEmpty) {
      return AppCard(
        padding: const EdgeInsets.symmetric(vertical: AppSpacing.md),
        child: empty ??
          Text(
            'No urgent items today',
            style: AppTypography.bodyMedium.copyWith(
              color: AppColors.neutral50,
            ),
          ),
      );
    }

    final (containerColor, containerFg, accent) = switch (variant) {
      AttentionBandVariant.attention => (
        AppColors.statusAttentionLight,
        AppColors.neutral20,
        AppColors.statusAttention,
      ),
      AttentionBandVariant.urgent => (
        AppColors.statusUrgentLight,
        AppColors.neutral10,
        AppColors.statusUrgent,
      ),
    };

    final children = items.asMap().entries.map((entry) {
      final index = entry.key;
      final item = entry.value;
      return InkWell(
        onTap: onItemTap != null ? () => onItemTap(index) : null,
        borderRadius: BorderRadius.circular(AppSpacing.radiusSm),
        child: Padding(
          padding: const EdgeInsets.symmetric(
            vertical: AppSpacing.sm,
            horizontal: AppSpacing.md,
          ),
          child: Row(
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      item.headline,
                      style: AppTypography.titleSmall.copyWith(
                        color: containerFg,
                      ),
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                    ),
                    const SizedBox(height: AppSpacing.xs + 1),
                    Text(
                      item.detail,
                      style: AppTypography.bodySmall.copyWith(
                        color: AppColors.neutral50,
                      ),
                      maxLines: 2,
                      overflow: TextOverflow.ellipsis,
                    ),
                    if (item.chip != null) ...[
                      const SizedBox(height: AppSpacing.sm),
                      item.chip!,
                    ],
                  ],
                ),
              ),
              if (item.trailing != null) ...[
                const SizedBox(width: AppSpacing.sm),
                item.trailing!,
              ],
              if (item.arrow != null)
                item.arrow!,
            ],
          ),
        ),
      );
    }).toList();

    Widget band = Container(
      height: 84,
      decoration: BoxDecoration(
        color: containerColor,
        borderRadius: BorderRadius.circular(AppSpacing.radiusMd),
        border: null,
      ),
      child: Padding(
        padding: const EdgeInsets.symmetric(
          horizontal: AppSpacing.md,
          vertical: AppSpacing.sm,
        ),
        child: Row(
          children: [
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      Container(
                        width: 8,
                        height: 8,
                        decoration: BoxDecoration(
                          color: accent,
                          shape: BoxShape.circle,
                        ),
                      ),
                      const SizedBox(width: AppSpacing.sm),
                      Expanded(
                        child: Text(
                          title,
                          style: AppTypography.labelLarge.copyWith(
                            color: accent,
                          ),
                          overflow: TextOverflow.ellipsis,
                        ),
                      ),
                      if (actions != null && actions!.isNotEmpty) ...[
                        PopupMenuButton<int>(
                          tooltip: 'Section options',
                          padding: EdgeInsets.zero,
                          child: const SizedBox(width: 36, height: 36),
                          itemBuilder: (context) => actions!
                              .asMap()
                              .entries
                              .map((e) {
                                return PopupMenuItem<int>(
                                  value: e.key,
                                  child: e.value,
                                );
                              })
                              .toList(),
                                                        onSelected: (selected) {
                              // Secondary actions can be handled by the consumer
                            },
                        ),
                      ],
                    ],
                  ),
                  const SizedBox(height: AppSpacing.sm),
                  ...children
                      .expand((child) => [
                            child,
                            const SizedBox(width: AppSpacing.sm),
                          ])
                      .dropLastWhile(
                        (w) =>
                            w is SizedBox &&
                            (w as SizedBox).width == AppSpacing.sm,
                      )
                      .toList(),
                ],
              ),
            ),
          ],
        ),
      ),
    );

    return band;
  }
}

class AttentionBandItem {
  const AttentionBandItem({
    required this.headline,
    required this.detail,
    this.chip,
    this.trailing,
    this.arrow,
  });

  final String headline;
  final String detail;
  final StatusChip? chip;
  final Widget? trailing;
  final Widget? arrow;
}

enum AttentionBandVariant { attention, urgent }
