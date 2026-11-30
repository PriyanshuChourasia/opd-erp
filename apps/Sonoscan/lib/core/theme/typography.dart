import 'package:flutter/material.dart';

import 'colors.dart';

/// Shared typography tokens for the Doctor ERP dashboard.
///
/// Designed for clinical readability under time pressure. Hierarchy is clear
/// without being decorative, and sizes cooperate with platform text scaling.
class AppTypography {
  AppTypography._();

  static const _fontFamily = '.SF Pro Display';
  static const _fontFamilyText = '.SF Pro Text';

  // ---------------------------------------------------------------------------
  // Scale
  // ---------------------------------------------------------------------------

  // Display: page hero numerals / large glance values
  static const displayLarge = TextStyle(
    fontFamily: _fontFamily,
    fontSize: 56,
    height: 1.05,
    letterSpacing: -0.2,
    fontWeight: FontWeight.w600,
    color: Colors.white,
  );

  static const displayMedium = TextStyle(
    fontFamily: _fontFamily,
    fontSize: 44,
    height: 1.05,
    letterSpacing: -0.15,
    fontWeight: FontWeight.w600,
    color: Colors.white,
  );

  static const displaySmall = TextStyle(
    fontFamily: _fontFamily,
    fontSize: 36,
    height: 1.1,
    letterSpacing: -0.1,
    fontWeight: FontWeight.w600,
    color: Colors.white,
  );

  // Headlines
  static const headlineLarge = TextStyle(
    fontFamily: _fontFamily,
    fontSize: 28,
    height: 1.2,
    letterSpacing: -0.05,
    fontWeight: FontWeight.w600,
    color: AppColors.neutral20,
  );

  static const headlineMedium = TextStyle(
    fontFamily: _fontFamily,
    fontSize: 24,
    height: 1.25,
    letterSpacing: 0,
    fontWeight: FontWeight.w600,
    color: AppColors.neutral20,
  );

  static const headlineSmall = TextStyle(
    fontFamily: _fontFamily,
    fontSize: 20,
    height: 1.25,
    letterSpacing: 0,
    fontWeight: FontWeight.w600,
    color: AppColors.neutral20,
  );

  // Titles
  static const titleLarge = TextStyle(
    fontFamily: _fontFamily,
    fontSize: 20,
    height: 1.25,
    letterSpacing: -0.01,
    fontWeight: FontWeight.w600,
    color: AppColors.neutral20,
  );

  static const titleMedium = TextStyle(
    fontFamily: _fontFamilyText,
    fontSize: 16,
    height: 1.35,
    letterSpacing: 0.01,
    fontWeight: FontWeight.w600,
    color: AppColors.neutral20,
  );

  static const titleSmall = TextStyle(
    fontFamily: _fontFamilyText,
    fontSize: 14,
    height: 1.35,
    letterSpacing: 0.02,
    fontWeight: FontWeight.w600,
    color: AppColors.neutral20,
  );

  // Body
  static const bodyLarge = TextStyle(
    fontFamily: _fontFamilyText,
    fontSize: 16,
    height: 1.45,
    letterSpacing: 0.01,
    fontWeight: FontWeight.w400,
    color: AppColors.neutral20,
  );

  static const bodyMedium = TextStyle(
    fontFamily: _fontFamilyText,
    fontSize: 14,
    height: 1.45,
    letterSpacing: 0.01,
    fontWeight: FontWeight.w400,
    color: AppColors.neutral20,
  );

  static const bodySmall = TextStyle(
    fontFamily: _fontFamilyText,
    fontSize: 12,
    height: 1.45,
    letterSpacing: 0.02,
    fontWeight: FontWeight.w400,
    color: AppColors.neutral40,
  );

  // Labels
  static const labelLarge = TextStyle(
    fontFamily: _fontFamilyText,
    fontSize: 14,
    height: 1.3,
    letterSpacing: 0.04,
    fontWeight: FontWeight.w500,
    color: AppColors.neutral20,
  );

  static const labelMedium = TextStyle(
    fontFamily: _fontFamilyText,
    fontSize: 12,
    height: 1.35,
    letterSpacing: 0.04,
    fontWeight: FontWeight.w500,
    color: AppColors.neutral40,
  );

  static const labelSmall = TextStyle(
    fontFamily: _fontFamilyText,
    fontSize: 11,
    height: 1.4,
    letterSpacing: 0.05,
    fontWeight: FontWeight.w500,
    color: AppColors.neutral50,
  );

  // ---------------------------------------------------------------------------
  // Semantic helpers
  // ---------------------------------------------------------------------------

  static TextStyle statusLabel(Color color, {double fontSize = 12}) {
    return TextStyle(
      fontFamily: _fontFamilyText,
      fontSize: fontSize,
      height: 1.35,
      letterSpacing: 0.04,
      fontWeight: FontWeight.w600,
      color: color,
    );
  }
}
