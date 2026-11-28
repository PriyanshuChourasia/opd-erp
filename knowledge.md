# Knowledge — Doctor ERP (MyClinic)

## What this is

Monorepo for **Doctor ERP / MyClinic** — a single unified clinic management system covering the full patient journey: registration → appointment → token queue → consultation → prescriptions/orders → billing/POS → dispensing. Role-native UIs for ADMIN, DOCTOR, RECEPTIONIST, PHARMACIST, NURSE, and DEVELOPER.

Prod origin: `https://opd.codymitra.com`.

## Repo layout

```
doctor-erp/
├── docker-compose.yml     # postgres_db (:5433 on host) + api + uploads volume
├── turbo.json
├── package.json           # workspace root scripts: build / dev / lint / format / check-types
├── apps/
│   ├── api/               # NestJS 11, port 4000, CJS (no "type":"module")
│   │   ├── prisma/schema.prisma   # 29 Prisma models (README says 34 in places — count the schema)
│   │   ├── prisma/seed.ts         # rich demo data
│   │   └── src/
│   │       ├── main.ts            # raw /health (no prefix), /uploads static, CORS, PrismaExceptionFilter, global ValidationPipe
│   │       ├── app.module.ts      # ConfigModule(global) + ~30 feature modules
│   │       ├── common/            # paginate(), PaginationQueryDto, module-registry, slot-generator, search-query-builder, filters/prisma-exception.filter.ts
│   │       └── auth/              # jwt.strategy, JwtAuthGuard, @Roles + RolesGuard (only wired in users.controller.ts so far)
│   └── clinic-ui/                 # React 19 + Vite + TanStack Router, port 3000
│       └── src/
│           ├── lib/api.ts         # THE http client mirror (~1900 lines). All calls go through here.
│           ├── lib/axios-client.ts# axios + axios-retry, Bearer inject from localStorage, 401 → /login
│           ├── lib/roles.ts       # getHomeRoute / isAdminRole / isSuperAdmin
│           ├── store/             # Redux Toolkit = auth only (user, accessToken, permissions → localStorage)
│           ├── routes/            # file-based; pathless role layouts _dashboard/_pos/_doctor/_receptionist/_patient/_developer
│           ├── layouts/           # per-role chrome (app-sidebar, dashboard-layout, pos-layout, doctor-layout, receptionist-layout, patient-layout, developer-layout, appointments-layout, coming-soon)
│           ├── modules/           # 30+ feature dirs
│           ├── components/ui/     # shadcn/ui (CLI-managed, don't hand-edit)
│           └── index.css          # Tailwind v4 CSS-first config (@import "tailwindcss" + @theme, @tailwindcss/vite plugin)
└── packages/                      # @repo/eslint-config, @repo/typescript-config, @repo/ui (unused)
```

## Commands

From repo root.

```bash
npm install
npm run dev                 # turbo dev — starts all apps
npm run build               # turbo build
npm run lint                # turbo lint
npm run check-types         # turbo check-types
npm run format              # prettier on **/*.{ts,tsx,md}
```

Filter to one app:

```bash
npm run dev -- --filter=api
npm run dev -- --filter=clinic-ui
```

Per app:

| App | Dev | Build | DB |
|-----|-----|-------|----|
| `apps/api` | `nest start --watch` | `nest build` | `npm run db:migrate` / `db:push` / `db:generate` / `db:studio`; seed `npx prisma db seed` (wipe+reseed: `npm run db:seed:fresh` or `-- --fresh`) |
| `apps/clinic-ui` | `vite --port 3000` | `tsc --noEmit && vite build` | — |

Tests: `apps/api` has Jest wired (`npm run test`, `test:watch`, `test:e2e`) but **no real spec files exist yet**. `clinic-ui` has no test runner.

## Environment

Copy `apps/api/.env.example` → `apps/api/.env`. Database is `doctor_erp_v2` (not `doctor_erp`, which holds dead v1 data). JWT env vars: `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `JWT_ACCESS_EXPIRES_IN` (15m), `JWT_REFRESH_EXPIRES_IN` (7d).

## Architecture

```
Browser (clinic-ui :3000, Vite proxies /api AND /uploads → :4000)
        │
        ▼
api (:4000) — NestJS + Passport, JWT, static /uploads serving
        │ Prisma
        ▼
