# Haven — Industrial IoT Monitoring

Haven is a full-stack smart-home monitoring dashboard. It provides account-based device management, environmental telemetry charts, AC controls, and a backend simulator for testing device behavior without physical hardware.

> **Current status:** This project is simulator-backed. It is not connected to a physical IoT gateway. The Automations management page was removed; automation APIs and the backend scheduler remain enabled, so previously saved rules may still execute.

## Features

- **Dashboard:** device counts and connectivity, temperature and humidity charts, telemetry history, and active alerts.
- **Device management:** search and filter devices, add or delete devices, and control supported device settings.
- **Device details:** AC power, target temperature, mode, and fan speed; light brightness; and shade position. AC airflow animation changes with fan speed.
- **Simulation:** start or stop periodic AC readings and power-consumption updates; simulated telemetry is stored for charting.
- **Accounts:** signup, login, profile updates, and password changes.
- **Gateway overview:** displays gateway and connectivity information from frontend-provided data.

Dashboard alerts are loaded from `frontend/public/alerts.json`. Gateway data is also currently static. Notification switches are frontend-only preferences and are not persisted.

## Technology

- Frontend: React, React Router, Vite, Tailwind CSS, Recharts, Lucide
- Backend: NestJS and TypeScript
- Database: PostgreSQL
- ORM: Prisma
- Authentication: JWT and bcrypt
- Backend tests: Vitest

## Architecture

The frontend calls the backend through `/api`. During development, Vite proxies `/api` requests to `http://localhost:3001`. Authenticated requests use a bearer token. Device and telemetry endpoints scope records to the signed-in user.

The backend is organized into Auth, Devices, Telemetry, Simulator, and Automations modules. Prisma models include `User`, `Device`, `Telemetry`, `Automation`, and `AutomationAction`.

### Automation backend notice

The frontend route `/automations` redirects to the dashboard. The backend automation module still exposes authenticated rule endpoints and evaluates enabled rules on a 15-second interval. Saved rules are not deleted when the page is removed, and there is currently no frontend for managing them.

## Requirements

- Node.js and npm
- PostgreSQL

## Setup

### 1. Configure the backend

Create `backend/.env` with the database URL and a private JWT signing secret:

```env
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/iot_monitoring?schema=public"
JWT_SECRET="replace-with-a-long-random-secret"
PORT=3001
```

Do not commit `.env` or real credentials.

Ensure the PostgreSQL database named in `DATABASE_URL` exists before applying migrations.

### 2. Install, generate Prisma Client, migrate, and start the backend

```sh
cd backend
npm install
npx prisma generate --config prisma7.config.ts
npx prisma migrate deploy --config prisma7.config.ts
npm run start:dev
```

The backend listens on port `3001` by default. If you change `PORT`, also update the Vite proxy target in `frontend/vite.config.js`.

### 3. Start the frontend

In another terminal:

```sh
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`).

## Main API routes

All routes below are served by the backend without the frontend `/api` proxy prefix.

| Area | Routes | Authentication |
|---|---|---|
| Auth | `POST /auth/signup`, `POST /auth/login` | Public |
| Account | `PATCH /auth/profile`, `PATCH /auth/change-password` | Required |
| Devices | `GET /devices`, `GET /devices/:id`, `POST /devices`, `PATCH /devices/:id`, `DELETE /devices/:id` | Required |
| Telemetry | `GET /telemetry`, `GET /telemetry/device/:deviceId` | Required |
| Simulator | `GET /simulator/status`, `POST /simulator/start`, `POST /simulator/stop` | No guard currently configured |
| Automations | `GET /automations`, `POST /automations`, `PATCH /automations/:id`, `DELETE /automations/:id`, `POST /automations/:id/run` | Required |

## Development checks

```sh
# Frontend
cd frontend
npm run lint
npm run build

# Backend
cd backend
npm run lint
npm run build
npm test
```

## Project layout

```text
backend/
  prisma/                 Prisma schema and database migrations
  src/auth/               Authentication and account endpoints
  src/devices/            Device CRUD and controls
  src/telemetry/          Telemetry retrieval and storage
  src/simulator/          Simulated AC readings
  src/automations/        Automation API and server-side evaluator
frontend/
  src/components/         Dashboard widgets, charts, navigation, and device cards
  src/context/            Authentication state
  src/pages/              Dashboard, devices, simulator, gateway, and settings
  public/                 Static alerts and sample assets
```

## Known limitations

- No live hardware, gateway command channel, or streaming telemetry connection is configured.
- The simulator currently generates readings for AC devices.
- Gateway details and dashboard alerts are static frontend data.
- Notification preference controls do not persist.
- Automation rules can run in the backend but cannot currently be managed through the frontend.
- The full backend test suite currently has auth and telemetry tests that fail because their Nest test modules lack required dependency providers; the focused automation service tests pass.
