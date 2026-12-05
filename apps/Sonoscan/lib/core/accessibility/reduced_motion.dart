import 'package:flutter/material.dart';

/// Reduced-motion awareness shared by the app.
///
/// The dashboard uses deliberate motion, but meaningful motion should never
/// block access to information. This helper exposes the platform / system
/// reduced-motion preference so animations can degrade gracefully.
class ReducedMotion {
  ReducedMotion._();

  /// Whether the platform accessibility setting indicates reduced motion.
  static bool get prefersReducedMotion {
    try {
      final accessibilityFeatures = MediaQuery.accessibilityFeaturesOf(
        WidgetsBinding.instance.rootElement!.renderBox!.window,
      );
      final accessibleNavigation = accessibilityFeatures.accessibleNavigation;
      if (accessibleNavigation != null && accessibleNavigation) {
        return true;
      }
    } catch (_) {
      // Fall back to a safe conservative default on older toolchains.
    }

    return false;
  }
}
