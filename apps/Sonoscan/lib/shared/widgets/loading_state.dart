import 'package:flutter/material.dart';

import '../../core/theme/colors.dart';
import '../../core/theme/typography.dart';
import '../../core/theme/spacing.dart';
import 'app_card.dart';

/// A reusable loading representation for dashboard sections.
///
/// Two variants are provided:
///
/// * [LoadingState.dots] for acting as in-place loading within a section.
/// * [LoadingState.skeleton] for simulating content area loading UI.
///
/// Both keep the dashboard visually calm and avoid abrupt spinner-only views.
class LoadingState extends StatelessWidget {
  const LoadingState({
    super.key,
    this.variant = LoadingStateVariant.dots,
    this.message,
    this.padding = const EdgeInsets.symmetric(
      vertical: AppSpacing.p32,
    ),
    this.curve = Curves.easeInOut,
    this.duration = const Duration(milliseconds: 900),
  });

  final LoadingStateVariant variant;
  final String? message;
  final EdgeInsetsGeometry padding;
  final Curve curve;
  final Duration duration;

  @override
  Widget build(BuildContext context) {
    switch (variant) {
      case LoadingStateVariant.dots:
        return _dots(context);
      case LoadingStateVariant.skeleton:
        return _skeleton(context);
    }
  }

  Widget _dots(BuildContext context) {
    return Padding(
      padding: padding,
      child: DefaultTextStyle.merge(
        style: AppTypography.bodyMedium.copyWith(
          color: AppColors.neutral50,
        ),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                _pulse(context, delay: 0),
                const SizedBox(width: AppSpacing.sm),
                _pulse(context, delay: 150),
                const SizedBox(width: AppSpacing.sm),
                _pulse(context, delay: 300),
              ],
            ),
            if (message != null) ...[
              const SizedBox(height: AppSpacing.md),
              Text(
                message!,
                style: AppTypography.bodyMedium.copyWith(
                  color: AppColors.neutral50,
                ),
              ),
            ],
          ],
        ),
      ),
    );
  }

  Widget _pulse(BuildContext context, {required int delay}) {
    return TweenAnimationBuilder<double>(
      tween: Tween(begin: 0.45, end: 1.0),
      duration: duration,
      curve: curve,
      builder: (context, value, child) {
        return Container(
          width: 12,
          height: 12,
          decoration: BoxDecoration(
            color: AppColors.brandPrimary.withOpacity(value * 0.55),
            shape: BoxShape.circle,
          ),
        );
      },
      reverseDuration: duration ~/ 2,
    );
  }



  Widget _skeleton(BuildContext context) {
    return const SkeletonCard();
  }
}

class SkeletonCard extends StatefulWidget {
  const SkeletonCard({super.key});

  @override
  State<SkeletonCard> createState() => _SkeletonCardState();
}

class _SkeletonCardState extends State<SkeletonCard>
    with SingleTickerProviderStateMixin {
  late final AnimationController _controller;

  @override
  void initState() {
    super.initState();
    _controller = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 1400),
    )..repeat();
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return AnimatedBuilder(
      animation: _controller,
      builder: (context, child) {
        final phase = (_controller.value * 4).floor() % 4;
        return AppCard(
          padding: const EdgeInsets.symmetric(
            horizontal: AppSpacing.lg,
            vertical: AppSpacing.md,
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: List.generate(4, (i) {
              final alpha = _alphaFor(i, phase);
              return Padding(
                padding: const EdgeInsets.only(bottom: AppSpacing.sm),
                child: Row(
                  children: [
                    _skeletonRect(
                      width: 48,
                      height: 10,
                      alpha: alpha,
                    ),
                    const SizedBox(width: AppSpacing.sm),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          _skeletonRect(
                            width: 120,
                            height: 14,
                            alpha: alpha,
                          ),
                          const SizedBox(height: AppSpacing.xs),
                          _skeletonRect(
                            width: 180,
                            height: 10,
                            alpha: alpha,
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              );
            }),
          ),
        );
      },
    );
  }

  double _alphaFor(int index, int phase) {
    final shifted = (index + phase) % 4;
    final key = shifted / 4.0;
    return 0.38 + (key * 0.35);
  }

  Widget _skeletonRect({required double width, required double height, required double alpha}) {
    return Container(
      width: width,
      height: height,
      decoration: BoxDecoration(
        color: AppColors.neutral20.withOpacity(alpha),
        borderRadius: BorderRadius.circular(6),
      ),
    );
  }
}

enum LoadingStateVariant { dots, skeleton }
