# Clinic Management Backend

A TypeScript and Express API for clinic administration, doctor scheduling, patient appointments, and payment processing. The service uses PostgreSQL through Prisma, Redis for runtime state, and BullMQ for asynchronous payment processing.

> **Project status:** This repository contains an evolving backend implementation. The API and database schema are the source of truth; review the route modules and Zod schemas when integrating a client.

## Contents

- [Features](#features)
- [Technology](#technology)
- [Architecture](#architecture)
- [Domain model](#domain-model)
- [API overview](#api-overview)
- [Requirements](#requirements)
- [Configuration](#configuration)
- [Run locally](#run-locally)
- [Build and tests](#build-and-tests)
- [Docker](#docker)
- [Repository layout](#repository-layout)

## Features

- User signup, signin, signout, password-reset links, and password reset
- Clinic creation and clinic-member management
- Doctor profiles and doctor-to-clinic assignments
- Weekly doctor schedules
- Public doctor search and schedule browsing
- Appointment slot availability and appointment booking
- Patient appointments, walk-in registration, lookup, and queue endpoints
- OTP-based appointment lookup
- Razorpay order creation and payment verification
- BullMQ payment jobs with retries and a worker that updates payment and appointment state
- Request validation with Zod, JWT authentication, Redis-backed token revocation, and rate limiting

## Technology

| Area | Technologies used |
|---|---|
| Runtime and API | Node.js, Express 5 |
| Language | TypeScript |
| Request validation | Zod |
| Database access | Prisma 7 |
| Database | PostgreSQL |
| Runtime state and queues | Redis, BullMQ |
| Authentication | JSON Web Tokens, bcrypt |
| Payment provider | Razorpay |
| HTTP security and logging | Helmet, CORS, Morgan |
| Tests | Vitest, Supertest |

The Dockerfile builds and runs the service with Node 24 Alpine. The application selects Prisma's PostgreSQL adapter outside production and its Neon adapter when `NODE_ENV=production`.

## Architecture

```mermaid
flowchart LR
    Client[API client] --> API[Express API]
    API --> Features[Feature routes and handlers]
    Features --> Services[Business services and repositories]
    Services --> Prisma[Prisma]
    Prisma --> PostgreSQL[(PostgreSQL)]
    API --> Redis[(Redis)]
    Features --> Razorpay[Razorpay]
    Features --> Queue[BullMQ payment queue]
    Queue --> Worker[Payment worker]
    Worker --> Razorpay
    Worker --> Prisma
```

Feature code is grouped under `src/features`. Routers connect endpoints to handlers; handlers validate input and form responses; service and repository modules implement business and persistence work. Shared middleware, clients, and utilities live under `src/shared`.

The payment worker is imported by the application module and processes queued payment verification work. Redis is also used for token revocation and rate limiting.

## Domain model

The Prisma schema is in [`prisma/schema.prisma`](prisma/schema.prisma).

| Model | Purpose |
|---|---|
| `User` | Login identity; can own clinics, belong to clinics, and have a doctor profile |
| `Clinic` | Clinic name and location, associated with its owner |
| `ClinicMember` | A user's membership and role within a clinic |
| `Doctor` | Doctor profile linked to a user and creator |
| `DoctorClinic` | Doctor's clinic assignment and clinic-specific fees |
| `DoctorSchedule` | Weekday and time range for a doctor-clinic assignment |
| `Appointment` | Patient, date, time range, appointment status, and booking-payment status |
| `Payment` | Payment amount, mode, type, provider identifiers, and processing status |

The schema defines `OWNER` and `MANAGER` clinic roles, appointment statuses (`PENDING`, `CONFIRMED`, `CANCELLED`), weekdays, payment modes, payment types, and payment/booking-payment statuses. Appointment records have unique idempotency keys and a uniqueness constraint for appointment date, schedule, and patient phone.

Schedule times are stored as minutes after midnight. Some read endpoints format times for display; slot availability returns minutes after midnight.

## API overview

All feature routes are mounted under `/api/v1`. The route prefixes and endpoint constants are maintained in [`src/shared/config/endpoints.ts`](src/shared/config/endpoints.ts).

| Prefix | Purpose |
|---|---|
| `/api/v1/auth` | Signup, signin, signout, current-user lookup, password-reset flow |
| `/api/v1/clinic` | Clinic creation, current user's clinic information, clinic statistics |
| `/api/v1/member` | Create and list clinic members |
| `/api/v1/doctor` | Create doctors and retrieve doctor lists/lookups |
| `/api/v1/schedule` | Create doctor schedules |
| `/api/v1/doctor-clinic` | Assign doctors to clinics and list clinic/doctor associations |
| `/api/v1/public-corner` | Public doctor search, schedules, available slots, and slot booking |
| `/api/v1/patient-module` | Appointments, schedules, queues, walk-in registration, and patient lookup |
| `/api/v1/payments` | Create payment orders and verify payments |
| `/api/v1/appointments` | Appointment status and OTP-based appointment lookup |

The root `GET /` and `HEAD /` endpoints return `ok`. Protected routes use an `Authorization: Bearer <access-token>` header. Request bodies and query parameters are validated by the schemas in the corresponding feature directories.

See [`ENDPOINTS.md`](ENDPOINTS.md) and [`DOCUMENTATION.md`](DOCUMENTATION.md) for additional endpoint details. Endpoint documentation may evolve alongside the handlers; check the current route and schema code for exact behavior.

## Requirements

- Node.js and npm
- PostgreSQL
- Redis
- Razorpay credentials for payment-related functionality

The repository does not declare a Node.js `engines` range in `package.json`. Its Docker image uses Node 24.

## Configuration

The application loads a root `.env` file. The following variables are read by the application:

| Variable | Use |
|---|---|
| `HOST` | Host label displayed in the startup log |
| `PORT` | Port used by the HTTP listener |
| `ALLOWED_ORIGIN` | CORS allowed origin; also used to construct password-reset links |
| `DATABASE_URL` | Runtime PostgreSQL connection |
| `DIRECT_URL` | Prisma CLI datasource URL in `prisma7.config.ts`, including migrations |
| `ACCESS_TOKEN_SECRET` | Access-token signing and verification |
| `REFRESH_TOKEN_SECRET` | Refresh-token signing and verification |
| `REDIS_URL` | Redis connection used by the application and BullMQ |
| `RAZORPAY_TEST_API_KEY` | Razorpay client key ID |
| `RAZORPAY_TEST_KEY_SECRET` | Razorpay key secret; also used for payment verification |

Create `.env` with values appropriate to your own environment. Do not commit credentials or secrets.

```env
HOST=
PORT=
ALLOWED_ORIGIN=
DATABASE_URL=
DIRECT_URL=
ACCESS_TOKEN_SECRET=
REFRESH_TOKEN_SECRET=
REDIS_URL=
RAZORPAY_TEST_API_KEY=
RAZORPAY_TEST_KEY_SECRET=
```

`HOST`, `PORT`, `ALLOWED_ORIGIN`, `DATABASE_URL`, `ACCESS_TOKEN_SECRET`, `REFRESH_TOKEN_SECRET`, and `REDIS_URL` are checked by the startup readiness check. Razorpay settings are read by the payment client but are not part of that readiness check.

`DATABASE_URL` is used by the runtime Prisma adapter. Prisma CLI configuration reads `DIRECT_URL` for schema migrations. Configure both for the database environment you intend to use.

## Run locally

Install dependencies:

```bash
npm install
```

Configure `.env`, ensure PostgreSQL and Redis are available, then start the development server:

```bash
npm run dev
```

`npm run dev` starts `tsx watch src/server/server.ts`; it does not apply database migrations automatically. Apply migrations with Prisma when preparing a database:

```bash
npx prisma migrate deploy
```

The application starts listening on the configured `PORT` after it connects to Redis. Check the actual host, port, and database connection values in your local environment.

## Build and tests

| Command | What it does |
|---|---|
| `npm run build` | Generates the Prisma client, compiles TypeScript, and runs `tsc-alias` |
| `npm run typecheck` | Generates the Prisma client and type-checks without emitting output |
| `npm test` | Runs the Vitest test suite once |
| `npm run test:watch` | Runs Vitest in watch mode |
| `npm run lint` | Runs the configured ESLint command |
| `npm start` | Deploys Prisma migrations, then starts the compiled server |

The current tests cover validation, password utilities, JWT utilities, and HTTP-level signup/signin flows. The auth integration tests mock Prisma and Redis; they do not require a live database or Redis instance.

## Docker

The [`Dockerfile`](Dockerfile) defines dependency, build, and runtime stages. It exposes port `5000` and runs the compiled server directly. The container command does not run migrations; arrange database migrations separately before or during deployment.

## Repository layout

```text
prisma/
  schema.prisma          Database schema
  migrations/            Database migrations
src/
  features/              Feature routers, handlers, services, repositories, and schemas
  generated/prisma/      Generated Prisma client
  server/                Express app and process startup
  shared/                Clients, configuration, middleware, queues, and utilities
```

Additional project references:

- [`ENDPOINTS.md`](ENDPOINTS.md) — endpoint reference
- [`DOCUMENTATION.md`](DOCUMENTATION.md) — broader API documentation
- [`FRONTEND_DESIGN_PLAN.md`](FRONTEND_DESIGN_PLAN.md) — frontend design planning document
- [`thingstobuild.md`](thingstobuild.md) — project build-notes document
