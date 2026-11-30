import 'package:flutter/material.dart';

import '../../core/theme/colors.dart';
import '../../core/theme/spacing.dart';

/// A compact icon action button used inside cards and bars.
///
/// Sized for thumb comfort and labeled for accessibility. Kept minimal so
/// dashboards can add actions without custom styling each time.
class IconActionButton extends StatelessWidget {
  const IconActionButton({
    super.key,
    required this.icon,
    required this.onPressed,
    this.label,
    this.tint = AppColors.neutral50,
    this.padding = const EdgeInsets.all(AppSpacing.sm),
    this.hoverColor,
    this.splashColor,
    this.focusColor,
  });

  final Widget icon;
  final VoidCallback onPressed;
  final String? label;
  final Color tint;
  final EdgeInsets padding;
  final Color? hoverColor;
  final Color? splashColor;
  final Color? focusColor;

  @override
  Widget build(BuildContext context) {
    final effectiveHover = hoverColor ?? AppColors.neutral90.withOpacity(0.6);
    final effectiveSplash = splashColor ??
        AppColors.brandPrimaryLight.withOpacity(0.5);
    final effectiveFocus = focusColor ?? AppColors.brandPrimaryLight.withOpacity(0.5);

    Widget button = Material(
      color: Colors.transparent,
      child: InkWell(
        focusColor: effectiveFocus,
        highlightColor: effectiveHover,
        hoverColor: effectiveHover,
        splashColor: effectiveSplash,
        onTap: onPressed,
        child: Padding(
          padding: padding,
          child: Semantics(
            label: label ?? 'Action',
            child: icon,
          ),
        ),
      ),
    );

    if (label != null) {
      button = Semantics(
        label: label!,
        tooltip: label,
        child: button,
      );
    }

    return button;
  }
}
