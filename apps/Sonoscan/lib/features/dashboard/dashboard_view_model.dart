import 'package:flutter/material.dart';

import 'dashboard_model.dart';

/// UI state for the dashboard screen.
///
/// This is intentionally separate from the business model. The screen uses
/// this view model to decide loading, error, and empty states, and the
/// feature’s business content stays in [DashboardModel].
class DashboardViewModel extends ChangeNotifier {
  DashboardViewModel();

  DashboardModel _model = const DashboardModel(
    attentionTitle: '',
    attentionItems: [],
    glances: [],
    todayAppointments: [],
    pendingPatients: [],
    loading: true,
    error: null,
  );

  DashboardModel get model => _model;
  bool get loading => _model.loading;
  bool get hasError => _model.error != null;

  Future<void> refresh() async {
    // In a real ERP, this would call the data source. For now we mirror the
    // sample model so the UI and business content stay consistent.
    _model = DashboardModel.sample();
    notifyListeners();
  }

  void setModel(DashboardModel model) {
    _model = model;
    notifyListeners();
  }
}
