import 'package:flutter/material.dart';

import '../../core/theme/colors.dart';
import '../../shared/widgets/status_chip.dart';

/// Shared dashboard data model.
///
/// This keeps business content and status semantics in one place. The screen
/// and widgets consume this model; platform differences stay in the
/// presentation layer only.
class DashboardModel {
  const DashboardModel({
    required this.attentionTitle,
    required this.attentionItems,
    required this.glances,
    required this.todayAppointments,
    required this.pendingPatients,
    required this.loading,
    required this.error,
  });

  final String attentionTitle;
  final List<DashboardAttentionItem> attentionItems;
  final List<DashboardGlance> glances;
  final List<DashboardAppointment> todayAppointments;
  final List<DashboardPatientSummary> pendingPatients;
  final bool loading;
  final String? error;

  static DashboardModel sample() {
    return const DashboardModel(
      attentionTitle: 'Needs attention',
      attentionItems: [
        DashboardAttentionItem(
          headline: 'Lab results ready',
          detail: '3 reports require review.',
          chip: StatusChip(
            label: 'Review',
            style: StatusChipStyle.tonal,
            color: AppColors.statusAttention,
          ),
          trailing: null,
          arrow: null,
        ),
        DashboardAttentionItem(
          headline: 'Admission pending',
          detail: 'Room 4, bed 12 awaiting assignment.',
          chip: StatusChip(
            label: 'Pending',
            style: StatusChipStyle.filled,
            color: AppColors.brandPrimary,
          ),
          trailing: null,
          arrow: null,
        ),
      ],
      glances: [
        DashboardGlance(
          title: 'Patients today',
          value: '18',
          subtitle: 'On the schedule',
          icon: Icons.people_outline,
          statusChip: StatusChip(
            label: 'On schedule',
            style: StatusChipStyle.tonal,
            color: AppColors.statusStable,
          ),
        ),
        DashboardGlance(
          title: 'Pending tasks',
          value: '7',
          subtitle: 'Tasks awaiting your action',
          icon: Icons.assignment_outlined,
          statusChip: StatusChip(
            label: '7 open',
            style: StatusChipStyle.tonal,
            color: AppColors.statusAttention,
          ),
        ),
        DashboardGlance(
          title: 'Reports due',
          value: '4',
          subtitle: 'Results awaiting review',
          icon: Icons.analytics_outlined,
          statusChip: StatusChip(
            label: 'Awaiting',
            style: StatusChipStyle.tonal,
            color: AppColors.statusInfo,
          ),
        ),
        DashboardGlance(
          title: 'Next patient',
          value: '09:40',
          subtitle: '14 min from now',
          icon: Icons.access_time_outlined,
          statusChip: StatusChip(
            label: 'Soon',
            style: StatusChipStyle.tonal,
            color: AppColors.brandPrimary,
          ),
        ),
      ],
      todayAppointments: [
        DashboardAppointment(
          title: 'Maya Chen',
          subtitle: 'Follow-up: hypertension review',
          time: '09:00',
          statusChip: StatusChip(
            label: 'Confirmed',
            style: StatusChipStyle.tonal,
            color: AppColors.statusStable,
          ),
          meta: [
            _MetaRow(
              label: 'Room',
              value: '3A',
            ),
            _MetaRow(
              label: 'Type',
              value: 'Consultation',
            ),
          ],
        ),
        DashboardAppointment(
          title: 'Daniel Osei',
          subtitle: 'New patient intake',
          time: '09:40',
          statusChip: StatusChip(
            label: 'Confirmed',
            style: StatusChipStyle.tonal,
            color: AppColors.statusStable,
          ),
          meta: [
            _MetaRow(
              label: 'Room',
              value: '4B',
            ),
            _MetaRow(
              label: 'Type',
              value: 'Intake',
            ),
          ],
        ),
        DashboardAppointment(
          title: 'Aisha Rahman',
          subtitle: 'Post-op review',
          time: '10:30',
          statusChip: StatusChip(
            label: 'Confirmed',
            style: StatusChipStyle.tonal,
            color: AppColors.statusStable,
          ),
          meta: [
            _MetaRow(
              label: 'Room',
              value: '2C',
            ),
            _MetaRow(
              label: 'Type',
              value: 'Review',
            ),
          ],
        ),
      ],
      pendingPatients: [
        DashboardPatientSummary(
          name: 'Liam Nguyen',
          role: 'Admitted',
          updated: '2h ago',
          statusChip: StatusChip(
            label: 'Admitted',
            style: StatusChipStyle.tonal,
            color: AppColors.brandPrimary,
          ),
        ),
        DashboardPatientSummary(
          name: 'Sophia Müller',
          role: 'Observation',
          updated: '1h ago',
          statusChip: StatusChip(
            label: 'Observing',
            style: StatusChipStyle.tonal,
            color: AppColors.statusInfo,
          ),
        ),
        DashboardPatientSummary(
          name: 'Noah Kim',
          role: 'Discharge pending',
          updated: '30m ago',
          statusChip: StatusChip(
            label: 'Awaiting',
            style: StatusChipStyle.tonal,
            color: AppColors.statusAttention,
          ),
        ),
      ],
      loading: false,
      error: null,
    );
  }
}

class DashboardAttentionItem {
  final String headline;
  final String detail;
  final StatusChip? chip;
  final Widget? trailing;
  final Widget? arrow;

  const DashboardAttentionItem({
    required this.headline,
    required this.detail,
    this.chip,
    this.trailing,
    this.arrow,
  });
}

class DashboardGlance {
  final String title;
  final String value;
  final String? subtitle;
  final IconData icon;
  final StatusChip? statusChip;

  const DashboardGlance({
    required this.title,
    required this.value,
    this.subtitle,
    required this.icon,
    this.statusChip,
  });
}

class DashboardAppointment {
  final String title;
  final String? subtitle;
  final String? time;
  final StatusChip? statusChip;
  final List<_MetaRow>? meta;

  const DashboardAppointment({
    required this.title,
    this.subtitle,
    this.time,
    this.statusChip,
    this.meta,
  });
}

class DashboardPatientSummary {
  final String name;
  final String role;
  final String updated;
  final StatusChip? statusChip;

  const DashboardPatientSummary({
    required this.name,
    required this.role,
    required this.updated,
    this.statusChip,
  });
}

class _MetaRow extends StatelessWidget {
  final String label;
  final String value;

  const _MetaRow({
    required this.label,
    required this.value,
  });

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(top: 4),
      child: Row(
        children: [
          Text(
            label,
            style: const TextStyle(
              fontSize: 12,
              color: AppColors.neutral50,
            ),
          ),
          const SizedBox(width: 4),
          Text(
            value,
            style: const TextStyle(
              fontSize: 12,
              fontWeight: FontWeight.w500,
              color: AppColors.neutral30,
            ),
          ),
        ],
      ),
    );
  }
}
