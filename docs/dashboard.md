# Dashboard

The **Automation Control Center** is a React dashboard for viewing test execution results, investigating failures, and analyzing trends.

## Location

- UI: `Automation Control Center/`
- API server: `Automation Control Center/server/`
- Framework JSON output: `reports/dashboard/`

## Quick start (mock data)

```powershell
cd "Automation Control Center"
npm install
npm run dev
```

Open http://localhost:5173

## Live data from test runs

### 1. Run tests (TypeScript)

```powershell
cd packages\typescript
$env:AUTO_ENV="dev"
$env:AUTO_HEADLESS="true"
npm run test:registration
```

This writes:

```
reports/dashboard/
  index.json              # run index
  run-{id}.json           # run manifest
  run-{id}/scenarios/     # per-scenario detail JSON
  heatmap.json            # execution heatmap data
  live.json               # only while tests are running
```

### 2. Start API + dashboard

```powershell
cd "Automation Control Center"
copy .env.example .env
# Edit .env: VITE_USE_MOCK=false

npm run dev:all
```

- API: http://localhost:3001/api/health
- UI: http://localhost:5173 (proxies `/api` to the server)

### 3. View real runs

Open **Test Runs** — your latest `Arise HALO Registration` run appears with real metadata, scenarios, logs, and failure screenshots.

## Environment variables

| Variable | Description |
|----------|-------------|
| `VITE_USE_MOCK` | `true` = sample data, `false` = read from API |
| `VITE_API_BASE_URL` | Optional API base (empty uses Vite proxy) |
| `ACC_API_PORT` | API server port (default 3001) |
| `AUTO_RUN_NAME` | Run name in dashboard (set in npm scripts) |

## API endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/health` | Health check |
| GET | `/api/live` | Live execution status |
| GET | `/api/dashboard` | KPIs + trends |
| GET | `/api/runs` | List runs |
| GET | `/api/runs/:id` | Run detail |
| GET | `/api/runs/:runId/scenarios/:id` | Scenario investigation |
| GET | `/api/analytics` | Charts + heatmap |
| GET | `/api/search?q=` | Unified search |
| GET | `/api/runs/export/pdf` | Server-side PDF export |
| GET | `/api/notifications/config` | Notification preferences |
| PUT | `/api/notifications/config` | Save notification preferences |
| POST | `/api/notifications/test` | Send test notification |
| GET | `/api/cloud/status` | Cloud sync status |
| POST | `/api/cloud/sync` | Sync artifacts to remote path |

## Framework integration

`packages/typescript/src/core/reporting-engine.ts` emits dashboard JSON on every suite run:

- Listens to `suite:start`, `scenario:start`, `scenario:end` events
- Writes `reports/dashboard/run-{timestamp}.json`
- Per-scenario files with steps, errors, screenshot paths
- Execution metadata (machine, git branch, browser, etc.)

## Version 2 features

| Feature | Status |
|---------|--------|
| Execution heatmap | Done |
| Keyboard shortcuts (`?`) | Done |
| Live monitoring banner | Done |
| Auto-refresh | Done |
| Parallel execution viz | Done |
| Live failure analytics | Done — from real scenario JSON |
| RBAC route guards | Done — viewer blocked from Settings/Analytics |
| Notifications | Done — email log, Slack webhook, browser alerts |
| Cloud sync | Done — copy artifacts to configured remote path |
| Server-side PDF export | Done — `GET /api/runs/export/pdf` |

## Status colors

| Status | Color |
|--------|-------|
| Passed | Green |
| Failed | Red |
| Skipped | Yellow |
| Running | Blue |
| Not Executed | Gray |
