/* ==========================================================================
   HealthWatch NE — Surveillance Telemetry & Baseline Mock Dataset
   Rural Northeast India Water-Borne Disease Monitoring (SIH 2026 - SIH26-01)
   ========================================================================== */

(function (global) {
  'use strict';

  var BASE_STATS = {
    villagesMonitored: 124,
    baselineActiveAlerts: 17,
    baselineCasesThisWeek: 43,
    baselineResolvedCases: 312
  };

  var INITIAL_ALERTS = [
    {
      id: 'ALT-2601',
      village: 'Mawlai',
      villageIndex: 0,
      district: 'East Khasi Hills',
      state: 'Meghalaya',
      disease: 'Cholera',
      severity: 'High',
      cases: 14,
      date: '2026-10-11',
      status: 'Active',
      reporter: 'Dr. Pynshngain Lyngdoh (Health Officer)',
      desc: 'Multiple households in the lower Mawlai ward presented with acute profuse watery diarrhea and vomiting. Deep borewell supply pipeline suspected of contamination following seasonal flash flood runoff.',
      action: 'Emergency chlorination team deployed on Oct 11. 300 ORS packets distributed across 3 wards. Water samples sent to Shillong District Public Health Lab. Borewell closed temporarily.'
    },
    {
      id: 'ALT-2602',
      village: 'Tura Block-B',
      villageIndex: 1,
      district: 'West Garo Hills',
      state: 'Meghalaya',
      disease: 'Typhoid',
      severity: 'Medium',
      cases: 6,
      date: '2026-10-10',
      status: 'Active',
      reporter: 'Mangini R. Marak (ASHA Worker)',
      desc: 'Sustained high-grade step-ladder fever cases reported in Block-B settlement. Traced to a shared community handpump with damaged surface seal.',
      action: 'Sub-center mobile health van dispatched. Blood culture tubes collected. Prophylactic antibiotic regimen initiated. Handpump sealed for structural repair.'
    },
    {
      id: 'ALT-2603',
      village: 'Senapati Town',
      villageIndex: null,
      district: 'Imphal East',
      state: 'Manipur',
      disease: 'Dysentery',
      severity: 'Low',
      cases: 3,
      date: '2026-10-09',
      status: 'Active',
      reporter: 'Ngangbam Herojit (Citizen)',
      desc: 'Three adults in the north ward reported abdominal cramping and blood in stool. Isolated presentation following consumption of raw spring water.',
      action: 'PHC outreach worker visited families. Home quarantine and hydration maintenance advised. Chlorination tablets supplied to households.'
    },
    {
      id: 'ALT-2604',
      village: 'Dimapur Block-3',
      villageIndex: 2,
      district: 'Dimapur',
      state: 'Nagaland',
      disease: 'Typhoid',
      severity: 'High',
      cases: 21,
      date: '2026-10-07',
      status: 'Resolved',
      reporter: 'Akum Longkumer (Health Inspector)',
      desc: 'High fever cluster traced to unfiltered water utilized by beverage vendors near the weekly vegetable bazaar.',
      action: 'Market sanitation board intervened. Unregulated water points sealed. 21 patients treated at Civil Hospital Dimapur. Full resolution verified on Oct 12.'
    },
    {
      id: 'ALT-2605',
      village: 'Singjamei',
      villageIndex: 3,
      district: 'Imphal East',
      state: 'Manipur',
      disease: 'Diarrhea',
      severity: 'Medium',
      cases: 9,
      date: '2026-10-08',
      status: 'Active',
      reporter: 'Kh. Ibohalbi Devi (ASHA Worker)',
      desc: 'Post-flood water stagnation in low-lying residential alleys. Secondary seepage detected in piped distribution conduits.',
      action: 'District administration deployed 3 mobile clean-water tankers. Zinc and ORS therapy provided to children under 10.'
    },
    {
      id: 'ALT-2606',
      village: 'Falkawn',
      villageIndex: 4,
      district: 'Aizawl',
      state: 'Mizoram',
      disease: 'Hepatitis A',
      severity: 'Medium',
      cases: 5,
      date: '2026-10-06',
      status: 'Active',
      reporter: 'H. Lalthansanga (Health Worker)',
      desc: 'Jaundice and severe fatigue reported in 5 primary school children. Primary school rainwater catchment tank found contaminated with organic debris.',
      action: 'School storage tanks drained and chemically scrubbed. Parents counselled on boiling drinking water. Liver enzyme tests scheduled at Aizawl Civil Hospital.'
    },
    {
      id: 'ALT-2607',
      village: 'Sochumer Village',
      villageIndex: 2,
      district: 'Dimapur',
      state: 'Nagaland',
      disease: 'Cholera',
      severity: 'High',
      cases: 18,
      date: '2026-10-05',
      status: 'Resolved',
      reporter: 'Vizoho Khezhie (Health Worker)',
      desc: 'Sudden outbreak following a community feast. Contaminated natural spring reservoir was utilized for communal food preparation.',
      action: 'Medical emergency response team dispatched in under 4 hours. Intravenous fluids administered on site. Spring chlorinated and declared safe on Oct 09.'
    },
    {
      id: 'ALT-2608',
      village: 'Jiribam Border',
      villageIndex: 3,
      district: 'Imphal East',
      state: 'Manipur',
      disease: 'Dysentery',
      severity: 'Low',
      cases: 4,
      date: '2026-10-04',
      status: 'Resolved',
      reporter: 'Sumati Devi (Citizen)',
      desc: 'Mild bacillary dysentery recorded in 4 adults traced to a roadside eatery with sub-standard dishwashing hygiene.',
      action: 'Local panchayat hygiene inspection conducted. Commercial eatery temporarily suspended. All patients recovered with oral rehydration.'
    },
    {
      id: 'ALT-2609',
      village: 'Byrnihat Cluster',
      villageIndex: 0,
      district: 'East Khasi Hills',
      state: 'Meghalaya',
      disease: 'Diarrhea',
      severity: 'Medium',
      cases: 11,
      date: '2026-10-03',
      status: 'Active',
      reporter: 'Banalari Rabha (ASHA Worker)',
      desc: 'Industrial buffer zone housing recorded sudden uptick in acute gastroenteritis. Possible cross-contamination of domestic pipe line with industrial drain water.',
      action: 'State Pollution Control Board notified. Alternative water supply connected via emergency PVC line. Water quality testing ongoing.'
    },
    {
      id: 'ALT-2610',
      village: 'Aizawl South',
      villageIndex: 4,
      district: 'Aizawl',
      state: 'Mizoram',
      disease: 'Typhoid',
      severity: 'Low',
      cases: 2,
      date: '2026-10-01',
      status: 'Resolved',
      reporter: 'Lalramzauva (ASHA Worker)',
      desc: 'Two isolated cases identified during routine household survey. No secondary cases or cluster proliferation observed.',
      action: 'Standard antibiotic course completed. Family members tested negative for Salmonella typhi carriage. Case formally closed.'
    }
  ];

  var VILLAGES = [
    {
      name: 'Mawlai',
      district: 'East Khasi Hills',
      state: 'Meghalaya',
      population: '8,420',
      waterSource: 'Deep Borewell + Piped Grid',
      lastInspection: 'Oct 09, 2026',
      healthWorker: 'Dr. Pynshngain Lyngdoh',
      metrics: {
        ph: { value: 8.4, display: '8.4', unit: 'pH', status: 'Warning', pct: 84, desc: 'Slightly alkaline, BIS limit 6.5 - 8.5' },
        turbidity: { value: 12.6, display: '12.6', unit: 'NTU', status: 'Danger', pct: 92, desc: 'Permissible limit < 5.0 NTU (Elevated sediment)' },
        coliform: { value: 24, display: '24', unit: 'CFU/100mL', status: 'Danger', pct: 88, desc: 'Bacterial contamination detected (Target: 0)' },
        chlorine: { value: 0.08, display: '0.08', unit: 'mg/L', status: 'Warning', pct: 20, desc: 'Residual disinfectant depleted (Ideal: 0.2 - 0.5)' }
      },
      cases: [
        { id: 'CASE-901', disease: 'Cholera', reportedBy: 'Health Worker', date: 'Oct 11, 2026', status: 'Active' },
        { id: 'CASE-894', disease: 'Diarrhea', reportedBy: 'ASHA Worker', date: 'Oct 08, 2026', status: 'Active' },
        { id: 'CASE-872', disease: 'Typhoid', reportedBy: 'Citizen', date: 'Sep 28, 2026', status: 'Resolved' },
        { id: 'CASE-850', disease: 'Dysentery', reportedBy: 'Health Worker', date: 'Sep 15, 2026', status: 'Resolved' },
        { id: 'CASE-812', disease: 'Hepatitis A', reportedBy: 'ASHA Worker', date: 'Aug 30, 2026', status: 'Resolved' }
      ]
    },
    {
      name: 'Tura Block-B',
      district: 'West Garo Hills',
      state: 'Meghalaya',
      population: '5,180',
      waterSource: 'Community Handpumps (Groundwater)',
      lastInspection: 'Sep 30, 2026',
      healthWorker: 'Mangini R. Marak',
      metrics: {
        ph: { value: 7.2, display: '7.2', unit: 'pH', status: 'Safe', pct: 55, desc: 'Optimal neutral potability (6.5 - 8.5)' },
        turbidity: { value: 4.1, display: '4.1', unit: 'NTU', status: 'Safe', pct: 41, desc: 'Within acceptable standard (< 5.0 NTU)' },
        coliform: { value: 8, display: '8', unit: 'CFU/100mL', status: 'Warning', pct: 48, desc: 'Minor microbial counts; sanitization required' },
        chlorine: { value: 0.42, display: '0.42', unit: 'mg/L', status: 'Safe', pct: 76, desc: 'Adequate protection against re-contamination' }
      },
      cases: [
        { id: 'CASE-792', disease: 'Typhoid', reportedBy: 'ASHA Worker', date: 'Oct 10, 2026', status: 'Active' },
        { id: 'CASE-788', disease: 'Typhoid', reportedBy: 'ASHA Worker', date: 'Oct 10, 2026', status: 'Active' },
        { id: 'CASE-760', disease: 'Diarrhea', reportedBy: 'Citizen', date: 'Oct 02, 2026', status: 'Resolved' },
        { id: 'CASE-732', disease: 'Dysentery', reportedBy: 'Health Worker', date: 'Sep 20, 2026', status: 'Resolved' },
        { id: 'CASE-710', disease: 'Cholera', reportedBy: 'Health Worker', date: 'Sep 05, 2026', status: 'Resolved' }
      ]
    },
    {
      name: 'Chumoukedima',
      district: 'Dimapur',
      state: 'Nagaland',
      population: '12,650',
      waterSource: 'Municipal Piped Supply + Chlorination Plant',
      lastInspection: 'Oct 05, 2026',
      healthWorker: 'Akum Longkumer',
      metrics: {
        ph: { value: 6.9, display: '6.9', unit: 'pH', status: 'Safe', pct: 50, desc: 'Optimal potability balance (6.5 - 8.5)' },
        turbidity: { value: 1.8, display: '1.8', unit: 'NTU', status: 'Safe', pct: 18, desc: 'Excellent clarity, well below 5.0 NTU' },
        coliform: { value: 0, display: '0', unit: 'CFU/100mL', status: 'Safe', pct: 4, desc: 'Zero bacterial colony (Complies with BIS standard)' },
        chlorine: { value: 0.55, display: '0.55', unit: 'mg/L', status: 'Safe', pct: 84, desc: 'Protective residual disinfectant present' }
      },
      cases: [
        { id: 'CASE-690', disease: 'Typhoid', reportedBy: 'Health Worker', date: 'Oct 07, 2026', status: 'Resolved' },
        { id: 'CASE-665', disease: 'Diarrhea', reportedBy: 'Citizen', date: 'Sep 22, 2026', status: 'Resolved' },
        { id: 'CASE-642', disease: 'Hepatitis A', reportedBy: 'ASHA Worker', date: 'Sep 10, 2026', status: 'Resolved' },
        { id: 'CASE-618', disease: 'Dysentery', reportedBy: 'Health Worker', date: 'Aug 25, 2026', status: 'Resolved' },
        { id: 'CASE-590', disease: 'Cholera', reportedBy: 'ASHA Worker', date: 'Jul 14, 2026', status: 'Resolved' }
      ]
    },
    {
      name: 'Singjamei',
      district: 'Imphal East',
      state: 'Manipur',
      population: '7,340',
      waterSource: 'River Pumping + Rainwater Catchment',
      lastInspection: 'Oct 01, 2026',
      healthWorker: 'Kh. Ibomcha Singh',
      metrics: {
        ph: { value: 7.8, display: '7.8', unit: 'pH', status: 'Safe', pct: 64, desc: 'Standard drinking water range' },
        turbidity: { value: 8.9, display: '8.9', unit: 'NTU', status: 'Warning', pct: 68, desc: 'Suspended organic solids elevated post-monsoon' },
        coliform: { value: 15, display: '15', unit: 'CFU/100mL', status: 'Warning', pct: 62, desc: 'Bacterial traces detected from runoff' },
        chlorine: { value: 0.22, display: '0.22', unit: 'mg/L', status: 'Warning', pct: 38, desc: 'Marginal residual level' }
      },
      cases: [
        { id: 'CASE-580', disease: 'Diarrhea', reportedBy: 'ASHA Worker', date: 'Oct 08, 2026', status: 'Active' },
        { id: 'CASE-578', disease: 'Diarrhea', reportedBy: 'ASHA Worker', date: 'Oct 08, 2026', status: 'Active' },
        { id: 'CASE-554', disease: 'Dysentery', reportedBy: 'Citizen', date: 'Sep 30, 2026', status: 'Resolved' },
        { id: 'CASE-532', disease: 'Typhoid', reportedBy: 'Health Worker', date: 'Sep 18, 2026', status: 'Resolved' },
        { id: 'CASE-510', disease: 'Cholera', reportedBy: 'Health Worker', date: 'Aug 11, 2026', status: 'Resolved' }
      ]
    },
    {
      name: 'Falkawn',
      district: 'Aizawl',
      state: 'Mizoram',
      population: '3,870',
      waterSource: 'Hill Spring (Tuikhur) + Storage Reservoirs',
      lastInspection: 'Sep 25, 2026',
      healthWorker: 'H. Lalthansanga',
      metrics: {
        ph: { value: 6.6, display: '6.6', unit: 'pH', status: 'Warning', pct: 32, desc: 'Slightly acidic spring outflow' },
        turbidity: { value: 3.2, display: '3.2', unit: 'NTU', status: 'Safe', pct: 32, desc: 'Natural spring filtration' },
        coliform: { value: 5, display: '5', unit: 'CFU/100mL', status: 'Warning', pct: 36, desc: 'Low-level organic ingress in holding tank' },
        chlorine: { value: 0.38, display: '0.38', unit: 'mg/L', status: 'Safe', pct: 70, desc: 'Adequate protection' }
      },
      cases: [
        { id: 'CASE-490', disease: 'Hepatitis A', reportedBy: 'Health Worker', date: 'Oct 06, 2026', status: 'Active' },
        { id: 'CASE-488', disease: 'Hepatitis A', reportedBy: 'ASHA Worker', date: 'Oct 06, 2026', status: 'Active' },
        { id: 'CASE-462', disease: 'Diarrhea', reportedBy: 'Citizen', date: 'Sep 20, 2026', status: 'Resolved' },
        { id: 'CASE-440', disease: 'Typhoid', reportedBy: 'ASHA Worker', date: 'Sep 02, 2026', status: 'Resolved' },
        { id: 'CASE-420', disease: 'Dysentery', reportedBy: 'Health Worker', date: 'Aug 18, 2026', status: 'Resolved' }
      ]
    }
  ];

  var WEEKLY_TREND = [
    { day: 'Oct 06', reported: 4, resolved: 6 },
    { day: 'Oct 07', reported: 7, resolved: 5 },
    { day: 'Oct 08', reported: 9, resolved: 4 },
    { day: 'Oct 09', reported: 5, resolved: 8 },
    { day: 'Oct 10', reported: 6, resolved: 7 },
    { day: 'Oct 11', reported: 8, resolved: 5 },
    { day: 'Oct 12', reported: 4, resolved: 9 }
  ];

  var INITIAL_ACTIVITY = [
    {
      id: 'ACT-1',
      type: 'high',
      title: 'New Cholera case reported in Mawlai',
      detail: 'East Khasi Hills · Rapid response officer Dr. P. Lyngdoh dispatched with 250 ORS packets.',
      timestamp: '2 hours ago',
      badge: 'High Alert'
    },
    {
      id: 'ACT-2',
      type: 'resolved',
      title: 'Typhoid outbreak resolved in Dimapur Block-3',
      detail: 'Nagaland · Contaminated beverage pipeline sealed. All 21 patients discharged safely.',
      timestamp: '5 hours ago',
      badge: 'Resolved'
    },
    {
      id: 'ACT-3',
      type: 'warning',
      title: 'Elevated turbidity warning issued for Tura Town',
      detail: 'West Garo Hills · Turbidity measured at 12.6 NTU post flash rains. Advisory sent to ASHA desk.',
      timestamp: '8 hours ago',
      badge: 'Warning'
    },
    {
      id: 'ACT-4',
      type: 'safe',
      title: 'Water quality audit completed in Aizawl North',
      detail: 'Mizoram · pH 6.8 · Residual chlorine 0.45 mg/L · Zero coliform colony count verified.',
      timestamp: 'Yesterday, 4:30 PM',
      badge: 'Safe Audit'
    },
    {
      id: 'ACT-5',
      type: 'action',
      title: 'ORS & water tanker deployment started in Singjamei',
      detail: 'Imphal East, Manipur · Mobile tankers supplying clean water to 400 households.',
      timestamp: 'Yesterday, 11:00 AM',
      badge: 'Action Taken'
    }
  ];

  global.HealthWatchData = {
    BASE_STATS: BASE_STATS,
    INITIAL_ALERTS: INITIAL_ALERTS,
    VILLAGES: VILLAGES,
    WEEKLY_TREND: WEEKLY_TREND,
    INITIAL_ACTIVITY: INITIAL_ACTIVITY
  };
})(window);
