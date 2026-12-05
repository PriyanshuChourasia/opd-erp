import 'package:flutter/material.dart';

import '../../core/theme/colors.dart';
import '../../core/theme/spacing.dart';

/// A lightweight dashboard card used by most dashboard sections.
///
/// This card is meant to look premium without visual noise. It avoids heavy
/// shadows in favor of a crisp white surface and a subtle border, which
/// reads as clean and clinical on both Android and iOS.
///
/// Elevation is intentionally kept minimal by default. If platform conventions
/// later call for a stronger lift (for example a tappable card), the consumer
/// can pass an elevated variant or wrap with [Material].
class AppCard extends StatelessWidget {
  const AppCard({
    super.key,
    required this.child,
    this.padding = const EdgeInsets.symmetric(
      horizontal: AppSpacing.cardPaddingX,
      vertical: AppSpacing.cardPaddingY,
    ),
    this.radius = AppSpacing.cardRadius,
    this.bgColor = AppColors.surfaceCard,
    this.onTap,
    this.onTapHint,
    this.borderSide,
    this.semanticsLabel,
  });

  final Widget child;
  final EdgeInsetsGeometry padding;
  final double radius;
  final Color bgColor;
  final VoidCallback? onTap;
  final String? onTapHint;
  final BorderSide? borderSide;
  final String? semanticsLabel;

  @override
  Widget build(BuildContext context) {
    final effectiveBorderSide = borderSide ??
        BorderSide(
          color: AppColors.neutral90,
          width: 1,
        );

    Widget card = Container(
      padding: padding,
      decoration: BoxDecoration(
        color: bgColor,
        borderRadius: BorderRadius.circular(radius),
        border: effectiveBorderSide,
      ),
      child: child,
    );

    if (onTap != null) {
      card = Material(
        color: Colors.transparent,
        child: InkWell(
          focusColor: AppColors.brandPrimaryLight.withOpacity(0.4),
          highlightColor: AppColors.brandPrimaryLight.withOpacity(0.4),
          splashColor: AppColors.brandPrimaryLight.withOpacity(0.4),
          borderRadius: BorderRadius.circular(radius),
          onTap: onTap,
          child: Semantics(
            label: semanticsLabel ?? 'Card: tap for details',
            tooltip: onTapHint,
            child: card,
          ),
        ),
      );
    } else if (semanticsLabel != null) {
      card = Semantics(label: semanticsLabel, child: card);
    }

    return card;
  }
}

