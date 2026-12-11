# Codebase Audit — Global Microgravity Forum India 2027 (`microgravityindia.com`)

**Audit Date:** 2026-12-10  
**Scope:** Complete repository inspection, architecture review, Lovable dependency audit, security evaluation, and build/dependency optimization.

---

## 1. Original Architecture & Technology Stack

- **Frontend Framework:** React 19, TypeScript (`strict: true`), TanStack Start (`@tanstack/react-start`), TanStack Router (file-based routing under `src/routes/`), TanStack Query (`@tanstack/react-query`)
- **Styling & UI Primitives:** Tailwind CSS v4 (`@tailwindcss/vite`), custom GMF design system (`src/styles.css`), Radix UI Dialog & Slot, `lucide-react`
- **Server Runtime & Bundler:** Vite 8 + Nitro (`node-server` / edge-compatible `src/server.ts` fetch entrypoint) + `h3`
- **Validation & Utilities:** Zod v4 (`zod`), `qrcode`
- **Database & Auth:** Supabase (`@supabase/supabase-js`) backed by PostgreSQL with Row-Level Security (RLS) and SQL migrations managed under `drizzle/migrations/` (`drizzle-kit`)
- **Testing & Tooling:** Vitest (`jsdom`), Testing Library, ESLint 9, Prettier 3

---

## 2. Directory Structure (Post-Remediation)

```text
.
├── .env.example                 # Sanitized environment template
├── .gitignore                   # Ignores .env*, build artifacts, node_modules
├── AGENTS.md                    # Project architecture rules (Lovable block removed)
├── CODEBASE_AUDIT.md            # This audit report
├── DEPLOYMENT.md                # Independent build, DB, and deployment guide
├── MIGRATION_REPORT.md          # Detailed Lovable-to-standalone migration log
├── SECURITY_AUDIT.md            # OWASP Top 10 review & remediation log
├── README.md                    # Developer setup and operational guide
├── drizzle.config.ts            # PostgreSQL migration config (DATABASE_URL)
├── drizzle/migrations/          # SQL schema, RLS, triggers, and security hardening (0000–0010)
├── public/
│   ├── assets/                  # 39 localized images, logos, and venue video
│   ├── favicon* / og-image.png  # Generated site icons and share preview image
│   ├── robots.txt               # Disallows private portals (/admin, /delegate, /business-connect, /exhibitor-portal)
│   └── site.webmanifest
├── src/
│   ├── assets/                  # 39 local asset metadata pointers (*.asset.json)
│   ├── components/
│   │   ├── gmf/                 # GMF editorial, home, gallery, admin, and portal components
│   │   └── ui/                  # Active UI primitives (button.tsx, input.tsx, textarea.tsx)
│   ├── integrations/supabase/   # Browser & server Supabase clients, auth middleware, cron auth
│   ├── lib/                     # Shared domain rules, server functions, server guards, rate limiter
│   ├── routes/                  # TanStack Start file-based routes + __root.tsx + sitemap.xml
│   ├── test/                    # Vitest suite (8 files, 83 tests)
│   ├── router.tsx
│   ├── server.ts                # Custom fetch wrapper with SSR error handling & security headers
│   ├── start.ts                 # Global request/function middleware (CSRF, auth attacher, error handler)
│   └── styles.css
├── supabase/config.toml
├── tsconfig.json
├── vite.config.ts               # Standalone Vite + TanStack Start + Tailwind + Nitro config
└── vitest.config.ts
```

---

## 3. Problems Identified During Audit

