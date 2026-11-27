# Automation Control Center

Production-grade dashboard for the Automation Template — view test runs, investigate failures, explore artifacts, and analyze execution trends.

## Quick Start

```powershell
cd "Automation Control Center"
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

Copy `.env.example` to `.env` to configure mock vs real API mode.

## Features (v1 — complete)

- **Dashboard** — KPIs, execution health, trend charts, failure distribution, recent runs, global filters
- **Test Runs** — sortable table, filters, export CSV/JSON/PDF (client + server), run detail, compare runs
- **Scenario Investigation** — failure analysis, artifact explorer + preview, steps, timeline, logs, video, screenshots, network
- **Explorer** — execution tree + artifact tree + file preview panel
- **Analytics** — pass/fail/failure trends, duration, browser/env usage, top failures, flaky vs consistent, daily/weekly/monthly toggle
- **Global Search** — runs, scenarios, exceptions, tags
- **Settings** — React Hook Form, dark/light/system theme, artifact path, default filters, notifications, cloud sync
- **Sidebar** — collapsible on desktop, drawer on mobile

## Version 2 (complete)

- Live failure analytics from real runs
- RBAC route guards (viewer role restrictions)
- Notifications (browser, Slack webhook, email log)
- Cloud artifact sync to remote path
- Server-side PDF export
- Auto-refresh, live monitoring, heatmap, keyboard shortcuts, parallel viz

## Tech Stack

React, TypeScript, Vite, Tailwind CSS v4, shadcn-style UI primitives, TanStack Query/Table, Recharts, Framer Motion, Heroicons, Monaco Editor, react-player, React Hook Form, Zod

## Data

- **Mock mode (default):** `VITE_USE_MOCK=true` — uses `src/api/mock/`
- **API mode:** `VITE_USE_MOCK=false` + `VITE_API_BASE_URL` — calls REST endpoints (see `docs/dashboard.md`)

## Documentation

See [docs/dashboard.md](../docs/dashboard.md) for API contract and framework integration plan.
