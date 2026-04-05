# Finance Dashboard (MERN)

Full-stack finance dashboard assignment: **MongoDB**, **Express**, **React (Vite)**, **Node.js**, with **JWT authentication**, **role-based access control**, **aggregated dashboard APIs**, **validation**, **rate limiting**, **soft delete** for records, **pagination**, **search**, and **OpenAPI docs** (Swagger UI).

## Prerequisites

- Node.js 18+
- MongoDB running locally (default `mongodb://127.0.0.1:27017/finance_dashboard`) or a hosted URI

## Quick start

### 1. API server

```bash
cd server
cp .env.example .env
# Edit .env if needed (MONGODB_URI, JWT_SECRET)
npm install
npm run dev
```

On startup (non-production), the API **creates the three README demo users if they are missing**, so you can log in without running `npm run seed`. Use `npm run seed` only when you want a **full reset** (deletes all users and records, then recreates demo data).

API: `http://localhost:5000`  
Health: `GET http://localhost:5000/health`  
Swagger UI: `http://localhost:5000/api/docs`

### 2. Web client

```bash
cd client
npm install
npm run dev
```

App: `http://localhost:5173` (proxies `/api` to port 5000)

### 3. Demo accounts (auto-created in dev, or via `npm run seed`)

| Email                 | Password    | Role    |
|-----------------------|------------|---------|
| admin@zorvyn.local    | Admin123!  | admin   |
| analyst@zorvyn.local  | Analyst123!| analyst |
| viewer@zorvyn.local   | Viewer123! | viewer  |

## Role model and permissions

| Role    | Dashboard summaries | List/get records | Create/update/delete records | Manage users |
|---------|---------------------|------------------|------------------------------|--------------|
| viewer  | yes                 | no               | no                           | no           |
| analyst | yes                 | yes (read-only)  | no                           | no           |
| admin   | yes (all users’ data optional) | yes | yes (soft delete; permanent delete admin-only) | yes |

**Assumptions (documented):**

- **Ownership:** Each record has `owner` and `createdBy`. Non-admin users only see and aggregate **their own** records. Admins see **all** records by default; optional `userId` (dashboard) or `ownerId` (records list) filters scope to one user.
- **Viewer vs analyst:** Viewers align with “dashboard only”: they use summary endpoints and **cannot** hit the records CRUD list API. Recent activity is exposed **inside** the dashboard summary payload (aggregated slice), not via the full records API.
- **Self-registration:** `POST /api/auth/register` cannot assign `admin`; only `viewer` or `analyst`. Admins are created by another admin or via seed.
- **Inactive users:** Cannot log in; JWT validation rejects inactive accounts.
- **Soft delete:** `DELETE /api/records/:id` sets `deletedAt`. `DELETE /api/records/:id/permanent` removes the document (admin only).

## API overview

Base path: `/api`

- **Auth**
  - `POST /auth/register` — body: `email`, `password`, `name`, optional `role` (`viewer`|`analyst`)
  - `POST /auth/login`
  - `GET /auth/me` — Bearer JWT
- **Users (admin)**
  - `GET /users` — query: `page`, `limit`, `search`, `role`, `isActive`
  - `POST /users`, `GET /users/:id`, `PATCH /users/:id`, `DELETE /users/:id`
- **Records**
  - `GET /records` — query: `page`, `limit`, `type`, `category`, `from`, `to`, `search`, `ownerId` (admin)
  - `POST /records`, `GET /records/:id`, `PATCH /records/:id`, `DELETE /records/:id` (soft)
  - `DELETE /records/:id/permanent` (admin only)
- **Dashboard**
  - `GET /dashboard/summary` — query: `from`, `to`, `userId` (admin), `recentLimit`  
    Returns: `totalIncome`, `totalExpenses`, `netBalance`, `categoryTotals`, `recentActivity`, `monthlyTrend`, `weeklyTrend`

**Auth:** `Authorization: Bearer <token>`

**Errors:** JSON `{ success: false, message, details? }` with appropriate HTTP status (400 validation, 401 auth, 403 RBAC, 404, 409 duplicate, 429 rate limit).

## Extra features included

- JWT bearer authentication
- `helmet`, `cors`, `morgan`
- Rate limiting (stricter on `/api/auth`)
- express-validator on inputs
- Swagger UI at `/api/docs`
- Jest + Supertest smoke tests (`server/npm test`)

## Scripts

| Location | Command    | Purpose        |
|----------|------------|----------------|
| server   | `npm run dev` | API with `--watch` |
| server   | `npm run seed` | Reset DB + demo data |
| server   | `npm test`     | Unit/smoke tests |
| client   | `npm run dev`  | Vite dev server |
| client   | `npm run build`| Production build |

## Tradeoffs

- **Single MongoDB database** for simplicity (no separate analytics store).
- **Weekly trend** uses MongoDB `$week` (ISO-ish); useful for trends, not strict calendar reporting.
- **Tests** cover RBAC matrix and `/health` without a live DB to keep CI simple; full integration tests can be added with a test MongoDB URI.

## Project layout

```
server/src/     Express app, models, routes, middleware, services, validators
client/src/     React UI, auth context, dashboard charts (Recharts)
```

This project is intended for assessment: clear structure, explicit permissions, and documented assumptions over production hardening.
