import 'package:flutter/cupertino.dart';
import 'package:flutter/material.dart';

import 'package:flutter/foundation.dart';

/// Platform-aware UI helpers for adaptive interactions.
///
/// Shared business logic does not change by platform. These helpers let the
/// app present platform-appropriate dialogs, sheets, and transition
/// conventions without fragmenting the feature code.
class PlatformUI {
  PlatformUI._();

  static bool get isIOS => defaultTargetPlatform == TargetPlatform.iOS;
  static bool get isAndroid => defaultTargetPlatform == TargetPlatform.android;

  /// Bottom sheet that matches platform conventions.
  static Future<T?> showBottomSheet<T>({
    required BuildContext context,
    required WidgetBuilder builder,
    bool isDismissible = true,
    bool enableDrag = true,
  }) {
    if (isIOS) {
      return showCupertinoModalPopup<T>(
        context: context,
        builder: builder,
      );
    }

    return showModalBottomSheet<T>(
      context: context,
      isDismissible: isDismissible,
      enableDrag: enableDrag,
      builder: builder,
    );
  }

  /// Alert that matches platform conventions.
  static Future<T?> showAlert<T>({
    required BuildContext context,
    required Widget content,
    String? title,
    List<Widget>? actions,
  }) {
    if (isIOS) {
      return showCupertinoDialog<T>(
        context: context,
        builder: (context) => _CupertinoAlert(content: content, title: title, actions: actions),
      );
    }

    return showDialog<T>(
      context: context,
      builder: (context) => AlertDialog(
        title: title != null ? Text(title) : null,
        content: content,
        actions: actions,
      ),
    );
  }

  /// Platform-flavored page transition used by the navigation shell.
  static Widget buildPageTransition({
    required Widget child,
    required Animation<double> animation,
    required Animation<double> secondaryAnimation,
    bool reverse = false,
  }) {
    if (isIOS) {
      return SlideTransition(
        position: Tween<Offset>(
          begin: const Offset(0.05, 0),
          end: Offset.zero,
        ).animate(
          CurvedAnimation(
            parent: animation,
            curve: Curves.easeOutCubic,
          ),
        ),
        child: FadeTransition(
          opacity: Tween<double>(begin: 0.94, end: 1.0).animate(
            CurvedAnimation(
              parent: animation,
              curve: Curves.easeOutCubic,
            ),
          ),
          child: child,
        ),
      );
    }

    return SlideTransition(
      position: Tween<Offset>(
        begin: const Offset(0.025, 0),
        end: Offset.zero,
      ).animate(
        CurvedAnimation(
          parent: animation,
          curve: Curves.easeOutCubic,
        ),
      ),
      child: FadeTransition(
        opacity: Tween<double>(begin: 0.96, end: 1.0).animate(
          CurvedAnimation(
            parent: animation,
            curve: Curves.easeOutCubic,
          ),
        ),
        child: child,
      ),
    );
  }
}

class _CupertinoAlert extends StatelessWidget {
  final Widget content;
  final String? title;
  final List<Widget>? actions;

  const _CupertinoAlert({this.content, this.title, this.actions});

  @override
  Widget build(BuildContext context) {
    return CupertinoAlertDialog(
      title: title != null ? Text(title!) : null,
      content: content,
      actions: actions,
    );
  }
}
