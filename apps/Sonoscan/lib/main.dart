import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import 'app/app.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();

  // Establish a consistent platform appearance for the Doctor ERP shell.
  // The app still uses Material 3 across both platforms today; the adaptive
  // widgets layer iOS-flavored presentation where it improves native feel.
  SystemChrome.setSystemUIOverlayStyle(
    const SystemUiOverlayStyle(
      statusBarColor: Colors.transparent,
      statusBarIconBrightness: Brightness.dark,
      systemNavigationBarColor: Color(0xFFFAFBFD),
      systemNavigationBarIconBrightness: Brightness.dark,
    ),
  );

  runApp(const AdaptiveApp());
}
