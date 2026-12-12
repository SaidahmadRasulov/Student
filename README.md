# Student Project Showcase Platform

A full-stack educational showcase platform built with **React + Vite + Tailwind CSS** and **Node.js + Express + Google Sheets API**. It reads student groups, student names, and project links dynamically from Google Sheets (`Saidahmad` / `Projects` tab) and highlights **Best Projects** based strictly on **red link text font color**.

## Key Features

- **Exact Red-Link Best Project Detection**: Uses Google Sheets API `spreadsheets.get` with `includeGridData=true` and maps `textFormatRuns[].startIndex` per URL so multi-link cells (e.g., 2 red URLs + 6 blue URLs) count only the red-font links. Cell/row/column background colors and blue hyperlinks are never classified as Best Projects.
- **Zero-Credential Frontend**: All Google Sheets requests and authentication happen strictly on the Node.js backend using Application Default Credentials (ADC) or Service Account Impersonation.
- **Server-Side Caching & Manual Sync**: Caches transformed data in memory with configurable TTL and provides `POST /api/sync` (`SYNC NOW` in `/admin`).
- **Platform Pages**:
  - **Home (`/`)**: Hero, KPI cards (Students, Groups, Projects, Best Projects), quick navigation, recently added projects.
  - **Groups (`/groups`)**: Group cards with student, project, and Best Project counts + search/filter.
  - **Students (`/students` & `/students/:id`)**: Student directory and individual portfolio pages.
  - **Projects (`/projects`)**: Full project catalog with search, group, column, and Best-only filters.
  - **Best Projects (`/best-projects`)**: Dedicated showcase of red-font Best Projects.
  - **Random Best Project (`/random`)**: Roulette picker supporting all groups or a specific group with graceful empty-group handling.
  - **Presentation Mode (`/presentation`)**: Full-screen stage for parents and teachers with keyboard navigation (`←`, `→`, `Space`, `F`, `Esc`).
  - **Admin Dashboard (`/admin`)**: Connection status, last sync time, cache status, error diagnostics, and `SYNC NOW`.

## Prerequisites

- **Node.js** 18+ and **npm** 9+
- **Google Cloud Authentication** (Application Default Credentials or Service Account Impersonation) with read access (`https://www.googleapis.com/auth/spreadsheets.readonly`) to spreadsheet `1aTPi9wYQAsEoOz0KhaXd0qnp5Gf0JBx55ZpBIB944YQ`.

## Setup & Running Locally

### 1. Authenticate with Google Cloud (ADC)

Using `gcloud` CLI locally:
```bash
gcloud auth application-default login \
  --scopes=https://www.googleapis.com/auth/spreadsheets.readonly,https://www.googleapis.com/auth/cloud-platform
```
Or, if using Service Account Impersonation, set `IMPERSONATE_SERVICE_ACCOUNT` in `backend/.env` (and grant your ADC identity the `roles/iam.serviceAccountTokenCreator` role on that service account).

### 2. Start the Backend

```bash
cd backend
cp .env.example .env
npm install
npm test      # Run Best Project detection & data transformer tests
npm run dev   # Starts Express API on http://localhost:4000
```

### 3. Start the Frontend

In a separate terminal:
```bash
cd frontend
npm install
npm run dev   # Starts Vite dev server on http://localhost:5173
```

Open `http://localhost:5173` in your browser.

## REST API Endpoints

- `GET /api/health` — Server health, Sheets connection status, and cache state
- `GET /api/stats` — Aggregate counts, recent projects, and sync metadata
- `GET /api/groups` — Group summaries (`?search=`)
- `GET /api/students` — Student list (`?group=&search=`)
- `GET /api/students/:id` — Single student portfolio
- `GET /api/projects` — All projects (`?group=&category=&bestOnly=true&search=`)
- `GET /api/best-projects` — Only red-font Best Projects (`?group=&search=`)
- `GET /api/random-best-project` — Random Best Project (`?group=&excludeId=`)
- `POST /api/sync` — Force immediate Google Sheets refresh and cache update
