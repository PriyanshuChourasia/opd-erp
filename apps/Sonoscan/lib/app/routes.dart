/// Shared route identifiers for the app.
///
/// The navigation shell and the router use the same identifiers, so
/// destination traversal is deterministic on both Android and iOS without
/// depending on an external router package.
class AppRoutes {
  AppRoutes._();

  static const dashboard = 'dashboard';
  static const patients = 'patients';
  static const appointments = 'appointments';
  static const schedule = 'schedule';
  static const more = 'more';

  static const all = [
    dashboard,
    patients,
    appointments,
    schedule,
    more,
  ];
}

/// Shared navigation item model for the adaptive bottom nav.
///
/// The destinations are shared between Android and iOS. Only the presentation
/// layer differentiates platform flavor.
class NavItem {
  const NavItem({
    required this.id,
    required this.label,
    required this.icon,
    required this.activeIcon,
    this.foregroundColor,
    this.backgroundColor,
  });

  final String id;
  final String label;
  final IconData icon;
  final IconData activeIcon;
  final Color? foregroundColor;
  final Color? backgroundColor;
}
