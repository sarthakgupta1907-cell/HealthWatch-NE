/* ==========================================================================
   HealthWatch NE — Main Application Controller
   ========================================================================== */

(function (global, document) {
  'use strict';

  var Store = global.HealthWatchStore;
  var Data = global.HealthWatchData;
  var Charts = global.HealthWatchCharts;

  var currentSort = { field: 'date', dir: 'desc' };
  var currentFilteredAlerts = [];
  var activeModalAlertId = null;
  var lastFocusedElement = null;
  var toastTimer = null;

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // -------------------------------------------------------------------------
  // TOAST NOTIFICATIONS
  // -------------------------------------------------------------------------
  function showToast(message, tone) {
    var container = document.getElementById('toast-container');
    var textEl = document.getElementById('toast-message');
    var iconEl = document.getElementById('toast-icon');
    if (!container || !textEl) return;

    textEl.textContent = message;
    if (tone === 'warning') {
      iconEl.className = 'w-5 h-5 text-amber-400 flex-shrink-0';
    } else {
      iconEl.className = 'w-5 h-5 text-emerald-400 flex-shrink-0';
    }

    container.classList.remove('opacity-0', 'translate-y-4', 'pointer-events-none');
    container.classList.add('opacity-100', 'translate-y-0');

    if (toastTimer) global.clearTimeout(toastTimer);
    toastTimer = global.setTimeout(function () {
      container.classList.add('opacity-0', 'translate-y-4', 'pointer-events-none');
      container.classList.remove('opacity-100', 'translate-y-0');
    }, 3400);
  }

  // -------------------------------------------------------------------------
  // HASH ROUTER & NAVIGATION
  // -------------------------------------------------------------------------
  var VALID_TABS = ['dashboard', 'alerts', 'villages', 'report'];

  function switchTab(targetId, skipHashUpdate) {
    if (VALID_TABS.indexOf(targetId) === -1) {
      targetId = 'dashboard';
    }

    var sections = document.querySelectorAll('.page-section');
    sections.forEach(function (sec) {
      sec.classList.remove('active');
    });

    var navButtons = document.querySelectorAll('.nav-btn');
    navButtons.forEach(function (btn) {
      btn.classList.remove('active-tab');
      btn.removeAttribute('aria-current');
    });

    var targetSection = document.getElementById('section-' + targetId);
    if (targetSection) {
      targetSection.classList.add('active');
    }

    var activeNavBtn = document.getElementById('nav-' + targetId);
    if (activeNavBtn) {
      activeNavBtn.classList.add('active-tab');
      activeNavBtn.setAttribute('aria-current', 'page');
    }

    if (!skipHashUpdate && global.location.hash !== '#' + targetId) {
      try {
        global.history.replaceState(null, '', '#' + targetId);
      } catch (err) {
        global.location.hash = targetId;
      }
    }

    global.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function toggleMobileNav() {
    var menu = document.getElementById('mobile-menu');
    var trigger = document.getElementById('mobile-menu-trigger');
    if (!menu || !trigger) return;

    var isHidden = menu.classList.contains('hidden');
    if (isHidden) {
      menu.classList.remove('hidden');
      trigger.setAttribute('aria-expanded', 'true');
    } else {
      menu.classList.add('hidden');
      trigger.setAttribute('aria-expanded', 'false');
    }
  }

  // -------------------------------------------------------------------------
  // BADGE HELPERS
  // -------------------------------------------------------------------------
  function getSeverityBadge(severity) {
    if (severity === 'High') {
      return '<span class="bg-rose-100 text-rose-800 text-xs px-2.5 py-0.5 rounded-full font-bold inline-flex items-center gap-1 whitespace-nowrap"><span class="w-1.5 h-1.5 rounded-full bg-rose-600" aria-hidden="true"></span> High</span>';
    }
    if (severity === 'Medium') {
      return '<span class="bg-amber-100 text-amber-800 text-xs px-2.5 py-0.5 rounded-full font-bold inline-flex items-center gap-1 whitespace-nowrap"><span class="w-1.5 h-1.5 rounded-full bg-amber-600" aria-hidden="true"></span> Medium</span>';
    }
    return '<span class="bg-emerald-100 text-emerald-800 text-xs px-2.5 py-0.5 rounded-full font-bold inline-flex items-center gap-1 whitespace-nowrap"><span class="w-1.5 h-1.5 rounded-full bg-emerald-600" aria-hidden="true"></span> Low</span>';
  }

  function getStatusBadge(status) {
    if (status === 'Active') {
      return '<span class="bg-sky-100 text-sky-800 text-xs px-2.5 py-0.5 rounded-full font-bold inline-flex items-center gap-1 whitespace-nowrap"><span class="w-1.5 h-1.5 rounded-full bg-sky-600" aria-hidden="true"></span> Active</span>';
    }
    return '<span class="bg-emerald-100 text-emerald-800 text-xs px-2.5 py-0.5 rounded-full font-bold inline-flex items-center gap-1 whitespace-nowrap"><span class="w-1.5 h-1.5 rounded-full bg-emerald-600" aria-hidden="true"></span> Resolved</span>';
  }

  // -------------------------------------------------------------------------
  // DASHBOARD RENDERER
  // -------------------------------------------------------------------------
  function renderDashboard() {
    var stats = Store.getDashboardStats();
    var alerts = Store.getAlerts();
    var activity = Store.getActivity();

    // Update Stat Cards
    document.getElementById('stat-villages').textContent = stats.villagesMonitored;
    document.getElementById('stat-active-alerts').textContent = stats.activeAlerts;
    document.getElementById('stat-weekly-cases').textContent = stats.casesThisWeek;
    document.getElementById('stat-resolved-cases').textContent = stats.resolvedCases;

    // Update Navbar Badge Counts
    var navCount = document.getElementById('nav-alert-count');
    var mobCount = document.getElementById('mobile-alert-count');
    if (navCount) navCount.textContent = stats.activeAlerts;
    if (mobCount) mobCount.textContent = stats.activeAlerts;

    // Render Top 3 Active Alerts on Dashboard
    var priorityListEl = document.getElementById('dashboard-priority-alerts');
    var activeAlerts = alerts.filter(function (a) {
      return a.status === 'Active';
    });
    var topThree = activeAlerts.slice(0, 3);
    if (topThree.length === 0) {
      topThree = alerts.slice(0, 3);
    }

    priorityListEl.innerHTML = topThree
      .map(function (alert) {
        var borderCls =
          alert.severity === 'High'
            ? 'border-l-rose-600'
            : alert.severity === 'Medium'
            ? 'border-l-amber-500'
            : 'border-l-emerald-500';
        var iconColor =
          alert.severity === 'High'
            ? 'text-rose-500'
            : alert.severity === 'Medium'
            ? 'text-amber-500'
            : 'text-emerald-500';
        var countPillCls =
          alert.severity === 'High'
            ? 'text-rose-700 bg-rose-50'
            : alert.severity === 'Medium'
            ? 'text-amber-700 bg-amber-50'
            : 'text-emerald-700 bg-emerald-50';

        return (
          '<div class="pro-card bg-white rounded-xl p-4 border-l-4 ' + borderCls + ' border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">' +
            '<div class="space-y-1">' +
              '<div class="flex items-center gap-2 flex-wrap">' +
                '<h3 class="font-bold text-slate-900 text-base">' + escapeHtml(alert.village) + '</h3>' +
                getSeverityBadge(alert.severity) +
                '<span class="text-xs font-semibold ' + countPillCls + ' px-2 py-0.5 rounded">' + alert.cases + ' Cases</span>' +
              '</div>' +
              '<div class="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">' +
                '<span class="font-medium text-slate-800 inline-flex items-center gap-1">' +
                  '<svg class="w-3.5 h-3.5 ' + iconColor + '" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>' +
                  'Disease: ' + escapeHtml(alert.disease) +
                '</span>' +
                '<span>District: ' + escapeHtml(alert.district) + '</span>' +
                '<span>Date: ' + escapeHtml(alert.date) + '</span>' +
              '</div>' +
            '</div>' +
            '<button onclick="HealthWatchApp.switchToAlertsAndOpen(\'' + escapeHtml(alert.id) + '\')" class="self-start sm:self-center px-3.5 py-2 rounded-lg bg-[#1e3a5f] hover:bg-[#12253f] text-white text-xs font-bold transition flex-shrink-0 cursor-pointer shadow-sm">' +
              'View Details' +
            '</button>' +
          '</div>'
        );
      })
      .join('');

    // Render Recent Activity Feed (top 5)
    var activityEl = document.getElementById('dashboard-activity-feed');
    var typeStyles = {
      high: { iconBg: 'bg-rose-100 text-rose-700', badgeCls: 'bg-rose-100 text-rose-800', iconPath: 'M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z' },
      resolved: { iconBg: 'bg-emerald-100 text-emerald-700', badgeCls: 'bg-emerald-100 text-emerald-800', iconPath: 'M5 13l4 4L19 7' },
      warning: { iconBg: 'bg-amber-100 text-amber-700', badgeCls: 'bg-amber-100 text-amber-800', iconPath: 'M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z' },
      safe: { iconBg: 'bg-sky-100 text-sky-700', badgeCls: 'bg-sky-100 text-sky-800', iconPath: 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z' },
      action: { iconBg: 'bg-purple-100 text-purple-700', badgeCls: 'bg-purple-100 text-purple-800', iconPath: 'M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10' }
    };

    activityEl.innerHTML = activity
      .slice(0, 5)
      .map(function (log) {
        var st = typeStyles[log.type] || typeStyles.action;
        return (
          '<div class="flex items-start gap-3 p-3 rounded-lg hover:bg-slate-50 transition border-b border-slate-100 last:border-b-0">' +
            '<div class="w-8 h-8 rounded-lg ' + st.iconBg + ' flex items-center justify-center flex-shrink-0 mt-0.5">' +
              '<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="' + st.iconPath + '"/></svg>' +
            '</div>' +
            '<div class="flex-1 min-w-0">' +
              '<div class="flex flex-wrap items-center justify-between gap-2">' +
                '<p class="text-sm font-semibold text-slate-900">' + escapeHtml(log.title) + '</p>' +
                '<span class="text-xs text-slate-500 flex-shrink-0">' + escapeHtml(log.timestamp) + '</span>' +
              '</div>' +
              '<p class="text-xs text-slate-600 mt-0.5">' + escapeHtml(log.detail) + '</p>' +
            '</div>' +
            '<span class="' + st.badgeCls + ' text-[11px] font-bold px-2 py-0.5 rounded-md flex-shrink-0">' + escapeHtml(log.badge) + '</span>' +
          '</div>'
        );
      })
      .join('');

    // Render Dashboard Charts
    Charts.renderWeeklyTrendChart('dashboard-trend-chart', Data.WEEKLY_TREND);
    Charts.renderDiseaseBreakdown('dashboard-disease-breakdown', alerts);
  }

  // -------------------------------------------------------------------------
  // ALERTS FEED TABLE, SEARCH, SORT & CSV EXPORT
  // -------------------------------------------------------------------------
  function sortAlertsList(list) {
    var severityRank = { High: 3, Medium: 2, Low: 1 };
    return list.slice().sort(function (a, b) {
      var cmp = 0;
      if (currentSort.field === 'severity') {
        cmp = (severityRank[a.severity] || 0) - (severityRank[b.severity] || 0);
      } else if (currentSort.field === 'cases') {
        cmp = (Number(a.cases) || 0) - (Number(b.cases) || 0);
      } else {
        cmp = String(a.date).localeCompare(String(b.date));
      }
      return currentSort.dir === 'asc' ? cmp : -cmp;
    });
  }

  function renderAlertsTable(dataset) {
    currentFilteredAlerts = sortAlertsList(dataset);

    var tbody = document.getElementById('alerts-table-body');
    var countBadge = document.getElementById('alerts-count-badge');
    var emptyState = document.getElementById('alerts-empty-state');

    countBadge.textContent =
      currentFilteredAlerts.length + ' Alert' + (currentFilteredAlerts.length !== 1 ? 's' : '') + ' Displayed';

    if (currentFilteredAlerts.length === 0) {
      tbody.innerHTML = '';
      emptyState.classList.remove('hidden');
      return;
    }

    emptyState.classList.add('hidden');
    tbody.innerHTML = currentFilteredAlerts
      .map(function (alert) {
        var dotClr =
          alert.disease === 'Cholera'
            ? 'bg-rose-500'
            : alert.disease === 'Typhoid'
            ? 'bg-amber-500'
            : 'bg-sky-500';
        return (
          '<tr class="hover:bg-slate-50 transition border-b border-slate-100">' +
            '<td class="px-4 py-3.5 font-mono text-xs font-bold text-slate-500">' + escapeHtml(alert.id) + '</td>' +
            '<td class="px-4 py-3.5 font-bold text-slate-900">' + escapeHtml(alert.village) + '</td>' +
            '<td class="px-4 py-3.5 text-slate-600 text-xs hidden md:table-cell">' + escapeHtml(alert.district) + '</td>' +
            '<td class="px-4 py-3.5 font-semibold text-slate-800">' +
              '<span class="inline-flex items-center gap-1.5">' +
                '<span class="w-2 h-2 rounded-full ' + dotClr + '" aria-hidden="true"></span>' +
                escapeHtml(alert.disease) +
              '</span>' +
            '</td>' +
            '<td class="px-4 py-3.5">' + getSeverityBadge(alert.severity) + '</td>' +
            '<td class="px-4 py-3.5 text-slate-700 font-semibold text-xs hidden sm:table-cell">' + alert.cases + '</td>' +
            '<td class="px-4 py-3.5 text-slate-500 text-xs hidden lg:table-cell">' + escapeHtml(alert.date) + '</td>' +
            '<td class="px-4 py-3.5">' + getStatusBadge(alert.status) + '</td>' +
            '<td class="px-4 py-3.5 text-right">' +
              '<button onclick="HealthWatchApp.openAlertModal(\'' + escapeHtml(alert.id) + '\')" class="px-3 py-1.5 bg-[#1e3a5f] hover:bg-[#12253f] text-white text-xs font-bold rounded-lg transition cursor-pointer shadow-sm whitespace-nowrap">' +
                'View Details' +
              '</button>' +
            '</td>' +
          '</tr>'
        );
      })
      .join('');
  }

  function applyAlertFilters() {
    var searchTerm = (document.getElementById('filter-search').value || '').trim().toLowerCase();
    var selectedDistrict = document.getElementById('filter-district').value;
    var selectedSeverity = document.getElementById('filter-severity').value;
    var selectedStatus = document.getElementById('filter-status').value;

    var filtered = Store.getAlerts().filter(function (alert) {
      var matchesDistrict = !selectedDistrict || alert.district === selectedDistrict;
      var matchesSeverity = !selectedSeverity || alert.severity === selectedSeverity;
      var matchesStatus = !selectedStatus || alert.status === selectedStatus;
      var matchesSearch =
        !searchTerm ||
        alert.id.toLowerCase().indexOf(searchTerm) !== -1 ||
        alert.village.toLowerCase().indexOf(searchTerm) !== -1 ||
        alert.district.toLowerCase().indexOf(searchTerm) !== -1 ||
        alert.disease.toLowerCase().indexOf(searchTerm) !== -1 ||
        alert.reporter.toLowerCase().indexOf(searchTerm) !== -1;

      return matchesDistrict && matchesSeverity && matchesStatus && matchesSearch;
    });

    renderAlertsTable(filtered);
  }

  function resetAlertFilters() {
    document.getElementById('filter-search').value = '';
    document.getElementById('filter-district').value = '';
    document.getElementById('filter-severity').value = '';
    document.getElementById('filter-status').value = '';
    applyAlertFilters();
  }

  function sortAlertsBy(field) {
    if (currentSort.field === field) {
      currentSort.dir = currentSort.dir === 'asc' ? 'desc' : 'asc';
    } else {
      currentSort.field = field;
      currentSort.dir = 'desc';
    }
    applyAlertFilters();
  }

  function filterByState(stateName) {
    switchTab('alerts');
    var districtMap = {
      Meghalaya: 'East Khasi Hills',
      Nagaland: 'Dimapur',
      Manipur: 'Imphal East',
      Mizoram: 'Aizawl'
    };
    document.getElementById('filter-search').value = '';
    document.getElementById('filter-severity').value = '';
    document.getElementById('filter-status').value = '';
    document.getElementById('filter-district').value = districtMap[stateName] || '';
    applyAlertFilters();
    showToast('Filtered surveillance feed for ' + stateName);
  }

  function switchToAlertsAndOpen(alertId) {
    switchTab('alerts');
    openAlertModal(alertId);
  }

  function exportAlertsCSV() {
    if (!currentFilteredAlerts.length) {
      showToast('No alerts available to export.', 'warning');
      return;
    }

    var headers = ['Alert ID', 'Village', 'District', 'State', 'Disease', 'Severity', 'Cases', 'Reported Date', 'Status', 'Reporter'];
    var rows = currentFilteredAlerts.map(function (a) {
      return [a.id, a.village, a.district, a.state, a.disease, a.severity, a.cases, a.date, a.status, a.reporter]
        .map(function (cell) {
          return '"' + String(cell).replace(/"/g, '""') + '"';
        })
        .join(',');
    });

    var csvContent = [headers.join(',')].concat(rows).join('\n');
    var blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    var url = URL.createObjectURL(blob);
    var link = document.createElement('a');
    link.href = url;
    link.download = 'healthwatch-ne-alerts-' + new Date().toISOString().split('T')[0] + '.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    showToast('Exported ' + currentFilteredAlerts.length + ' surveillance alerts to CSV.');
  }

  // -------------------------------------------------------------------------
  // MODAL DIALOG CONTROLLER
  // -------------------------------------------------------------------------
  function openAlertModal(alertId) {
    var alert = Store.getAlertById(alertId);
    if (!alert) return;

    activeModalAlertId = alert.id;
    lastFocusedElement = document.activeElement;

    document.getElementById('modal-ref-badge').textContent = alert.id;
    var sevBadge = document.getElementById('modal-severity-badge');
    sevBadge.textContent = alert.severity + ' Severity';
    sevBadge.className =
      alert.severity === 'High'
        ? 'bg-rose-100 text-rose-800 text-xs font-bold px-2.5 py-0.5 rounded-full'
        : alert.severity === 'Medium'
        ? 'bg-amber-100 text-amber-800 text-xs font-bold px-2.5 py-0.5 rounded-full'
        : 'bg-emerald-100 text-emerald-800 text-xs font-bold px-2.5 py-0.5 rounded-full';

    var statusPill = document.getElementById('modal-status-badge');
    statusPill.innerHTML = getStatusBadge(alert.status);

    document.getElementById('modal-title').textContent =
      alert.village + ' (' + alert.state + ') — ' + alert.disease + ' Outbreak';
    document.getElementById('modal-district').textContent = alert.district;
    document.getElementById('modal-disease').textContent = alert.disease;
    document.getElementById('modal-cases').textContent = alert.cases + ' Confirmed';
    document.getElementById('modal-date').textContent = alert.date;
    document.getElementById('modal-reporter').textContent = alert.reporter;
    document.getElementById('modal-desc').textContent = alert.desc;
    document.getElementById('modal-action').textContent = alert.action;

    var toggleBtn = document.getElementById('modal-toggle-status-btn');
    if (alert.status === 'Active') {
      toggleBtn.textContent = 'Mark as Resolved';
      toggleBtn.className =
        'px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg transition cursor-pointer';
    } else {
      toggleBtn.textContent = 'Reopen Alert';
      toggleBtn.className =
        'px-4 py-2.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-lg transition cursor-pointer';
    }

    var inspectBtn = document.getElementById('modal-inspect-village-btn');
    inspectBtn.setAttribute('data-village-idx', alert.villageIndex !== null && alert.villageIndex !== undefined ? alert.villageIndex : 0);

    var modal = document.getElementById('alert-modal');
    modal.classList.remove('opacity-0', 'pointer-events-none', 'modal-closed');
    modal.classList.add('opacity-100', 'modal-open');
    document.body.style.overflow = 'hidden';

    var closeBtn = modal.querySelector('button[aria-label="Close modal dialog"]');
    if (closeBtn) closeBtn.focus();
  }

  function closeAlertModal() {
    var modal = document.getElementById('alert-modal');
    modal.classList.add('opacity-0', 'pointer-events-none', 'modal-closed');
    modal.classList.remove('opacity-100', 'modal-open');
    document.body.style.overflow = '';
    activeModalAlertId = null;

    if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
      lastFocusedElement.focus();
    }
  }

  function toggleCurrentAlertStatus() {
    if (!activeModalAlertId) return;
    var updated = Store.toggleAlertStatus(activeModalAlertId);
    if (!updated) return;

    renderDashboard();
    applyAlertFilters();
    openAlertModal(updated.id);
    showToast('Alert ' + updated.id + ' marked as ' + updated.status + '.');
  }

  function inspectModalVillage() {
    var btn = document.getElementById('modal-inspect-village-btn');
    var vIdx = parseInt(btn.getAttribute('data-village-idx'), 10) || 0;
    closeAlertModal();
    document.getElementById('village-selector').value = String(vIdx);
    renderVillageProfile(vIdx);
    switchTab('villages');
  }

  // -------------------------------------------------------------------------
  // VILLAGE HEALTH PROFILE CONTROLLER
  // -------------------------------------------------------------------------
  function renderVillageProfile(villageIndex) {
    var idx = parseInt(villageIndex, 10) || 0;
    var v = Data.VILLAGES[idx];
    if (!v) return;

    document.getElementById('vp-population').textContent = v.population;
    document.getElementById('vp-source').textContent = v.waterSource;
    document.getElementById('vp-inspection').textContent = v.lastInspection;
    document.getElementById('vp-worker').textContent = v.healthWorker;
    document.getElementById('vp-village-badge').textContent = v.name + ', ' + v.district;

    Charts.renderWaterQualityCards('wq-cards-container', v);

    var tbody = document.getElementById('vp-cases-tbody');
    tbody.innerHTML = v.cases
      .map(function (c) {
        var dotClr =
          c.disease === 'Cholera' ? 'bg-rose-500' : c.disease === 'Typhoid' ? 'bg-amber-500' : 'bg-sky-500';
        return (
          '<tr class="hover:bg-slate-50 transition border-b border-slate-100">' +
            '<td class="px-4 py-3 font-mono text-xs font-bold text-slate-500">' + escapeHtml(c.id) + '</td>' +
            '<td class="px-4 py-3 font-bold text-slate-800">' +
              '<span class="inline-flex items-center gap-1.5">' +
                '<span class="w-2 h-2 rounded-full ' + dotClr + '" aria-hidden="true"></span>' +
                escapeHtml(c.disease) +
              '</span>' +
            '</td>' +
            '<td class="px-4 py-3 text-slate-600 text-xs hidden sm:table-cell">' + escapeHtml(c.reportedBy) + '</td>' +
            '<td class="px-4 py-3 text-slate-500 text-xs">' + escapeHtml(c.date) + '</td>' +
            '<td class="px-4 py-3">' + getStatusBadge(c.status) + '</td>' +
          '</tr>'
        );
      })
      .join('');
  }

  // -------------------------------------------------------------------------
  // REPORT SUBMISSION FORM CONTROLLER
  // -------------------------------------------------------------------------
  var FORM_FIELD_IDS = [
    'inp-reporter-name',
    'inp-reporter-role',
    'inp-village',
    'inp-district',
    'inp-disease',
    'inp-severity',
    'inp-cases-count',
    'inp-date',
    'inp-description'
  ];

  function handleReportSubmit(e) {
    e.preventDefault();

    var missing = [];
    FORM_FIELD_IDS.forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      el.classList.remove('field-invalid');
      if (!el.value || el.value.trim() === '') {
        el.classList.add('field-invalid');
        missing.push(id);
      }
    });

    var casesEl = document.getElementById('inp-cases-count');
    var casesNum = parseInt(casesEl.value, 10);
    if (casesEl.value && (isNaN(casesNum) || casesNum < 1)) {
      casesEl.classList.add('field-invalid');
      if (missing.indexOf('inp-cases-count') === -1) missing.push('inp-cases-count');
    }

    var alertBox = document.getElementById('form-error-alert');
    var alertMsg = document.getElementById('form-error-message');

    if (missing.length > 0) {
      alertMsg.textContent =
        'Please complete all ' + missing.length + ' highlighted required field(s) with valid entries.';
      alertBox.classList.remove('hidden');
      alertBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      var firstInvalid = document.getElementById(missing[0]);
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    alertBox.classList.add('hidden');

    var result = Store.addReport({
      name: document.getElementById('inp-reporter-name').value.trim(),
      role: document.getElementById('inp-reporter-role').value,
      village: document.getElementById('inp-village').value.trim(),
      district: document.getElementById('inp-district').value,
      disease: document.getElementById('inp-disease').value,
      severity: document.getElementById('inp-severity').value,
      cases: casesNum,
      date: document.getElementById('inp-date').value,
      description: document.getElementById('inp-description').value.trim()
    });

    document.getElementById('generated-ref-id').textContent = result.refId;
    document.getElementById('report-form-container').classList.add('hidden');
    document.getElementById('report-success-view').classList.remove('hidden');

    // Sync live views with new report
    renderDashboard();
    applyAlertFilters();
    showToast('Report ' + result.refId + ' added to live surveillance feed.');
    global.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function resetReportFormView() {
    var form = document.getElementById('health-report-form');
    form.reset();
    FORM_FIELD_IDS.forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.classList.remove('field-invalid');
    });

    var todayISO = new Date().toISOString().split('T')[0];
    document.getElementById('inp-date').value = todayISO;

    document.getElementById('form-error-alert').classList.add('hidden');
    document.getElementById('report-success-view').classList.add('hidden');
    document.getElementById('report-form-container').classList.remove('hidden');
  }

  function resetDemoState() {
    Store.resetDemoData();
    resetAlertFilters();
    renderDashboard();
    renderVillageProfile(document.getElementById('village-selector').value || 0);
    showToast('Demo surveillance dataset restored to baseline.');
  }

  // -------------------------------------------------------------------------
  // INITIALIZATION
  // -------------------------------------------------------------------------
  function init() {
    // Set date max & default
    var todayISO = new Date().toISOString().split('T')[0];
    var dateInput = document.getElementById('inp-date');
    if (dateInput) {
      dateInput.max = todayISO;
      dateInput.value = todayISO;
    }

    // Clear invalid state when user edits field
    FORM_FIELD_IDS.forEach(function (id) {
      var el = document.getElementById(id);
      if (el) {
        el.addEventListener('input', function () {
          el.classList.remove('field-invalid');
        });
      }
    });

    // Modal backdrop & Escape key
    var modalEl = document.getElementById('alert-modal');
    if (modalEl) {
      modalEl.addEventListener('click', function (e) {
        if (e.target === modalEl) closeAlertModal();
      });
    }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && modalEl && !modalEl.classList.contains('pointer-events-none')) {
        closeAlertModal();
      }
    });

    // Initial render
    renderDashboard();
    applyAlertFilters();
    renderVillageProfile(0);

    // Hash routing support
    var initialTab = (global.location.hash || '#dashboard').replace('#', '');
    switchTab(initialTab, true);

    global.addEventListener('hashchange', function () {
      var tab = (global.location.hash || '#dashboard').replace('#', '');
      switchTab(tab, true);
    });
  }

  document.addEventListener('DOMContentLoaded', init);

  global.HealthWatchApp = {
    switchTab: switchTab,
    toggleMobileNav: toggleMobileNav,
    applyAlertFilters: applyAlertFilters,
    resetAlertFilters: resetAlertFilters,
    sortAlertsBy: sortAlertsBy,
    filterByState: filterByState,
    switchToAlertsAndOpen: switchToAlertsAndOpen,
    exportAlertsCSV: exportAlertsCSV,
    openAlertModal: openAlertModal,
    closeAlertModal: closeAlertModal,
    toggleCurrentAlertStatus: toggleCurrentAlertStatus,
    inspectModalVillage: inspectModalVillage,
    renderVillageProfile: renderVillageProfile,
    handleReportSubmit: handleReportSubmit,
    resetReportFormView: resetReportFormView,
    resetDemoState: resetDemoState
  };
})(window, document);
