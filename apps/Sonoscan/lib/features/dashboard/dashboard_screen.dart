import 'package:flutter/material.dart';

import '../../core/accessibility/reduced_motion.dart';
import '../../core/theme/colors.dart';
import '../../core/theme/spacing.dart';
import '../../core/theme/typography.dart';
import '../../shared/widgets/app_card.dart';
import '../../shared/widgets/empty_state.dart';
import '../../shared/widgets/loading_state.dart';
import '../../shared/widgets/responsive_layout.dart';
import 'dashboard_model.dart';
import 'widgets/attention_band.dart';
import 'widgets/glance_tile.dart';
import 'widgets/appointment_card.dart';
import 'widgets/dashboard_card.dart';

/// Doctor ERP dashboard home screen.
///
/// The screen is built around a clear clinical hierarchy:
///
/// * A top attention band for the most important actionable items.
/// * A glance band of primary KPI tiles.
/// * A “Today’s appointments” list.
/// * A “Patients under my care” list.
///
/// Layout is responsive:
///
/// * Small phones default to a single column.
/// * Wider screens can break the glance band into two columns while keeping
///   the rest scannable.
///
/// Motion is deliberate and respects reduced-motion preferences.
class DoctorDashboardScreen extends StatelessWidget {
  const DoctorDashboardScreen({super.key});

  @override
  Widget build(BuildContext context) {
    // In a real app, this screen would watch a data source. For the initial
    // design implementation we use the shared sample model so the UI and
    // business content stay in sync.
    final model = DashboardModel.sample();

    if (model.loading) {
      return const _LoadingShell();
    }

    if (model.error != null) {
      return _ErrorShell(message: model.error!);
    }

    return _DashboardContent(
      model: model,
    );
  }
}

class _LoadingShell extends StatelessWidget {
  const _LoadingShell();

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.symmetric(
            horizontal: AppSpacing.lg,
            vertical: AppSpacing.md,
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: const [
              SizedBox(height: AppSpacing.lg),
              LoadingState(
                message: 'Loading dashboard…',
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _ErrorShell extends StatelessWidget {
  final String message;

  const _ErrorShell({required this.message});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.symmetric(
            horizontal: AppSpacing.lg,
            vertical: AppSpacing.lg,
          ),
          child: EmptyState(
            title: 'Could not load dashboard',
            description: message,
            variant: EmptyStateVariant.info,
            action: TextButton(
              onPressed: () {},
              child: const Text('Retry'),
            ),
          ),
        ),
      ),
    );
  }
}

class _DashboardContent extends StatelessWidget {
  final DashboardModel model;

  const _DashboardContent({required this.model});

  @override
  Widget build(BuildContext context) {
    Widget body = SingleChildScrollView(
      physics: const AlwaysScrollableScrollPhysics(),
      padding: const EdgeInsets.symmetric(
        horizontal: AppSpacing.lg,
        vertical: AppSpacing.md,
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Attention band leads the visual hierarchy.
          _animated(
            child: AttentionBand(
              title: model.attentionTitle,
              items: model.attentionItems,
              variant: model.attentionItems.isNotEmpty &&
                      model.attentionItems.any(
                        (item) =>
                            item.chip?.style.name == 'filled',
                      )
                  ? AttentionBandVariant.urgent
                  : AttentionBandVariant.attention,
              onItemTap: (index) {
                // Detail navigation for attention items would go here.
              },
            ),
          ),
          const SizedBox(height: AppSpacing.lg),

          // Glance band.
          _animated(
            child: GlanceBand(model: model),
          ),
          const SizedBox(height: AppSpacing.lg),

          // Today's appointments.
          _animated(
            child: DashboardSectionCard(
              title: "Today's appointments",
              subtitle: '${model.todayAppointments.length} scheduled',
              variant: DashboardSectionVariant.neutral,
              child: _appointmentList(
                model.todayAppointments,
                onTap: (index) {
                  // Detail navigation for appointments would go here.
                },
              ),
            ),
          ),
          const SizedBox(height: AppSpacing.lg),

          // Patients under care.
          _animated(
            child: DashboardSectionCard(
              title: 'Patients under my care',
              subtitle: '${model.pendingPatients.length} receiving attention',
              variant: DashboardSectionVariant.attention,
              child: _patientList(
                model.pendingPatients,
                onTap: (index) {
                  // Detail navigation for patients would go here.
                },
              ),
            ),
          ),
          const SizedBox(height: AppSpacing.md),
        ],
      ),
    );