postgres :5433  (docker) / doctor_erp_v2 (local)
```

- Global prefix `api` (`main.ts`). Raw `GET /health` bypasses prefix/pipes/CORS — use it for container healthchecks, not `/api/health`.
- `express.static` serves `process.cwd()/uploads` at `/uploads`.
- Global `PrismaExceptionFilter` maps Prisma errors to HTTP statuses.
- Global `ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true })`.
- CORS: `https://opd.codymitra.com` + any `localhost:*`, credentials enabled.
- **Auth is opt-in per controller**: `@UseGuards(JwtAuthGuard)`. No global APP_GUARD. `@Roles(...)` + `RolesGuard` exist but are only used in `users.controller.ts` — extend that pattern, don't invent new RBAC.
- `RefreshToken` model + refresh env vars exist, but **no `/auth/refresh` endpoint is wired** — login returns access token only.
- **User polymorphism**: `User.userableType/userableId` → `Doctor`/`Patient` etc. `doctors/with-user` endpoints handle Doctor + User + Address atomically.
- **API response shapes**: list endpoints return `{ data, meta }` via `paginate()` (default limit 100, page 1). Single-item domain endpoints return the entity bare. Developer-platform endpoints (`/modules`, `/database-schema`) wrap in `{ data }`.
- **Medicine pricing gap (partial)**: `Medicine` has `price` and admin CRUD exposes it, but `searchMedicines()` still returns `MedicineCatalogItem` without price — POS cart lines stay manually priced. Change `searchMedicines`'s response type before wiring catalog prices into POS.

## Tech stack

- Backend: NestJS 11 + TypeScript (CJS for api), Prisma 5 + PostgreSQL 16, JWT/Passport/bcryptjs.
- Frontend: React 19 + Vite 6 + TanStack Router (file-based) + TanStack Query + Redux Toolkit. Tailwind v4 CSS-first (no PostCSS, no tailwind.config.js) + shadcn/ui (Radix Nova). Forms: react-hook-form + zod + shadcn `Field*` primitives.
- Monorepo: Turborepo + npm workspaces. `@repo/eslint-config`, `@repo/typescript-config`. `@repo/ui` exists but is unused.
- Libs: axios + axios-retry, @tanstack/react-table, recharts, sonner, html2pdf.js, lucide-react, xlsx.

## Coding conventions

- TypeScript strict via `@repo/typescript-config/base.json` (`noUncheckedIndexedAccess: true`).
- `apps/api` is **CommonJS** intentionally (Nest decorator pipeline) — do **not** add `"type":"module"` to `apps/api/package.json`. Everything else is ESM.
- Naming: kebab-case files, camelCase vars/functions, PascalCase components/classes/Prisma models/enums.
- Frontend state: TanStack Query for server state, Redux Toolkit for auth only (typed `useAppDispatch`/`useAppSelector` from `src/store/hooks.ts`).
- HTTP calls must go through `lib/api.ts`'s `request()`/exported functions (or legacy `apiFetch`) — never raw `fetch`/bare `axios`, so JWT injection, retries, and 401 handling apply.
- shadcn components are CLI-managed: `npx shadcn@latest add <name> --overwrite`. The classic `Form` component doesn't exist in this registry — use the `field` primitives with RHF `register()`/`formState.errors`.

## Gotchas

- `routeTree.gen.ts` lives in `apps/clinic-ui/src/` (TanStack Router v2 plugin default) — generated, do not edit; import as `./routeTree.gen`.
- Tailwind is v4, no PostCSS. Styling config lives in `src/index.css` + `@tailwindcss/vite` plugin. If npm hoisting hits a build-time-only package, `npm dedupe` at root.
- Clear `apps/clinic-ui/node_modules/.vite` after adding a dependency a route imports directly — stale pre-bundling shows as `Invalid hook call` / `Cannot read properties of null`.
- `nest-cli.json` pins `"builder": "tsc"` and `"deleteOutDir": false` — don't remove either. Without the explicit builder, `nest build`/`nest start` can silently no-op (exit 0, no dist); with `deleteOutDir: true`, watch mode can crash with `Cannot find module dist/main`. If `npm run dev` in `apps/api` throws that, re-run once.
- Stale `*.tsbuildinfo` can make tsc/nest silently skip emitting. If you delete `apps/api/dist` by hand, also delete `apps/api/tsconfig*.tsbuildinfo`, then rebuild.
- `isSuperAdmin()` in `lib/roles.ts` compares against the literal `'Super Admin'` (DB role name casing) while other role checks uppercase first — keep that asymmetry in mind.
- Local Postgres: `doctor_erp` holds dead v1 data — never push/drop against it. Dev uses `doctor_erp_v2`.
- shadcn Sidebar text spans need `min-w-0` (or a grid/min-w-0 wrapper), not just `truncate` — flex children default to `min-width: auto` and overflow the collapsed rail otherwise. See `layouts/` sidebar headers for the fixed pattern.

## Demo logins (after seed)

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@demo.com | password |
| Doctor | doctor@demo.com | password |
| Receptionist | receptionist@demo.com | password |
| Pharmacist | pharmacist@demo.com | password |
