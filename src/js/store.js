/* ==========================================================================
   HealthWatch NE — Persistent State Store (localStorage + Live Telemetry)
   ========================================================================== */

(function (global) {
  'use strict';

  var STORAGE_KEY = 'healthwatch_ne_state_v1';

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function loadInitialState() {
    var data = global.HealthWatchData;
    var defaultState = {
      alerts: clone(data.INITIAL_ALERTS),
      activity: clone(data.INITIAL_ACTIVITY),
      extraCases: 0,
      extraResolved: 0
    };

    try {
      var saved = global.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        var parsed = JSON.parse(saved);
        if (parsed && Array.isArray(parsed.alerts) && Array.isArray(parsed.activity)) {
          return parsed;
        }
      }
    } catch (err) {
      // Fallback safely when localStorage is restricted
    }

    return defaultState;
  }

  var state = loadInitialState();

  function saveState() {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      // Ignore storage quota errors gracefully
    }
  }

  function getStateNameForDistrict(district) {
    var map = {
      'East Khasi Hills': 'Meghalaya',
      'West Garo Hills': 'Meghalaya',
      'Dimapur': 'Nagaland',
      'Imphal East': 'Manipur',
      'Aizawl': 'Mizoram'
    };
    return map[district] || 'Northeast India';
  }

  function findVillageIndex(villageName, district) {
    var villages = global.HealthWatchData.VILLAGES;
    var needle = (villageName || '').toLowerCase();
    for (var i = 0; i < villages.length; i++) {
      if (villages[i].name.toLowerCase() === needle) return i;
    }
    for (var j = 0; j < villages.length; j++) {
      if (villages[j].district === district) return j;
    }
    return 0;
  }

  function getAlerts() {
    return state.alerts;
  }

  function getAlertById(id) {
    for (var i = 0; i < state.alerts.length; i++) {
      if (state.alerts[i].id === id) return state.alerts[i];
    }
    return null;
  }

  function getActivity() {
    return state.activity;
  }

  function getDashboardStats() {
    var base = global.HealthWatchData.BASE_STATS;
    var initialActiveCount = global.HealthWatchData.INITIAL_ALERTS.filter(function (a) {
      return a.status === 'Active';
    }).length;
    var currentActiveCount = state.alerts.filter(function (a) {
      return a.status === 'Active';
    }).length;

    var activeDelta = currentActiveCount - initialActiveCount;

    return {
      villagesMonitored: base.villagesMonitored,
      activeAlerts: Math.max(0, base.baselineActiveAlerts + activeDelta),
      casesThisWeek: base.baselineCasesThisWeek + (state.extraCases || 0),
      resolvedCases: base.baselineResolvedCases + (state.extraResolved || 0)
    };
  }

  function addReport(formData) {
    var refNum = Math.floor(1000 + Math.random() * 9000);
    var refId = 'RPT-' + refNum;
    var alertId = 'ALT-' + refNum;
    var casesNum = parseInt(formData.cases, 10) || 1;
    var stateName = getStateNameForDistrict(formData.district);

    var newAlert = {
      id: alertId,
      refId: refId,
      village: formData.village,
      villageIndex: findVillageIndex(formData.village, formData.district),
      district: formData.district,
      state: stateName,
      disease: formData.disease,
      severity: formData.severity,
      cases: casesNum,
      date: formData.date,
      status: 'Active',
      reporter: formData.name + ' (' + formData.role + ')',
      desc: formData.description,
      action: 'Report logged under ' + refId + '. Automated triage dispatched to ' + formData.district + ' Rapid Response Unit.'
    };

    state.alerts.unshift(newAlert);
    state.extraCases = (state.extraCases || 0) + casesNum;

    var actType = formData.severity === 'High' ? 'high' : (formData.severity === 'Medium' ? 'warning' : 'action');
    var actBadge = formData.severity === 'High' ? 'High Alert' : (formData.severity === 'Medium' ? 'Warning' : 'New Report');

    state.activity.unshift({
      id: 'ACT-' + Date.now(),
      type: actType,
      title: 'New ' + formData.disease + ' alert submitted for ' + formData.village,
      detail: formData.district + ', ' + stateName + ' · ' + casesNum + ' case(s) reported by ' + formData.name + ' (' + refId + ').',
      timestamp: 'Just now',
      badge: actBadge
    });

    if (state.activity.length > 10) {
      state.activity = state.activity.slice(0, 10);
    }

    saveState();
    return { refId: refId, alert: newAlert };
  }

  function toggleAlertStatus(alertId) {
    var alert = getAlertById(alertId);
    if (!alert) return null;

    var wasActive = alert.status === 'Active';
    alert.status = wasActive ? 'Resolved' : 'Active';

    if (wasActive) {
      state.extraResolved = (state.extraResolved || 0) + (alert.cases || 1);
      state.activity.unshift({
        id: 'ACT-' + Date.now(),
        type: 'resolved',
        title: alert.disease + ' alert resolved in ' + alert.village,
        detail: alert.district + ', ' + alert.state + ' · Marked contained (' + alert.id + ').',
        timestamp: 'Just now',
        badge: 'Resolved'
      });
    } else {
      state.extraResolved = Math.max(0, (state.extraResolved || 0) - (alert.cases || 1));
      state.activity.unshift({
        id: 'ACT-' + Date.now(),
        type: 'warning',
        title: alert.disease + ' alert reopened in ' + alert.village,
        detail: alert.district + ', ' + alert.state + ' · Returned to active surveillance (' + alert.id + ').',
        timestamp: 'Just now',
        badge: 'Reopened'
      });
    }

    if (state.activity.length > 10) {
      state.activity = state.activity.slice(0, 10);
    }

    saveState();
    return alert;
  }

  function resetDemoData() {
    var data = global.HealthWatchData;
    state = {
      alerts: clone(data.INITIAL_ALERTS),
      activity: clone(data.INITIAL_ACTIVITY),
      extraCases: 0,
      extraResolved: 0
    };
    saveState();
    return state;
  }

  global.HealthWatchStore = {
    getAlerts: getAlerts,
    getAlertById: getAlertById,
    getActivity: getActivity,
    getDashboardStats: getDashboardStats,
    addReport: addReport,
    toggleAlertStatus: toggleAlertStatus,
    resetDemoData: resetDemoData
  };
})(window);
