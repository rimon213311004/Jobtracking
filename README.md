# Job Tracker

Real-time job application tracker. Applications submitted on bdjobs are pulled in
automatically and pushed to the dashboard over websockets.

- `backend/` — Express + MongoDB Atlas + Socket.IO, and the bdjobs sync service
- `frontend/` — Next.js dashboard with a live 3D hero scene

## Features

- **Sign in** — single fixed account, credentials in `backend/.env`
- **Cards** — every application as a card, filterable by status and searchable
  by company, role, or location
- **By month** — applications grouped by the month you applied, each row showing
  the company, role, and location
- **Interest** — which companies opened your profile and which shortlisted you
- **Live sync** — new applications and employer activity stream in over websockets

> `server/` and `client/` are an earlier prototype and are no longer used.

## Setup

```bash
cd backend && npm install
cd ../frontend && npm install
```

`backend/.env` holds the Mongo connection string, the port, the login credentials
(`AUTH_EMAIL` / `AUTH_PASSWORD` / `AUTH_SECRET`), and the bdjobs session cookies.
`frontend/.env.local` points the dashboard at the API:

```
NEXT_PUBLIC_API_URL=http://localhost:5001
```

## Run

Terminal 1 — API on http://localhost:5001:

```bash
cd backend && npm run dev
```

Terminal 2 — dashboard on http://localhost:3000:

```bash
cd frontend && npm run dev
```

The backend runs a bdjobs sync on boot and then every `BDJOBS_SYNC_INTERVAL_MIN`
minutes (default 5). "Sync bdjobs" in the UI triggers one on demand.

## API

- `GET /api/health` — API and database status
- `POST /api/auth/login` — exchange email + password for a session token

Every route below requires an `Authorization: Bearer <token>` header, as does the
websocket handshake.

- `GET /api/jobs` — list jobs, newest first
- `GET /api/jobs/stats` — counts per status
- `POST /api/jobs` — create
- `PUT /api/jobs/:id` — update
- `DELETE /api/jobs/:id` — delete
- `POST /api/sync/bdjobs` — pull applications from bdjobs now

Socket events: `job:created`, `job:updated`, `job:deleted`, `sync:complete`, `sync:error`.

Statuses: `saved`, `applied`, `interview`, `offer`, `rejected`.

## bdjobs session

The sync authenticates with cookies exported from a logged-in bdjobs browser
session. When `BDJOBS_ACCESS_TOKEN` expires the sync starts failing and the values
in `backend/.env` need to be refreshed from the browser.
