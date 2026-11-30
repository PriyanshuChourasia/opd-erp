import 'package:flutter/material.dart';

import '../core/platform/platform_ui.dart';
import 'theme.dart';

/// Adaptive app entry point.
///
/// The app shares the same theme tokens, routes, and business logic across
/// Android and iOS. Only the shell selection and a few presentation
/// conventions differ by platform:
///
/// * Android uses [MaterialApp] with Material 3 theming.
/// * iOS can use [CupertinoApp] to give iOS navigation and dialogs a native
///   flavor, while still relying on shared theme tokens for brand identity.
///
/// The current implementation uses [MaterialApp] everywhere with platform-aware
/// widgets layered on top. If iOS-native shell behavior becomes a stronger
/// requirement later, the app can branch to [CupertinoApp] via platform
/// detection here without rewriting feature code.
class AdaptiveApp extends StatelessWidget {
  const AdaptiveApp({super.key});

  @override
  Widget build(BuildContext context) {
    // For now, run MaterialApp across both platforms with adaptive widgets.
    // This keeps a single code path while still honoring platform conventions
    // in navigation, dialogs, and insets.
    return MaterialApp(
      title: 'Doctor ERP',
      debugShowCheckedModeBanner: false,
      theme: AppTheme.light(),
      darkTheme: AppTheme.dark(),
      themeMode: ThemeMode.light,
      home: const HomeShell(),
    );
  }
}

class HomeShell extends StatelessWidget {
  const HomeShell({super.key});

  @override
  Widget build(BuildContext context) {
    return const _HomeShellContent();
  }
}

class _HomeShellContent extends StatelessWidget {
  const _HomeShellContent();

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      extendBodyBehindAppBar: PlatformUI.isIOS,
      appBar: _buildAppBar(context),
      body: SafeArea(
        top: PlatformUI.isAndroid,
        bottom: PlatformUI.isAndroid,
        child: const _MainBody(),
      ),
      bottomNavigationBar: const AdaptiveBottomNavigation(
        items: _navItems,
        selectedId: _NavIds.dashboard,
        onDestinationSelected: _handleDestinationSelected,
        elevation: 0,
      ),
    );
  }

  PreferredSizeWidget _buildAppBar(BuildContext context) {
    final isIOS = PlatformUI.isIOS;
    final colorScheme = Theme.of(context).colorScheme;

    if (isIOS) {
      return AppBar(
        backgroundColor: Colors.transparent,
        elevation: 0,
        centerTitle: false,
        automaticallyImplyLeading: false,
        title: _buildTitle(context, colorScheme),
        actions: [
          _buildRefreshButton(context),
          const SizedBox(width: AppSpacing.sm),
        ],
        bottom: PreferredSize(
          preferredSize: const Size.fromHeight(1),
          child: Container(
            decoration: BoxDecoration(
              color: colorScheme.outlineVariant.withOpacity(0.5),
              borderRadius: const BorderRadius.vertical(top: Radius.circular(12)),
            ),
          ),
        ),
      );
    }

    return AppBar(
      backgroundColor: Colors.transparent,
      elevation: 0,
      centerTitle: false,
      automaticallyImplyLeading: false,
      title: _buildTitle(context, colorScheme),
      actions: [
        _buildRefreshButton(context),
        const SizedBox(width: AppSpacing.sm),
      ],
    );
  }

  Widget _buildTitle(BuildContext context, ColorScheme colorScheme) {
    return Row(
      children: [
        Icon(
          Icons.local_hospital,
          color: colorScheme.primary,
          size: 24,
        ),
        const SizedBox(width: AppSpacing.sm),
        Text(
          'Clinify',
          style: Theme.of(context).textTheme.titleLarge?.copyWith(
                color: colorScheme.onSurface,
                fontWeight: FontWeight.w600,
              ),
        ),
      ],
    );
  }

  Widget _buildRefreshButton(BuildContext context) {
    return IconButton(
      icon: const Icon(Icons.auto_awesome),
      onPressed: () {},
      tooltip: 'Refresh',
    );
  }

  static const _navItems = [
    NavItem(
      id: _NavIds.dashboard,
      label: 'Home',
      icon: Icons.home_outlined,
      activeIcon: Icons.home_filled,
    ),
    NavItem(
      id: _NavIds.patients,
      label: 'Patients',
      icon: Icons.people_outlined,
      activeIcon: Icons.people_filled,
    ),
    NavItem(
      id: _NavIds.appointments,
      label: 'Appointments',
      icon: Icons.calendar_today_outlined,
      activeIcon: Icons.calendar_today,
    ),
    NavItem(
      id: _NavIds.schedule,
      label: 'Schedule',
      icon: Icons.schedule_outlined,
      activeIcon: Icons.schedule,
    ),
    NavItem(
      id: _NavIds.more,
      label: 'More',
      icon: Icons.more_horiz,
      activeIcon: Icons.more_horiz,
    ),
  ];

  static void _handleDestinationSelected(String id) {
    // Placeholder handler. A fuller router would push the appropriate screen.
    assert(
      AppRoutes.all.contains(id),
      'Unknown navigation destination: $id',
    );
  }
}

class _NavIds {
  static const dashboard = 'dashboard';
  static const patients = 'patients';
  static const appointments = 'appointments';
  static const schedule = 'schedule';
  static const more = 'more';
}
