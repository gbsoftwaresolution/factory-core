# Factory Core

Factory Core is a multi-tenant SaaS “core” starter: tenant onboarding, JWT auth, role-based access control (RBAC), and basic audit logging.

## Repo layout

- `api/` — NestJS backend (Prisma + PostgreSQL)
- `web/` — Next.js frontend (starter)
- `docs/` — operational docs

## Prerequisites

- Node.js 20+
- npm
- PostgreSQL (or a Postgres-compatible `DATABASE_URL`)

## Local development

### 1) API (NestJS + Prisma)

```bash
cd api
npm ci
```

Create `api/.env`:

```bash
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/factory_core?schema=public"
JWT_ACCESS_SECRET="change-me"
# Optional
# PORT=3000
```

Initialize the database (pick one):

```bash
# Option A: create a migration (recommended once you’re ready)
npx prisma migrate dev --name init

# Option B: push schema without migrations (quick dev)
# npx prisma db push
```

Run the API:

```bash
npm run start:dev
```

By default it listens on `http://localhost:3000` (override with `PORT`).

### 2) Web (Next.js)

```bash
cd web
npm ci

# Next defaults to 3000; use 3001 to avoid clashing with the API
npm run dev -- -p 3001
```

## API quick check

Public endpoints:

```bash
curl -s http://localhost:3000/health
curl -s http://localhost:3000/version
```

Register (creates a tenant + OWNER membership):

```bash
curl -s -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email":"owner@example.com",
    "password":"password123",
    "fullName":"Test Owner",
    "tenantName":"Acme Inc",
    "tenantSlug":"acme-inc"
  }'
```

Login:

```bash
curl -s -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"owner@example.com","password":"password123"}'
```

Use the returned access token:

```bash
curl -s http://localhost:3000/me \
  -H "Authorization: Bearer <accessToken>"
```

## Docker (optional)

API Docker image exposes `3001` but the app defaults to `3000`, so set `PORT=3001` when running the container:

```bash
docker build -t factory-core-api ./api
docker run --rm -p 3001:3001 \
  -e PORT=3001 \
  -e JWT_ACCESS_SECRET="change-me" \
  -e DATABASE_URL="postgresql://..." \
  factory-core-api
```

Web:

```bash
docker build -t factory-core-web ./web
docker run --rm -p 3000:3000 factory-core-web
```

## Docs

See `docs/ops/` for operational notes.
