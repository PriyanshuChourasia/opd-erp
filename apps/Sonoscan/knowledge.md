# Project knowledge

## What this is
- `sonoscan` — a Flutter mobile app (counter starter scaffold) with iOS, Android, macOS, and Linux targets.
- Root package: `sonoscan`, Dart SDK `^3.10.7`, Flutter SDK.
- Entry point: `lib/main.dart` — `MyApp` + `MyHomePage` counter widget.
- Smoke test: `test/widget_test.dart` — pumps `MyApp`, taps the add icon, asserts counter state.

## Where key code lives
- App entry / widgets: `lib/` (currently just `lib/main.dart`).
- Targets/config: `android/`, `ios/`, `macos/`, `linux/`, `web/` if added later.
- Lints/analysis: `analysis_options.yaml` (uses `package:flutter_lints/flutter.yaml`).

## Commands
- Install deps: `flutter pub get`
- Run app (attached device/emulator): `flutter run`
- Tests: `flutter test` (default runner includes `test/widget_test.dart`; to run a single test use `flutter test test/widget_test.dart`).
- Lint/analyze: `flutter analyze`
- Format: `flutter format .` (or `dart format .`)
- Build APK: `flutter build apk` — Build iOS: `flutter build ios` (requires macOS/Apple signing setup).
- Update deps/see outdated: `flutter pub upgrade --major-versions` / `flutter pub outdated`.

## Conventions & gotchas
- This is a near-empty Flutter starter app; anything beyond the counter scaffold will need new files under `lib/`.
- No assets/fonts declared yet in `pubspec.yaml`; uncomment the `assets:` / `fonts:` sections when needed.
- `analysis_options.yaml` includes `flutter_lints`; add custom lint rules under `linter.rules` if desired.
- Test file imports `package:sonoscan/main.dart`, so widget tests depend on the app's root widget staying importable.
- Hot reload preserves state; hot restart resets it — relevant when iterating on `setState`-driven widgets.
