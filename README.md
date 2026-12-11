# Global Microgravity Forum India 2027

Official web application for the **Global Microgravity Forum India 2027** (`https://www.microgravityindia.com/`), taking place 15–16 February 2027 at Cambridge Institute of Technology, Bengaluru, India.

## Overview

The platform provides:

- Public information pages, international organizing alliance wall, venue media gallery, preliminary booth inventory, and programme placeholders.
- Private **Expression of Interest** and **Sponsorship Enquiry** intake forms with honeypot, per-IP rate limiting, and per-email rate limiting.
- Admin administration dashboard (`/admin`) for reviewing expressions of interest, delegate applications, sponsorship slots, exhibitor passes, VIP Lounge grants, credential checks, and test-mode activation controls.
- Gated **Delegate Account** (`/delegate`, `/registration`), **Exhibitor Portal** (`/exhibitor-portal`), and **GMF Business Connect** (`/business-connect`) portals (kept inactive by default until explicit organizer activation).

## Technology Stack

- **Frontend:** React 19, TypeScript, Tailwind CSS v4, Radix UI, Lucide Icons
- **Routing & Data:** TanStack Start, TanStack Router, TanStack Query
- **Server Runtime:** Vite 8 + Nitro (`node-server` preset)
- **Backend & Auth:** Supabase (PostgreSQL, Auth, Row-Level Security, `SECURITY DEFINER` RPCs)
- **Validation & Testing:** Zod v4, Vitest, ESLint, Prettier

## Prerequisites

- **Node.js** 22+ (tested with v24.18.0) and **npm** 10+
- A **Supabase** project (for Auth, PostgreSQL, and RLS-protected persistence)

## Local Installation

```sh
# 1. Install dependencies
npm install

# 2. Create local environment file from template
cp .env.example .env
```

Edit `.env` with your Supabase project credentials. Note: Public pages also render safely locally in fail-closed mode when Supabase environment variables are unset (all commercial/auth switches remain disabled).

## Development & Build Commands

| Command             | Description                                                  |
| ------------------- | ------------------------------------------------------------ |
| `npm run dev`       | Start Vite development server with HMR                       |
| `npm run build`     | Build production client and Nitro SSR server into `.output/` |
| `npm run preview`   | Preview the production `.output/` build locally              |
| `npm run typecheck` | Run TypeScript type checking (`tsc --noEmit`)                |
| `npm run lint`      | Run ESLint + Prettier checks across the repository           |
| `npm run format`    | Format all files with Prettier                               |
| `npm test`          | Run the Vitest unit and security test suite                  |

## Environment Setup

See [`.env.example`](.env.example) for required variables:

- `VITE_SUPABASE_URL` & `VITE_SUPABASE_PUBLISHABLE_KEY` (public client config)
- `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SERVICE_ROLE_KEY` (server-only config; never expose `SUPABASE_SERVICE_ROLE_KEY` to browser code)
- `DATABASE_URL` (PostgreSQL connection string for migrations)

## Database Setup

SQL migrations live in [`drizzle/migrations/`](drizzle/migrations) (`0000` through `0010_security_hardening.sql`) and define all tables, RLS policies, capacity/activation triggers, VIP/exhibitor guards, and Business Connect slot locking. Apply them sequentially to your Supabase PostgreSQL instance before enabling authentication or admin portals.

## Deployment & Audits

- Deployment instructions: [`DEPLOYMENT.md`](DEPLOYMENT.md)
- Codebase audit: [`CODEBASE_AUDIT.md`](CODEBASE_AUDIT.md)
- Security audit: [`SECURITY_AUDIT.md`](SECURITY_AUDIT.md)
- Lovable migration log: [`MIGRATION_REPORT.md`](MIGRATION_REPORT.md)
