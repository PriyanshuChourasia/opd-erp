import 'package:flutter/cupertino.dart';
import 'package:flutter/material.dart';

import '../../core/theme/colors.dart';
import '../../core/theme/spacing.dart';
import '../../core/platform/platform_ui.dart';
import '../../app/routes.dart';

/// Adaptive bottom navigation shell.
///
/// Destinations are shared between platforms. The presentation adapts:
///
/// * iOS: Cupertino-style tab bar flavor and iOS-friendly tap/selection
///   semantics.
/// * Android: Material-style bottom navigation flavor with system-bar-safe
///   padding.
///
/// The shell does not own app state; the consumer reacts to
/// [onDestinationSelected] for any further routing.
class AdaptiveBottomNavigation extends StatelessWidget {
  const AdaptiveBottomNavigation({
    super.key,
    required this.items,
    required this.selectedId,
    required this.onDestinationSelected,
    this.elevation = 0,
  });

  final List<NavItem> items;
  final String selectedId;
  final ValueChanged<String> onDestinationSelected;
  final double elevation;

  @override
  Widget build(BuildContext context) {
    if (PlatformUI.isIOS) {
      return _CupertinoTabBar(items: items, selectedId: selectedId);
    }

    return _MaterialBottomNavigationBar(
      items: items,
      selectedId: selectedId,
      onDestinationSelected: onDestinationSelected,
      elevation: elevation,
    );
  }
}

class _MaterialBottomNavigationBar extends StatelessWidget {
  final List<NavItem> items;
  final String selectedId;
  final ValueChanged<String> onDestinationSelected;
  final double elevation;

  const _MaterialBottomNavigationBar({
    required this.items,
    required this.selectedId,
    required this.onDestinationSelected,
    required this.elevation,
  });

  @override
  Widget build(BuildContext context) {
    final colorScheme = Theme.of(context).colorScheme;

    return Material(
      elevation: elevation,
      color: colorScheme.surface,
      child: Container(
        decoration: BoxDecoration(
          border: Border(
            top: BorderSide(
              color: colorScheme.outlineVariant,
              width: 1,
            ),
          ),
        ),
        child: SizedBox(
          height: 56,
          child: Padding(
            padding: const EdgeInsets.symmetric(
              horizontal: AppSpacing.lg,
              vertical: AppSpacing.sm,
            ),
            child: Row(
              children: items.map((item) {
                final selected = item.id == selectedId;
                return _MaterialNavButton(
                  item: item,
                  selected: selected,
                  colorScheme: colorScheme,
                  onTap: () => onDestinationSelected(item.id),
                );
              }).toList(),
            ),
          ),
        ),
      ),
    );
  }
}

class _MaterialNavButton extends StatelessWidget {
  final NavItem item;
  final bool selected;
  final ColorScheme colorScheme;
  final VoidCallback onTap;

  const _MaterialNavButton({
    required this.item,
    required this.selected,
    required this.colorScheme,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    final activeColor = item.foregroundColor ??
        colorScheme.primary;
    final inactiveColor = colorScheme.onSurfaceVariant;

    Widget icon = Icon(
      selected ? item.activeIcon : item.icon,
      size: 24,
      color: selected ? activeColor : inactiveColor,
    );

    Widget label = Text(
      item.label,
      style: TextStyle(
        fontSize: 12,
        fontWeight: selected ? FontWeight.w600 : FontWeight.w500,
        color: selected ? activeColor : inactiveColor,
      ),
    );

    Widget child = Column(
      mainAxisSize: MainAxisSize.min,
      children: [
        icon,
        const SizedBox(height: 2),
        label,
      ],
    );

    if (selected) {
      child = Padding(
        padding: const EdgeInsets.symmetric(horizontal: AppSpacing.xs),
        child: child,
      );
    }

    return InkWell(
      onTap: onTap,
      splashColor: colorScheme.primary.withOpacity(0.14),
      highlightColor: colorScheme.primary.withOpacity(0.12),
      borderRadius: BorderRadius.circular(AppSpacing.radiusMd),
      child: Semantics(
        selected: selected,
        label: 'Navigate to ${item.label} ${selected ? '. Currently selected' : ''}',
        child: child,
      ),
    );
  }
}

class _CupertinoTabBar extends StatelessWidget {
  final List<NavItem> items;
  final String selectedId;

  const _CupertinoTabBar({
    required this.items,
    required this.selectedId,
  });

  @override
  Widget build(BuildContext context) {
    final safeArea = SafeArea(
      top: false,
      child: Container(
        decoration: BoxDecoration(
          color: AppColors.surfaceBackground,
          border: Border(
            top: BorderSide(
              color: AppColors.neutral90.withOpacity(0.6),
              width: 0.5,
            ),
          ),
        ),
        child: SizedBox(
          height: 44,
          child: Padding(
            padding: const EdgeInsets.symmetric(
              horizontal: AppSpacing.md,
              vertical: AppSpacing.xs,
            ),
            child: Row(
              children: items.map((item) {
                final selected = item.id == selectedId;
                final activeColor = item.foregroundColor ??
                    AppColors.brandPrimary;
                final inactiveColor = AppColors.neutral50;

                final icon = Icon(
                  selected ? item.activeIcon : item.icon,
                  size: 22,
                  color: selected ? activeColor : inactiveColor,
                );

                return Expanded(
                  child: GestureDetector(
                    onTap: () {},
                    behavior: HitTestBehavior.opaque,
                    child: Semantics(
                      selected: selected,
                      label: 'Navigate to ${item.label} ${selected ? '. Currently selected' : ''}',
                      child: Column(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          icon,
                          const SizedBox(height: 2),
                          Text(
                            item.label,
                            style: TextStyle(
                              fontSize: 10,
                              color: selected ? activeColor : inactiveColor,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                );
              }).toList(),
            ),
          ),
        ),
      ),
    );

    return safeArea;
  }
}
