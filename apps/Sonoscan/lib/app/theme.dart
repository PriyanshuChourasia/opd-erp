import 'package:flutter/material.dart';

import '../core/theme/tokens.dart';

/// App-wide theme built entirely from shared tokens.
///
/// The same color, type, and spacing tokens are used on Android and iOS. The
/// theme here focuses on the Material 3 surface because the navigation shell
/// still uses Material widgets on Android. iOS presentation is handled by
/// the adaptive navigation and dialog helpers rather than a separate
/// Cupertino theme.
class AppTheme {
  AppTheme._();

  static ThemeData light() {
    final colorScheme = AppColors.colorScheme();

    return ThemeData(
      useMaterial3: true,
      colorScheme: colorScheme,
      scaffoldBackgroundColor: AppColors.surfaceBackground,
      appBarTheme: AppBarTheme(
        elevation: 0,
        backgroundColor: Colors.transparent,
        scrolledUnderElevation: 0,
        centerTitle: false,
        systemOverlayStyle: SystemUiOverlayStyle(
          statusBarColor: Colors.transparent,
          statusBarIconBrightness: Brightness.dark,
          statusBarBrightness: Brightness.light,
          systemNavigationBarColor: AppColors.surfaceCard,
          systemNavigationBarIconBrightness: Brightness.dark,
        ),
      ),
      cardTheme: CardThemeData(
        elevation: 0,
        color: AppColors.surfaceCard,
        margin: EdgeInsets.zero,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(AppSpacing.cardRadius),
        ),
      ),
      iconTheme: IconThemeData(
        color: AppColors.neutral40,
        size: 22,
      ),
      textTheme: _textTheme(),
      bottomSheetTheme: const BottomSheetThemeData(
        backgroundColor: AppColors.surfaceCard,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.vertical(top: Radius.circular(20)),
        ),
      ),
      dividerTheme: DividerThemeData(
        color: AppColors.neutral90,
        thickness: 1,
        space: 1,
      ),
      extensions: const [
        _ThemeTokens(),
      ],
    );
  }

  static ThemeData dark() {
    // Start from light tokens, then recast into a dark surface.
    final colorScheme = ColorScheme.dark(
      primary: AppColors.brandPrimary,
      onPrimary: AppColors.surfaceCard,
      primaryContainer: AppColors.brandPrimaryDark,
      onPrimaryContainer: AppColors.brandPrimaryLight,
      secondary: AppColors.brandPrimary,
      onSecondary: AppColors.surfaceCard,
      tertiary: AppColors.statusInfo,
      onTertiary: AppColors.surfaceCard,
      error: AppColors.statusUrgent,
      onError: AppColors.surfaceCard,
      surface: const Color(0xFF0F172A),
      onSurface: AppColors.neutral10,
      onSurfaceVariant: AppColors.neutral30,
      outline: AppColors.neutral70,
      outlineVariant: AppColors.neutral60,
    );

    return ThemeData(
      useMaterial3: true,
      colorScheme: colorScheme,
      scaffoldBackgroundColor: colorScheme.surface,
      appBarTheme: AppBarTheme(
        elevation: 0,
        backgroundColor: Colors.transparent,
        scrolledUnderElevation: 0,
        centerTitle: false,
        systemOverlayStyle: SystemUiOverlayStyle(
          statusBarColor: Colors.transparent,
          statusBarIconBrightness: Brightness.light,
          statusBarBrightness: Brightness.dark,
          systemNavigationBarColor: const Color(0xFF0B1120),
          systemNavigationBarIconBrightness: Brightness.light,
        ),
      ),
      cardTheme: CardThemeData(
        elevation: 0,
        color: const Color(0xFF1E293B),
        margin: EdgeInsets.zero,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(AppSpacing.cardRadius),
        ),
      ),
      textTheme: _textTheme(),
      bottomSheetTheme: const BottomSheetThemeData(
        backgroundColor: Color(0xFF1E293B),
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.vertical(top: Radius.circular(20)),
        ),
      ),
      extensions: const [
        _ThemeTokens(),
      ],
    );
  }

  static TextTheme _textTheme() {
    final surface = AppColors.neutral20;
    final muted = AppColors.neutral50;
    final mutedSmaller = AppColors.neutral60;

    return TextTheme(
      displayLarge: AppTypography.displayLarge.copyWith(color: surface),
      displayMedium: AppTypography.displayMedium.copyWith(color: surface),
      displaySmall: AppTypography.displaySmall.copyWith(color: surface),
      headlineLarge: AppTypography.headlineLarge.copyWith(color: surface),
      headlineMedium: AppTypography.headlineMedium.copyWith(color: surface),
      headlineSmall: AppTypography.headlineSmall.copyWith(color: surface),
      titleLarge: AppTypography.titleLarge.copyWith(color: surface),
      titleMedium: AppTypography.titleMedium.copyWith(color: surface),
      titleSmall: AppTypography.titleSmall.copyWith(color: surface),
      bodyLarge: AppTypography.bodyLarge.copyWith(color: surface),
      bodyMedium: AppTypography.bodyMedium.copyWith(color: surface),
      bodySmall: AppTypography.bodySmall.copyWith(color: mutedSmaller),
      labelLarge: AppTypography.labelLarge.copyWith(color: surface),
      labelMedium: AppTypography.labelMedium.copyWith(color: muted),
      labelSmall: AppTypography.labelSmall,
    );
  }
}

class _ThemeTokens extends ThemeExtension<_ThemeTokens> {
  const _ThemeTokens();

  @override
  Widget build(BuildContext context) {
    return const SizedBox.shrink();
  }
}
