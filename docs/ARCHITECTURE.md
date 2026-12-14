# Architecture Overview — HealthWatch NE

## Design Principles

1. **Zero-Build Portability**: Designed for rural low-bandwidth field contexts and immediate static hosting (GitHub Pages, Vercel, Netlify, or offline `file://` preview) without requiring Node build toolchains.
2. **Modular Separation of Concerns**:
   - `src/data/mockData.js`: Immutable baseline surveillance dataset, BIS 10500:2012 hydro-chemical metrics, and 7-day trend series.
   - `src/js/store.js`: Single source of truth wrapping `localStorage` persistence (`healthwatch_ne_state_v1`), KPI delta calculation, report insertion, and alert status toggling.
   - `src/js/charts.js`: Pure SVG visual rendering for 7-day outbreak bar charts, pathogen distribution bars, and water potability threshold indicators.
   - `src/js/app.js`: Hash-based SPA router (`#dashboard`, `#alerts`, `#villages`, `#report`), multi-criteria filtering, sorting, CSV export, accessible modal management, and form validation.

## Data Flow

```text
mockData.js (Baseline Dataset)
       │
       ▼
  store.js (localStorage Hydration & Mutations)
       │
       ├──► app.js (Dashboard KPIs, Alerts Table, Modal, Report Form)
       │
       └──► charts.js (SVG Trend Chart, Disease Bars, BIS Water Gauges)
```

## Security & Robustness

- All dynamic user input (submitted village names, descriptions, reporter names) is sanitized via `escapeHtml()` before DOM template insertion.
- `vercel.json` and `netlify.toml` configure `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, and `Referrer-Policy`.