| Category                                          | Severity     | Finding                                                                                                                                                                                                                                                                                                                                            | Resolution                                                                                                                                                                             |
| ------------------------------------------------- | ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Platform Lock-In & Credentials**                | **Critical** | `.env` containing `lovable.cloud` proxy URL, project ID, and publishable key was present in the archive and `.env` was not listed in `.gitignore`.                                                                                                                                                                                                 | Deleted `.env`, added `.env` and `.env.*` (except `.env.example`) to `.gitignore`, created `.env.example`.                                                                             |
| **Auth / Account Linking**                        | **High**     | `requireSupabaseAuth` used `getClaims(token)` without validating live user status or `email_confirmed_at`, while downstream handlers linked records (`gmf_registrations`, `gmf_exhibitors`, `bc_eligible`) by `claims.email`.                                                                                                                      | Switched to live `supabase.auth.getUser(token)` and only populate `claims.email` when `user.email_confirmed_at` is set.                                                                |
| **Platform Lock-In**                              | **High**     | Build (`@lovable.dev/vite-tanstack-config`), OAuth (`@lovable.dev/cloud-auth-js`), iframe `postMessage` auth broker (`previewAuthStorage.ts`), runtime error telemetry (`lovable-error-reporting.ts`), `drizzle.config.ts` (`LOVABLE_DB_MIGRATION_URL`), `cron-auth.ts` (`LOVABLE_CRON_SECRET`), and `.lovable/` metadata tied the app to Lovable. | Removed all Lovable packages, files, and references; replaced with standalone Vite config and native Supabase Google OAuth.                                                            |
| **Broken External Media Paths**                   | **High**     | 52 `.asset.json` files referenced `/__l5e/assets-v1/...` (Lovable's internal asset proxy), causing broken images/video outside Lovable hosting.                                                                                                                                                                                                    | Downloaded assets locally into `public/assets/`, removed 13 unused draft assets, and updated all active `.asset.json` pointers to `/assets/...`.                                       |
| **SSR Crash Without Env Vars**                    | **High**     | `attachSupabaseAuth` invoked `supabase.auth.getSession()` during SSR and initial client hydration even when Supabase env vars were absent, causing `/` to fail with HTTP 500 locally.                                                                                                                                                              | Added `isSupabaseConfigured()` guard, skipped client session attachment on SSR/unconfigured environments, and added fail-closed `publicInventory` defaults when DB env vars are unset. |
| **Missing Security Headers**                      | **Medium**   | `src/server.ts` set no `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy`, `Strict-Transport-Security`, or `Content-Security-Policy`.                                                                                                                                              | Added centralized `applySecurityHeaders` wrapper in `src/server.ts` for all responses.                                                                                                 |
| **Missing Rate Limiting & URL Validation**        | **Medium**   | `submitSponsorship` lacked rate limiting, neither public form had IP-based rate limiting, and `sponsorshipSchema.website` accepted `javascript:` / `data:` URLs via `z.url()`.                                                                                                                                                                     | Restricted `website` to `http:` / `https:`, added hourly per-email DB rate limit on `submitSponsorship`, and added sliding-window per-IP rate limiting (`rate-limit.server.ts`).       |
| **DB Error Leakage & Concurrency**                | **Medium**   | `commercial.functions.ts` forwarded raw Postgres `error.message` strings; `bcRespond` could double-book the same participant across two tables in one slot under concurrency.                                                                                                                                                                      | Centralized `safeDbError` allowlist in `server-guards.server.ts`; added migration `0010_security_hardening.sql` with advisory-locked slot conflict trigger and sponsorship index.      |
| **Cross-Request Error State**                     | **Medium**   | `error-capture.ts` monkey-patched `console.error` globally and cached `lastCapturedError` in a module-level singleton across requests.                                                                                                                                                                                                             | Removed global mutable state and `console.error` monkey-patching; kept pure `describeError` formatter.                                                                                 |
| **Dead Code & Dependency Bloat**                  | **Low**      | 43 unused shadcn UI files, 1 unused hook (`use-mobile.tsx`), 13 unused draft media files (~3.2 MB), `vite-tsconfig-paths`, and 38 unused npm packages (including deprecated `recharts@2.x` and `drizzle-orm`/`postgres`) inflated the repo and produced ESLint/Vite warnings.                                                                      | Removed unused UI files, hook, draft assets, and unused dependencies (`101` packages pruned from `node_modules`).                                                                      |
| **Duplicate Server Guards & Client Logout Cache** | **Low**      | `requireAdmin` / `checkAdmin` and verified email extraction were duplicated across 4 server function files; logout did not clear React Query's in-memory cache; `/delegate` and `/exhibitor-portal` lacked `noindex` meta tags.                                                                                                                    | Extracted `server-guards.server.ts`, called `queryClient.clear()` on sign-out, added `noindex,nofollow` to `/delegate` and `/exhibitor-portal`, and stripped `\r` in `.ics` exports.   |

---

## 4. Migration Requirements Summary

All codebase-level migration work is complete. External infrastructure cutover requires:

1. Provisioning a standalone Supabase project and applying `drizzle/migrations/0000_*.sql` through `0010_security_hardening.sql`.
2. Rotating any credentials previously associated with the Lovable Cloud environment (`SUPABASE_SERVICE_ROLE_KEY`, publishable key, admin passwords, cron secrets).
3. Configuring Google OAuth redirect URLs in Supabase Auth and setting environment variables from `.env.example` in your hosting platform.