    if (ReducedMotion.prefersReducedMotion) {
      return body;
    }

    return AnimatedOpacity(
      opacity: 1,
      duration: const Duration(milliseconds: 300),
      child: body,
    );
  }

  Widget _animated({
    required Widget child,
  }) {
    if (ReducedMotion.prefersReducedMotion) {
      return child;
    }

    return TweenAnimationBuilder<double>(
      tween: Tween(begin: 0.0, end: 1.0),
      duration: const Duration(milliseconds: 420),
      curve: Curves.easeOutCubic,
      builder: (context, value, child) {
        return Opacity(
          opacity: value,
          child: Transform.translate(
            offset: Offset(0, (1 - value) * 12),
            child: child,
          ),
        );
      },
      child: child,
    );
  }

  Widget _appointmentList(
    List<DashboardAppointment> items, {
    required void Function(int) onTap,
  }) {
    return Column(
      children: items.map((item) {
        return Padding(
          padding: const EdgeInsets.only(bottom: AppSpacing.sm),
          child: AppointmentCard(
            title: item.title,
            subtitle: item.subtitle,
            time: item.time,
            statusChip: item.statusChip,
            meta: item.meta,
            onTap: () => onTap(items.indexOf(item)),
            onTapHint: 'Tap ${item.title} for details',
          ),
        );
      }).toList(),
    );
  }

  Widget _patientList(
    List<DashboardPatientSummary> items, {
    required void Function(int) onTap,
  }) {
    return Column(
      children: items.map((item) {
        return Padding(
          padding: const EdgeInsets.only(bottom: AppSpacing.sm),
          child: AppCard(
            padding: const EdgeInsets.symmetric(
              horizontal: AppSpacing.md,
              vertical: AppSpacing.md,
            ),
            child: Row(
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        item.name,
                        style: AppTypography.titleMedium,
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                      ),
                      const SizedBox(height: AppSpacing.xs + 1),
                      Text(
                        item.role,
                        style: AppTypography.bodySmall,
                      ),
                      const SizedBox(height: AppSpacing.xs + 1),
                      Text(
                        'Updated ${item.updated}',
                        style: AppTypography.labelSmall,
                      ),
                    ],
                  ),
                ),
                if (item.statusChip != null)
                  Padding(
                    padding: const EdgeInsets.only(left: AppSpacing.md),
                    child: item.statusChip,
                  ),
              ],
            ),
            onTap: () => onTap(items.indexOf(item)),
            onTapHint: 'Tap ${item.name} for details',
          ),
        );
      }).toList(),
    );
  }
}

class GlanceBand extends StatelessWidget {
  final DashboardModel model;

  const GlanceBand({required this.model});

  @override
  Widget build(BuildContext context) {
    final width = MediaQuery.sizeOf(context).width;
    final twoColumns = width >= AppSpacing.twoColumnMinWidth;

    Widget tiles = ResponsiveGrid(
      children: model.glances
          .map(
            (glance) => Padding(
              padding: EdgeInsets.only(
                bottom: glance == model.glances.last
                    ? 0
                    : AppSpacing.itemGap,
              ),
              child: GlanceTile(
                title: glance.title,
                value: glance.value,
                subtitle: glance.subtitle,
                icon: Icon(glance.icon),
                statusChip: glance.statusChip,
                onTap: () {},
                onTapHint: 'Tap ${glance.title} for details',
              ),
            ),
          )
          .toList(),
    );

    if (twoColumns) {
      return DashboardSectionCard(
        title: 'Today at a glance',
        variant: DashboardSectionVariant.neutral,
        child: Wrap(
          spacing: AppSpacing.lg,
          runSpacing: AppSpacing.lg,
          children: tiles,
        ),
      );
    }

    return DashboardSectionCard(
      title: 'Today at a glance',
      variant: DashboardSectionVariant.neutral,
      child: tiles,
    );
  }
}
