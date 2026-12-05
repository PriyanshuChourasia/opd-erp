import 'package:flutter/material.dart';

/// Shared spacing, sizing and corner tokens for the Doctor ERP dashboard.
///
/// A single spacing scale keeps the dashboard and cards consistent across
/// Android and iOS without per-platform guesswork. Only interactive behavior
/// and inset handling differ by platform.
class AppSpacing {
  AppSpacing._();

  // ---------------------------------------------------------------------------
  // Spacing scale
  // ---------------------------------------------------------------------------

  // 4-step base scale makes minor adjustments fine and major rhythm obvious.
  static const xs = 4.0;
  static const sm = 8.0;
  static const md = 12.0;
  static const lg = 16.0;
  static const xl = 20.0;
  static const xxl = 24.0;
  static const p32 = 32.0;
  static const p40 = 40.0;
  static const p48 = 48.0;

  // ---------------------------------------------------------------------------
  // Default card and list values
  // ---------------------------------------------------------------------------

  static const cardPaddingX = lg;
  static const cardPaddingY = md;
  static const cardRadius = 16.0;
  static const cardElevation = 0.0;

  static const sectionGap = lg;
  static const itemGap = md;

  // Thumb-friendly tap targets
  static const minTapHeight = 44.0;
  static const minTapWidth = 44.0;

  // ---------------------------------------------------------------------------
  // Layout max widths
  // ---------------------------------------------------------------------------

  // Content does not run edge-to-edge visually on very wide screens.
  static const contentMaxWidth = 1200.0;

  // Single-column mobile by default; two columns can start above ~640.
  static const twoColumnMinWidth = 640.0;

  // ---------------------------------------------------------------------------
  // Corner radii
  // ---------------------------------------------------------------------------

  static const radiusXs = 6.0;
  static const radiusSm = 10.0;
  static const radiusMd = 12.0;
  static const radiusLg = 16.0;
  static const radiusXl = 20.0;
  static const radiusPill = 999.0;
}
