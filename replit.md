# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Auth**: JWT (jsonwebtoken), mock WebAuthn + OTP flows

## Application: Passwordless Campus Authentication System

### Features
- **Biometric (mock WebAuthn) login**: Student ID → challenge → verify → JWT
- **OTP login**: Student ID → 6-digit OTP → verify → JWT
- **User registration**: Student ID, email, full name
- **Student dashboard**: Profile, registered devices, register new device
- **Admin dashboard**: Paginated audit logs table (admin role only)

### Demo Users
- Admin: `ADM001` (biometric or OTP)
- Student: `STU001` (biometric or OTP)

### Auth Flow
- JWT stored in `localStorage` under key `campus_auth_token`
- Protected routes check token validity via `/api/auth/me`
- Admin routes require `role: "admin"` in JWT

## Structure

```text
artifacts-monorepo/
├── artifacts/              # Deployable applications
│   ├── api-server/         # Express API server
│   │   └── src/
│   │       ├── lib/auth.ts     # JWT sign/verify, requireAuth/requireAdmin middleware
│   │       └── routes/
│   │           ├── auth.ts     # /auth/* routes (challenge, verify, otp, register, me, devices)
│   │           └── admin.ts    # /admin/logs route
│   └── campus-auth/        # React + Vite frontend
│       └── src/
│           ├── pages/          # login, register, dashboard, admin, not-found
│           ├── components/     # auth-provider, layout, ui components
│           └── App.tsx         # Router setup
├── lib/                    # Shared libraries
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
│       └── src/schema/
│           ├── users.ts        # users table
│           ├── devices.ts      # devices table
│           └── audit_logs.ts   # audit_logs table
└── ...
```

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` which sets `composite: true`. The root `tsconfig.json` lists all packages as project references.

- **Always typecheck from the root** — run `pnpm run typecheck`
- **`emitDeclarationOnly`** — only emit `.d.ts` files during typecheck
- **Project references** — when package A depends on package B, A's `tsconfig.json` must list B in its `references` array

## Root Scripts

- `pnpm run build` — runs `typecheck` first, then recursively runs `build` in all packages that define it
- `pnpm run typecheck` — runs `tsc --build --emitDeclarationOnly` using project references

## Packages

### `artifacts/api-server` (`@workspace/api-server`)

Express 5 API server. Routes at `/api/*`.

- `pnpm --filter @workspace/api-server run dev` — run the dev server
- `pnpm --filter @workspace/api-server run build` — production esbuild bundle

### `artifacts/campus-auth` (`@workspace/campus-auth`)

React + Vite frontend (served at `/`).

- `pnpm --filter @workspace/campus-auth run dev` — run dev server

### `lib/db` (`@workspace/db`)

Database layer using Drizzle ORM with PostgreSQL. Tables: users, devices, audit_logs.

- `pnpm --filter @workspace/db run push` — push schema to DB

### `lib/api-spec` (`@workspace/api-spec`)

OpenAPI spec + Orval codegen. Run: `pnpm --filter @workspace/api-spec run codegen`
