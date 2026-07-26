# Job Tracking App

A modern job application tracker built with a Node.js backend and a Next.js frontend. It helps you manage applications, track progress by status, view monthly trends, monitor employer interest, and sync data from bdjobs in real time.

## Live Demo

- [jobtracking-258yc1m1c-rimon5.vercel.app](https://vercel.com/rimon5/jobtracking/GTU9m7ffWPCWQ6Ppm6Mk6SNMWQeX)

## Features

- Secure login for the dashboard
- Add, update, and delete job applications
- Filter applications by status
- Search by company, role, or location
- View applications grouped by month
- Track employer interest and profile activity
- Real-time updates through Socket.IO
- Automatic and manual bdjobs sync support

## Tech Stack

- Frontend: Next.js, React, Tailwind CSS, Framer Motion, Three.js
- Backend: Node.js, Express, MongoDB, Mongoose, Socket.IO

## Project Structure

- backend/ — API server, authentication, MongoDB models, and bdjobs sync service
- frontend/ — Dashboard UI and client-side application logic

## Getting Started

### Prerequisites

- Node.js 18 or higher
- npm
- MongoDB instance

### 1. Install dependencies

```bash
cd backend && npm install
cd ../frontend && npm install
```

### 2. Configure environment variables

Create a backend environment file using the existing example as a guide:

```bash
cp backend/.env.example backend/.env
```

Fill in values for:

- MONGO_URI
- PORT
- AUTH_EMAIL
- AUTH_PASSWORD
- AUTH_SECRET
- BDJOBS_ACCESS_TOKEN
- BDJOBS_REFRESH_TOKEN
- BDJOBS_USER_ID
- BDJOBS_GID
- BDJOBS_SYNC_INTERVAL_MIN

Create the frontend environment file:

```bash
cd frontend
cp .env.example .env.local
```

Example:

```env
NEXT_PUBLIC_API_URL=http://localhost:5001
```

### 3. Run locally

Terminal 1 — backend:

```bash
cd backend
npm run dev
```

Terminal 2 — frontend:

```bash
cd frontend
npm run dev
```

Open http://localhost:3000 in your browser.

## API Overview

The backend exposes endpoints for health checks, authentication, job management, and bdjobs sync.

### Main endpoints

- GET /api/health
- POST /api/auth/login
- GET /api/jobs
- GET /api/jobs/stats
- POST /api/jobs
- PUT /api/jobs/:id
- DELETE /api/jobs/:id
- POST /api/sync/bdjobs

## Deployment

The frontend is designed for deployment on Vercel, and the backend should be deployed to a Node.js hosting service such as Render, Railway, or similar.

For production deployment, update the frontend environment variable to your live backend URL:

```env
NEXT_PUBLIC_API_URL=https://your-backend-url
```

## Notes

The bdjobs sync depends on valid session values from a logged-in bdjobs browser session. If the sync stops working, refresh the bdjobs tokens in the backend environment file.
