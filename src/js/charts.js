/* ==========================================================================
   HealthWatch NE — Lightweight Accessible SVG Charts & Telemetry Gauges
   ========================================================================== */

(function (global) {
  'use strict';

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function renderWeeklyTrendChart(containerId, trendData) {
    var el = document.getElementById(containerId);
    if (!el || !trendData || !trendData.length) return;

    var maxVal = 1;
    trendData.forEach(function (d) {
      if (d.reported > maxVal) maxVal = d.reported;
      if (d.resolved > maxVal) maxVal = d.resolved;
    });
    maxVal = Math.max(maxVal, 10);

    var svgW = 560;
    var svgH = 190;
    var padL = 32;
    var padR = 16;
    var padT = 16;
    var padB = 28;
    var chartW = svgW - padL - padR;
    var chartH = svgH - padT - padB;
    var groupW = chartW / trendData.length;
    var barW = Math.min(18, groupW * 0.28);

    var gridLines = '';
    for (var g = 0; g <= 2; g++) {
      var val = Math.round((maxVal / 2) * g);
      var gy = padT + chartH - (chartH * (g / 2));
      gridLines +=
        '<line x1="' + padL + '" y1="' + gy + '" x2="' + (svgW - padR) + '" y2="' + gy + '" stroke="#e2e8f0" stroke-dasharray="3 3" />' +
        '<text x="' + (padL - 8) + '" y="' + (gy + 4) + '" text-anchor="end" font-size="10" fill="#64748b" font-weight="700">' + val + '</text>';
    }

    var bars = '';
    trendData.forEach(function (d, idx) {
      var cx = padL + groupW * idx + groupW / 2;
      var repH = (d.reported / maxVal) * chartH;
      var resH = (d.resolved / maxVal) * chartH;
      var repY = padT + chartH - repH;
      var resY = padT + chartH - resH;

      bars +=
        '<g class="group">' +
          '<title>' + escapeHtml(d.day) + ': ' + d.reported + ' reported, ' + d.resolved + ' resolved</title>' +
          '<rect x="' + (cx - barW - 2) + '" y="' + repY + '" width="' + barW + '" height="' + repH + '" rx="4" fill="#e11d48" opacity="0.88" />' +
          '<rect x="' + (cx + 2) + '" y="' + resY + '" width="' + barW + '" height="' + resH + '" rx="4" fill="#059669" opacity="0.88" />' +
          '<text x="' + cx + '" y="' + (svgH - 8) + '" text-anchor="middle" font-size="10" fill="#475569" font-weight="700">' + escapeHtml(d.day) + '</text>' +
        '</g>';
    });

    el.innerHTML =
      '<svg viewBox="0 0 ' + svgW + ' ' + svgH + '" class="w-full h-44" role="img" aria-label="7-Day Outbreak Reported versus Resolved Cases Bar Chart">' +
        '<title>7-Day Surveillance Trend: Reported vs Resolved Cases</title>' +
        gridLines +
        bars +
      '</svg>';
  }

  function renderDiseaseBreakdown(containerId, alerts) {
    var el = document.getElementById(containerId);
    if (!el) return;

    var totals = {};
    var grandTotal = 0;
    alerts.forEach(function (a) {
      var count = Number(a.cases) || 1;
      totals[a.disease] = (totals[a.disease] || 0) + count;
      grandTotal += count;
    });

    var sorted = Object.keys(totals)
      .map(function (disease) {
        return { disease: disease, cases: totals[disease] };
      })
      .sort(function (a, b) {
        return b.cases - a.cases;
      });

    var colorMap = {
      Cholera: 'bg-rose-600',
      Typhoid: 'bg-amber-500',
      Diarrhea: 'bg-sky-600',
      Dysentery: 'bg-indigo-600',
      'Hepatitis A': 'bg-purple-600',
      Unknown: 'bg-slate-500'
    };

    el.innerHTML = sorted
      .map(function (item) {
        var pct = grandTotal > 0 ? Math.round((item.cases / grandTotal) * 100) : 0;
        var barCls = colorMap[item.disease] || 'bg-slate-600';
        return (
          '<div class="space-y-1">' +
            '<div class="flex items-center justify-between text-xs">' +
              '<span class="font-bold text-slate-800">' + escapeHtml(item.disease) + '</span>' +
              '<span class="text-slate-600 font-semibold">' + item.cases + ' cases (' + pct + '%)</span>' +
            '</div>' +
            '<div class="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden" role="progressbar" aria-valuenow="' + pct + '" aria-valuemin="0" aria-valuemax="100" aria-label="' + escapeHtml(item.disease) + ' share">' +
              '<div class="h-full ' + barCls + ' rounded-full transition-all duration-500" style="width:' + pct + '%"></div>' +
            '</div>' +
          '</div>'
        );
      })
      .join('');
  }

  function renderWaterQualityCards(containerId, village) {
    var wqContainer = document.getElementById(containerId);
    if (!wqContainer || !village) return;

    var metricsList = [
      { label: 'pH Level', key: 'ph' },
      { label: 'Turbidity', key: 'turbidity' },
      { label: 'Coliform Bacteria', key: 'coliform' },
      { label: 'Chlorine Level', key: 'chlorine' }
    ];

    var statusPalette = {
      Safe: { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200', dot: 'bg-emerald-500', bar: 'bg-emerald-500' },
      Warning: { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200', dot: 'bg-amber-500', bar: 'bg-amber-500' },
      Danger: { bg: 'bg-rose-50', text: 'text-rose-700', border: 'border-rose-200', dot: 'bg-rose-500', bar: 'bg-rose-600' }
    };

    wqContainer.innerHTML = metricsList
      .map(function (m) {
        var item = village.metrics[m.key];
        var st = statusPalette[item.status] || statusPalette.Safe;
        return (
          '<div class="pro-card bg-white rounded-xl p-4 border border-slate-200 shadow-sm flex flex-col justify-between">' +
            '<div>' +
              '<div class="flex items-center justify-between gap-2">' +
                '<span class="text-xs font-bold text-slate-500 uppercase tracking-wider">' + escapeHtml(m.label) + '</span>' +
                '<span class="inline-flex items-center gap-1.5 ' + st.bg + ' ' + st.text + ' text-[11px] font-bold px-2 py-0.5 rounded-full border ' + st.border + '">' +
                  '<span class="w-2 h-2 rounded-full ' + st.dot + '" aria-hidden="true"></span>' +
                  escapeHtml(item.status) +
                '</span>' +
              '</div>' +
              '<div class="mt-3 flex items-baseline gap-1.5">' +
                '<span class="text-3xl font-black text-slate-900">' + escapeHtml(item.display) + '</span>' +
                '<span class="text-xs text-slate-500 font-semibold">' + escapeHtml(item.unit) + '</span>' +
              '</div>' +
              '<div class="mt-3 w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">' +
                '<div class="h-full ' + st.bar + ' rounded-full transition-all duration-500" style="width:' + item.pct + '%"></div>' +
              '</div>' +
            '</div>' +
            '<p class="text-xs text-slate-500 mt-3 pt-2 border-t border-slate-100">' + escapeHtml(item.desc) + '</p>' +
          '</div>'
        );
      })
      .join('');
  }

  global.HealthWatchCharts = {
    renderWeeklyTrendChart: renderWeeklyTrendChart,
    renderDiseaseBreakdown: renderDiseaseBreakdown,
    renderWaterQualityCards: renderWaterQualityCards
  };
})(window);
