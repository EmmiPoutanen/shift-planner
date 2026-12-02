# Shift-planner — implemented architecture

## Application structure

A Next.js App Router modular monolith using React, strict TypeScript, and the
Node.js runtime. Tailwind CSS and selected shadcn-style/Radix primitives support
the weekly table and accessible sheets. Development/builds explicitly use Webpack.

| Location                    | Responsibility                                                                              |
| --------------------------- | ------------------------------------------------------------------------------------------- |
| `src/features/scheduling/`  | Finnish workspace, schedule/day/resolution views, demo panels, and local interaction state. |
| `src/components/`           | Shared navigation shell and reusable UI controls in `ui/`.                                  |
| `src/api/`                  | Browser API client and shared request/response contracts.                                   |
| `src/domain/`               | Pure interval, availability, travel, workload, absence, eligibility, and ranking functions. |
| `src/demo/`                 | Deterministic fictional fixture and scenario hints.                                         |
| `src/app/api/demo/route.ts` | GET snapshot; POST bootstrap, preview, scheduling commands, and reset.                      |
| `src/server/`               | Zod validation, session ownership, persistence, and HTTP errors.                            |

The client uses the shared engine for display; the server independently validates
mutations. Session responses are private/non-cacheable. There is no separate
backend, Server Action duplication, polling service, or external scheduling API.

`app/page.tsx` renders the scheduling `Workspace`, which owns session/request and
selection state. `AppShell` renders the sidebar and top bar, receiving navigation
callbacks and page content from the workspace. Scheduling components stay within
their feature folder; they use shared UI controls and the demo API client.

## Persistence and consistency

Drizzle ORM uses `@libsql/client/node` with the same SQLite schema and committed
SQL migrations locally and on hosted Turso libSQL. Local execution uses a file;
no Docker or database server. Hosted configuration uses a URL/token and rejects
local files on Vercel. Migrations run explicitly, not during builds or requests.

The public demo is hosted on Vercel.

- `demo_sessions`: token-hash key, complete JSON-text snapshot, revision, and
  creation/expiry timestamps. SQL checks protect JSON size/validity and metadata;
  Zod/domain validation protects snapshot structure, references, and schedules.
- `demo_guard`: singleton creation-rate counter, touched only for new sessions.
- Scheduling writes atomically replace a snapshot where token hash, expected
  revision, and current database-clock expiry match, incrementing revision.
  Reset follows the same path; duplicate/stale writes fail without overwriting data.
- Creation uses a short libSQL write transaction for rate/cap checks, bounded
  cleanup, and insertion. Its client is short-lived to isolate a tested native
  failed-BEGIN issue; ordinary reads/updates share a client.
- SQLite serializes writers. Calculations occur outside write transactions;
  contention has bounded retries, while uncertain commits require refresh.

## Sessions, safeguards, and verification

Random opaque tokens use HTTP-only, SameSite=Lax cookies, Secure in production;
only hashes are stored. Sessions expire after two hours without renewal. Requests
are session-scoped, mutation origins/input are validated, and secrets stay server-side.

Limits: 100 stored sessions, 10 new sessions/minute, 16 KiB request bodies, and
256 KiB snapshots. Creation deletes at most 20 expired rows. No cron or general
per-request database counter; reads remain read-only. General traffic protection
is a hosting concern and is not yet configured or verified.

Vitest covers domain logic and real file-backed database integration/concurrency.
Playwright tests critical workflows in Chromium. GitHub Actions is configured for
formatting, lint, types, tests, and build without database services or hosted secrets.
Local checks have passed. Hosted API checks passed on 2 December 2026 for session
isolation, absence preview/save, reassignment, simulated messages, input/origin
validation, stale-write rejection, and reset preserving expiry. Interactive browser
verification of the hosted UI and remote CI status remain unverified.
