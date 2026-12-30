# TaskFlow — Personal Task Manager (FSD Project)

A full-stack personal task manager built with **React + TypeScript + Vite**, **Node.js + Express + TypeScript**, and **MongoDB** (via **Mongoose**).

- No Docker or Docker Compose
- No GraphQL or unnecessary third-party APIs
- Supports **local MongoDB Community Server** for development and **MongoDB Atlas** for production

---

## Live Links & Repository

| Resource | Status | URL |
|---|---|---|
| GitHub Repository | Ready / Pushed | `https://github.com/rohitgupta1234-gif/taskflow-fsd` |
| Frontend (Vercel) | Pending account sign-in | _Set after Vercel deployment_ |
| Backend API (Render) | Pending Atlas & Render setup | _Set after Render deployment_ |
| Health Check | Pending backend deployment | `<backend-url>/api/health` |

---

## Architecture

```text
Browser (React + Vite SPA on Vercel)
        │  VITE_API_BASE_URL (HTTPS REST JSON)
        ▼
Express.js REST API (Node.js + TypeScript on Render)
        │  MONGODB_URI (TLS connection string, server-side only)
        ▼
MongoDB (Local 127.0.0.1:27017 in dev / MongoDB Atlas in prod)
```

---

## Features

- **Dashboard Statistics**: Total tasks, completed tasks, pending tasks, completion percentage, and progress bar.
- **Full CRUD**: Create, read, update, delete, and toggle completion with title, description, priority (`Low`, `Medium`, `High`), category (`Study`, `Work`, `Personal`, `Other`), optional due date, and automatic timestamps.
- **Search, Filters & Sorting**: Search by title, filter by category, priority, and status, and sort by creation date or due date.
- **Responsive UI**: Sidebar navigation with mobile drawer, Card & Table views, Light & Dark themes, badges, toast notifications, loading states, empty states, error banner with retry, and delete confirmation modal.

---

## Project Structure

```text
taskflow/
├── backend/
│   ├── src/
│   │   ├── config/          # Environment variables & MongoDB connection
│   │   ├── models/          # Mongoose Task model
│   │   ├── routes/          # Express route definitions
│   │   ├── controllers/     # REST API request handlers
│   │   ├── middleware/      # Validation, 404, and error handling
│   │   ├── tests/           # Backend API tests (Vitest + Supertest)
│   │   ├── app.ts           # Express app configuration
│   │   └── server.ts        # Database connection & HTTP server entry
│   ├── .env.example
│   ├── eslint.config.mjs
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── pages/           # Dashboard page
│   │   ├── services/        # Configurable REST API client (VITE_API_BASE_URL)
│   │   ├── types/           # TypeScript interfaces
│   │   ├── hooks/           # Custom hooks (tasks, theme, toasts)
│   │   ├── styles/          # CSS styling with light & dark themes
│   │   ├── tests/           # Frontend tests (Vitest + Testing Library)
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── vite-env.d.ts
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   ├── vercel.json          # SPA fallback routing for Vercel
│   └── vite.config.ts
├── .gitignore
├── package.json
├── render.yaml              # Render Blueprint for backend deployment
└── README.md
```

---

## Local Setup (Windows 11 + PowerShell)

### 1. Verify local MongoDB is running

```powershell
Get-Service -Name MongoDB*
Test-NetConnection -ComputerName 127.0.0.1 -Port 27017
```

If stopped (Administrator PowerShell):

```powershell
Start-Service -Name MongoDB
```

### 2. Install dependencies

```powershell
cd backend; npm install
cd ..\frontend; npm install
```

### 3. Configure environment variables

Copy the example files (never commit `.env`):

```powershell
Copy-Item backend\.env.example backend\.env
```

`backend/.env`:
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/taskflow
CORS_ORIGIN=http://localhost:5173
```

`frontend/.env` is **optional** for local development because Vite proxies `/api` to `http://localhost:5000`.

### 4. Run locally (separate PowerShell terminals)

Terminal 1 (Backend):
```powershell
cd backend
npm run dev
```

Terminal 2 (Frontend):
```powershell
cd frontend
npm run dev
```

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:5000`
- Health check: `http://localhost:5000/api/health`

---

## Testing & Build Commands

From the repository root:

```powershell
npm run lint:backend
npm run typecheck:backend
npm run test:backend
npm run build:backend

npm run typecheck:frontend
npm run test:frontend
npm run build:frontend
```

---

## Production Deployment

### 1. Database — MongoDB Atlas (Free M0 Cluster)
1. Create a free M0 cluster in [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Create a dedicated database user for production (do **not** reuse personal passwords).
3. Configure **Network Access** to allow connections from your hosting provider.
4. Copy the `mongodb+srv://...` connection string with database name `taskflow`.

### 2. Backend — Render (Free Web Service)
A [`render.yaml`](./render.yaml) Blueprint is included in the repo root.
1. In [Render](https://render.com), connect the `rohitgupta1234-gif/taskflow-fsd` repository.
2. Create a Web Service with **Root Directory:** `backend`
   - **Build Command:** `npm install && npm run build`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/api/health`
3. Set environment variables:
   - `NODE_ENV=production`
   - `MONGODB_URI=<your-atlas-connection-string>`
   - `CORS_ORIGIN=https://<your-vercel-domain>.vercel.app`
4. Verify `<your-render-url>/api/health` returns `{"status":"ok","database":"connected",...}`.

### 3. Frontend — Vercel
1. In [Vercel](https://vercel.com), import `rohitgupta1234-gif/taskflow-fsd`.
2. Set **Root Directory:** `frontend` (Framework Preset: **Vite**).
3. Set environment variable:
   - `VITE_API_BASE_URL=https://<your-render-url>.onrender.com/api`
4. Deploy. `frontend/vercel.json` handles SPA route rewrites automatically.
5. Update `CORS_ORIGIN` on Render with the exact deployed Vercel URL and redeploy if changed.

---

## REST API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/` | API status banner |
| `GET` | `/api/health` | Server & MongoDB connection health |
| `GET` | `/api/tasks` | List tasks (`search`, `category`, `priority`, `status`, `sortBy`, `order`) |
| `GET` | `/api/tasks/stats` | Total, completed, pending, and completion percentage |
| `GET` | `/api/tasks/:id` | Get a single task by ObjectId |
| `POST` | `/api/tasks` | Create a new task |
| `PUT` | `/api/tasks/:id` | Update an existing task |
| `PATCH` | `/api/tasks/:id/complete` | Toggle or set task completion |
| `DELETE` | `/api/tasks/:id` | Delete a task |
