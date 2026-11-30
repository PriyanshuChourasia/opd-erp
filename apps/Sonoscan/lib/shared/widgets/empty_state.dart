import 'package:flutter/material.dart';

import '../../core/theme/colors.dart';
import '../../core/theme/typography.dart';
import '../../core/theme/spacing.dart';
import 'app_card.dart';

/// An empty state card for dashboard sections with no data.
///
/// Designed to be clear and calm rather than alarming. An empty clinical
/// section should communicate "nothing to act on here" without implying a
/// problem, unless the consumer explicitly sets an urgent variant.
class EmptyState extends StatelessWidget {
  const EmptyState({
    super.key,
    required this.title,
    this.description,
    this.icon,
    this.action,
    this.variant = EmptyStateVariant.neutral,
    this.padding,
  });

  final String title;
  final String? description;
  final Widget? icon;
  final Widget? action;
  final EmptyStateVariant variant;
  final EdgeInsetsGeometry? padding;

  @override
  Widget build(BuildContext context) {
    final (iconWidget, titleColor, descriptionColor, surfaceAccent) = switch (variant) {
      EmptyStateVariant.neutral => (
        icon ?? _defaultIcon(context),
        AppColors.neutral40,
        AppColors.neutral50,
        AppColors.neutral90,
      ),
      EmptyStateVariant.info => (
        icon ?? _infoIcon(context),
        AppColors.statusInfo,
        AppColors.statusInfo,
        AppColors.statusInfoLight,
      ),
      EmptyStateVariant.success => (
        icon ?? _successIcon(context),
        AppColors.statusStable,
        AppColors.statusStable,
        AppColors.statusStableLight,
      ),
    };

    Widget content = Column(
      mainAxisSize: MainAxisSize.min,
      children: [
        if (iconWidget != null) ...[
          Padding(
            padding: const EdgeInsets.all(AppSpacing.lg),
            child: iconWidget,
          ),
        ],
        Text(
          title,
          style: AppTypography.titleMedium.copyWith(color: titleColor),
          textAlign: TextAlign.center,
        ),
        if (description != null) ...[
          const SizedBox(height: AppSpacing.sm),
          Text(
            description!,
            style: AppTypography.bodyMedium.copyWith(color: descriptionColor),
            textAlign: TextAlign.center,
            maxLines: 3,
            overflow: TextOverflow.ellipsis,
          ),
        ],
        if (action != null) ...[
          const SizedBox(height: AppSpacing.md),
          action!,
        ],
      ],
    );

    return AppCard(
      padding: padding ?? const EdgeInsets.symmetric(vertical: AppSpacing.p32),
      bgColor: Colors.white,
      child: DefaultTextStyle(
        style: AppTypography.bodyMedium.copyWith(color: AppColors.neutral40),
        child: Padding(
          padding: const EdgeInsets.symmetric(
            horizontal: AppSpacing.cardPaddingX,
          ),
          child: IntrinsicWidth(
                          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 800),
            child: content,
          ),
          ),
        ),
      ),
    );
  }

  static Widget IntrinsicWidth(Widget child) {
    return IntrinsicWidth(
      child: ConstrainedBox(
        constraints: const BoxConstraints(minWidth: 0),
        child: child,
      ),
    );
  }

  static Widget _defaultIcon(BuildContext context) {
    return Icon(
      Icons.inbox_outlined,
      size: 48,
      color: AppColors.neutral80,
    );
  }

  static Widget _infoIcon(BuildContext context) {
    return Icon(
      Icons.info_outline,
      size: 48,
      color: AppColors.statusInfo,
    );
  }

  static Widget _successIcon(BuildContext context) {
    return Icon(
      Icons.check_circle_outline,
      size: 48,
      color: AppColors.statusStable,
    );
  }
}

enum EmptyStateVariant { neutral, info, success }
