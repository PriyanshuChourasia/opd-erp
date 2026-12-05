import 'package:flutter/material.dart';

/// Shared app color system.
///
/// This is the single source of truth for the Doctor ERP brand palette.
/// Both Android and iOS consume the same tokens so the brand identity is
/// consistent across platforms while platform micro-interactions may differ.
class AppColors {
  AppColors._();

  // ---------------------------------------------------------------------------
  // Brand
  // ---------------------------------------------------------------------------

  static const brandPrimary = Color(0xFF2F5DD6);
  static const brandPrimaryLight = Color(0xFFEBF1FB);
  static const brandPrimaryDark = Color(0xFF1C3F9B);

  // ---------------------------------------------------------------------------
  // Surfaces
  // ---------------------------------------------------------------------------

  static const surfaceBackground = Color(0xFFFAFBFD);
  static const surfaceCard = Colors.white;
  static const surfaceElevated = Color(0xFFFFFFFF);

  // ---------------------------------------------------------------------------
  // Neutrals
  // ---------------------------------------------------------------------------

  static const neutral10 = Color(0xFF111827);
  static const neutral20 = Color(0xFF1F2937);
  static const neutral30 = Color(0xFF374151);
  static const neutral40 = Color(0xFF525560);
  static const neutral50 = Color(0xFF6B7280);
  static const neutral60 = Color(0xFF9CA3AF);
  static const neutral70 = Color(0xFFC4C9D2);
  static const neutral80 = Color(0xFFE5E7EB);
  static const neutral90 = Color(0xFFF3F4F6);

  // ---------------------------------------------------------------------------
  // Status semantics
  //
  // These are reserved for meaning, not decoration. A status color always
  // accompanies a label or icon so meaning does not depend on color alone.
  // ---------------------------------------------------------------------------

  static const statusUrgent = Color(0xFFB3261E);
  static const statusUrgentLight = Color(0xFFFDE7E5);

  static const statusAttention = Color(0xFFB2540A);
  static const statusAttentionLight = Color(0xFFFFF1E3);

  static const statusStable = Color(0xFF15803D);
  static const statusStableLight = Color(0xFFE7F6EC);

  static const statusInfo = Color(0xFF1D4ED8);
  static const statusInfoLight = Color(0xFFE7F0FF);

  static const statusMuted = Color(0xFF6B7280);
  static const statusMutedLight = Color(0xFFF3F4F6);

  // ---------------------------------------------------------------------------
  // Helpers
  // ---------------------------------------------------------------------------

  static ColorScheme colorScheme() {
    return ColorScheme.light(
      primary: brandPrimary,
      onPrimary: Colors.white,
      primaryContainer: brandPrimaryLight,
      onPrimaryContainer: brandPrimaryDark,
      secondary: brandPrimary,
      onSecondary: Colors.white,
      secondaryContainer: brandPrimaryLight,
      onSecondaryContainer: brandPrimaryDark,
      tertiary: statusInfo,
      onTertiary: Colors.white,
      tertiaryContainer: statusInfoLight,
      onTertiaryContainer: statusInfo,
      error: statusUrgent,
      onError: Colors.white,
      errorContainer: statusUrgentLight,
      onErrorContainer: statusUrgent,
      surface: surfaceBackground,
      onSurface: neutral20,
      onSurfaceVariant: neutral40,
      outline: neutral80,
      outlineVariant: neutral90,
      surfaceContainerHighest: neutral90,
    );
  }
}
