# HealthWatch NE — Smart Community Health Monitoring & Early Warning System

[![SIH 2026](https://img.shields.io/badge/SIH%202026-SIH26--01-1e3a5f?style=flat-square)](https://sih.gov.in/)
[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-0284c7?style=flat-square)](https://sarthakgupta1907-cell.github.io/HealthWatch-NE/)
[![Accessibility](https://img.shields.io/badge/WCAG%202.1-AA%20Compliant-059669?style=flat-square)](#accessibility--ux)
[![Zero Build](https://img.shields.io/badge/Frontend-HTML5%20%2B%20Tailwind%20%2B%20Vanilla%20JS-0284c7?style=flat-square)](#tech-stack)
[![License: MIT](https://img.shields.io/badge/License-MIT-slate?style=flat-square)](LICENSE)

> **Live Demo:** [https://sarthakgupta1907-cell.github.io/HealthWatch-NE/](https://sarthakgupta1907-cell.github.io/HealthWatch-NE/)

A civic-grade, accessibility-first frontend web application built for **Smart India Hackathon 2026 (Problem Code: `SIH26-01`)** to monitor water-borne disease outbreaks (Cholera, Typhoid, Dysentery, Hepatitis A, Acute Diarrhea) and hydro-chemical water quality across rural communities in **Northeast India**.

---

## Key Features

### 1. Regional Surveillance Dashboard (`#dashboard`)
- **Live KPI Telemetry Cards**: Tracks Monitored Villages (`124`), Active Alerts, Weekly Cases, and Resolved Cases with upward/downward trend indicators that update dynamically as new reports are submitted or resolved.
- **Priority Outbreak Alerts**: Surfaces top active alerts with severity indicators, case counts, and one-click drill-down into the Alert Details modal.
- **Interactive Northeast India Hotspot Map**: Clickable state nodes (**Meghalaya, Nagaland, Manipur, Mizoram**) that filter the surveillance feed by region.
- **Pure SVG Data Visualizations**:
  - **7-Day Outbreak vs. Containment Trend**: Dual-series SVG bar chart comparing daily reported vs. resolved cases.
  - **Pathogen Burden Breakdown**: Real-time proportional breakdown of cases by suspected disease.
- **Live Activity Feed**: Chronological log of field dispatches, lab audits, and community report submissions.

### 2. Alert Feed & Registry (`#alerts`)
- **Multi-Criteria Filtering & Search**: Instant search by Alert ID, village, district, disease, or reporter, combined with dropdown filters for **District**, **Severity**, and **Status**.
- **Sortable Columns**: Sort alerts by Severity, Case Count, or Reported Date.
- **CSV Export**: Downloads the currently filtered alert view as a formatted `.csv` file for district health reporting.
- **Accessible Details Modal**: Full case breakdown with field containment actions, direct **Mark as Resolved / Reopen Alert** workflow, and deep-link navigation to the village's water telemetry.

### 3. Village Health Profile (`#villages`)
- **5 Monitored Villages**: Mawlai (East Khasi Hills), Tura Block-B (West Garo Hills), Chumoukedima (Dimapur), Singjamei (Imphal East), and Falkawn (Aizawl).
- **BIS 10500:2012 Water Quality Telemetry**: Tracks **pH Level**, **Turbidity (NTU)**, **Coliform Bacteria (CFU/100mL)**, and **Chlorine Level (mg/L)** with visual progress gauges and `Safe` / `Warning` / `Danger` status indicators.
- **Clinical Case History & Print Brief**: Displays the 5 most recent village cases alongside a print-ready stylesheet (`window.print()`) for offline PHC briefings.

### 4. Community Health Concern Reporting (`#report`)
- **Validated Intake Form**: Captures Reporter Name, Role (`Health Worker` / `ASHA Worker` / `Citizen`), Village, District, Suspected Disease, Severity, Observed Cases, Date, and Description.
- **Persistent State (`localStorage`)**: Submitted reports generate a unique `RPT-XXXX` reference ID, immediately appear in the Alerts table and Recent Activity feed, and update Dashboard metrics across page reloads (with a **Reset Demo** option).

---

## Architecture & Project Structure

```text
healthwatch-ne/
├── index.html                        # Semantic HTML5 application shell & 4 SPA views
├── 404.html                          # Static fallback route for GitHub Pages
├── assets/
│   └── favicon.svg                   # Vector medical + hydro surveillance emblem
├── src/
│   ├── css/
│   │   └── styles.css                # Design tokens, focus rings, reduced-motion, print CSS
│   ├── data/
│   │   └── mockData.js               # Hardcoded NE India surveillance & BIS telemetry dataset
│   └── js/
│       ├── store.js                  # localStorage-backed state & KPI computation
│       ├── charts.js                 # Zero-dependency SVG charts & BIS water quality gauges
│       └── app.js                    # Hash router, filtering, sorting, CSV export, modal & form logic
├── docs/
│   ├── ARCHITECTURE.md               # Module boundaries & data-flow documentation
│   └── DESIGN_SYSTEM.md              # Accessible civic UI/UX design tokens & guidelines
├── tests/
│   └── validate.py                   # Zero-dependency HTML/JS/data integrity test suite
├── .github/
│   ├── workflows/
│   │   ├── validate.yml              # CI checks on push & pull requests
│   │   └── deploy-pages.yml          # Automated GitHub Pages deployment
│   ├── ISSUE_TEMPLATE/
│   └── pull_request_template.md
├── package.json                      # Project manifest & convenience scripts
├── vercel.json                       # Vercel static config & security headers
├── netlify.toml                      # Netlify static config & security headers
├── CONTRIBUTING.md
└── LICENSE
```

---

## Tech Stack

- **Markup & Layout**: Semantic HTML5, Tailwind CSS (CDN)
- **Typography**: [Atkinson Hyperlegible](https://brailleinstitute.org/freefont) (Braille Institute) for maximum legibility
- **Application Logic**: Modular Vanilla JavaScript (ES5/ES6 compatible, zero external runtime dependencies, `localStorage` persistence)
- **Visualizations**: Custom inline SVG charts & progress gauges
- **CI / Quality**: Python 3 integrity validation script (`tests/validate.py`) + GitHub Actions

---

## Accessibility & UX

- **WCAG 2.1 AA Aligned**: High-contrast navy/slate palette (`>= 4.5:1`), visible focus rings (`3px`), skip-to-content link, `role="dialog"` / `aria-modal="true"` modal focus restoration, and `aria-live` validation/toast feedback.
- **Reduced Motion & Print Support**: Respects `@media (prefers-reduced-motion: reduce)` and provides clean `@media print` layouts for village field briefs.

---

## Local Setup & Validation

Because the frontend uses standard modular scripts without a bundler, it runs directly in any browser or static server:

```bash
# 1. Clone the repository
git clone https://github.com/sarthakgupta1907-cell/HealthWatch-NE.git
cd HealthWatch-NE

# 2. Run automated integrity checks
python tests/validate.py

# 3. Serve locally
python -m http.server 8000
# Open http://localhost:8000 in your browser
```

*(You can also double-click `index.html` directly — scripts are loaded cleanly without ES-module `file://` CORS restrictions.)*

---

## Deployment

- **GitHub Pages**: Push to `main`; the included `.github/workflows/deploy-pages.yml` workflow validates and publishes the site automatically once GitHub Pages is set to **GitHub Actions** in repository settings.
- **Vercel / Netlify**: Connect the repository directly; `vercel.json` and `netlify.toml` are preconfigured with security headers and zero build steps.

---

**SIH 2026 | Smart India Hackathon | Ministry of Health & Family Welfare, Government of India (`SIH26-01`)**
