# 001 — Implementation and testing plan

Status: Approved by the user on 2026-12-01; implementation authorized.

Implements the [approved specification](./SPEC.md), with the user-requested
libSQL/Turso database choice and white / #000C54 palette. Business rules and
AC-01–19 remain unchanged. No implementation or installation before plan approval.

## 1. Delivery priorities and scope

The main deliverable is a polished Finnish scheduling workspace that makes the
absence-to-replacement workflow immediately understandable. Prioritize a usable
weekly table and clear decisions over infrastructure or extra features.

- One dashboard with daily and resolution sheets, not a collection of admin pages.
- Realistic seeded schedules, full/partial absence, explainable recommendations,
  whole-job reassignment, unresolved work, simulated messages, and reset.
- Minimal durable session isolation and server-side scheduling validation.
- No extra reports, charts, CRUD editors, employee portal, real messaging,
  onboarding wizard, drag-and-drop scheduling, or automatic optimization.
- No Docker, database server, Redis, background worker, cron, login, realtime
  infrastructure, fixture upgrade system, or generic repository framework.

## 2. UI direction and supervisor workflow

### Visual language

- White is the main surface/background. Use #000C54 for primary buttons, selected
  controls, and key accents; primary buttons have white text. These supplied
  colors are the design reference; further website palette research is unnecessary.
- Use restrained neutral grays for secondary text, borders, and unavailable areas.
  Reserve semantic colors for absence, unresolved work, and success, always with
  text/icons. Do not make every cell a colored card or rely on color alone.
- Clear typography, generous but practical spacing, aligned time/hour values,
  subtle dividers, and consistent control sizes. No decorative charts, unrelated
  imagery, dark-mode variant, animation system, or separate design-system project.
- Use a few shared Tailwind tokens and selected shadcn/ui primitives. Keep the
  product visually cohesive without introducing a component showcase.

### Primary workspace

- A compact header with product name and week navigation. A small demo banner
  shows fictional-data notice, simulated date, expiry information, and reset.
- The employee-by-day table is the dominant element: seven days, readable names,
  clear dates/today marker, cleaning/travel hours, remaining capacity, and explicit
  absence, day-off, unavailable, and past-day labels. Keep detailed jobs in the sheet.
- Make day cells easy to select with mouse or keyboard. Keep row/day headers
  understandable when horizontally scrolling on smaller screens.
- Put the unresolved count and actionable job list beside or directly above the
  table. Unassigned work must remain visible independently of employee rows.
- Show concise Finnish scenario hints so a first-time visitor can find a meaningful
  absence example without setup. No tutorial or guided-tour subsystem.

### Inspect, decide, and confirm

1. Select an employee/day to inspect chronological jobs, travel, and availability
   in a sheet without losing the selected week.
2. Register a full/partial absence; preview affected whole jobs and reasons, then
   confirm. Keep unaffected work intact and show the updated unresolved list.
3. Open an unresolved job; show every eligible candidate in ranked order, projected
   workload, added travel, and plain-language suitability. Excluded employees and
   their reasons are in a secondary expandable section.
4. Confirm a replacement and visibly refresh the table, job status, workload,
   and candidate counts. Show a short Finnish success message.
5. With no replacement, clearly offer leaving unresolved or previewing a simulated
   cancellation/rescheduling message. Explicitly say no real message is sent.

Use one sheet context at a time rather than stacked drawers/modals. Confirmations
must name the affected job/person. Preserve form input on recoverable errors;
show stale-data refresh guidance, actionable validation, loading, empty, busy,
and success states. Locked days explain why changes are unavailable.

Keyboard access, visible focus, labels, accessible status feedback, focus return,
and readable contrast are part of the implementation. Desktop is primary; narrow
screens keep the same workflow through scrolling and an appropriately sized sheet.

## 3. Stack and local development

| Area | Choice |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Application | Next.js App Router, React, strict TypeScript; one application using the Node.js runtime. |
| Runtime | Node.js 24 LTS, npm and lockfile, supported patched Next.js 16 and compatible React. Pin compatible stable versions during setup. |
| UI | Tailwind CSS, selected shadcn/ui sheets/dialogs, buttons, inputs, labels, badges, and skeletons. Semantic HTML table; no grid/scheduling library. |
| Database | Local SQLite file through libSQL; hosted Turso libSQL. Same @libsql/client/node driver, Drizzle SQLite schema, and committed SQL migrations everywhere. |
| Validation | Zod at environment/request/snapshot boundaries; pure TypeScript scheduling logic. |
| Quality | Vitest, Playwright Chromium, ESLint, Prettier, TypeScript, GitHub Actions. |
| Hosting | Vercel application and Turso libSQL database. |

Use only necessary UI dependencies and small setup helpers such as tsx/types.
No alternate database adapter, PostgreSQL pool helper, state-management framework,
query-cache framework, or date library is planned.

```sh
npm ci
cp .env.example .env.local
npm run db:migrate
npm run dev
```

The example environment supplies `DATABASE_URL=file:./data/demo.db`. Create the
data directory in the migration script and resolve relative paths consistently.
Hosted configuration uses a libSQL URL plus server-only `DATABASE_AUTH_TOKEN`.
Local development/tests require no account, token, server, or network after
package installation. Ignore database files and journal/WAL/SHM sidecars in Git.

Use Drizzle's libSQL migrator and the identical reviewed migration files locally,
in CI, and on Turso. No schema push or migration on page requests/builds. Confirm
native driver support and production bundling during setup. Explicitly target
Turso's libSQL offering, not its newer engine with different SDKs. See the
[Drizzle guide](https://orm.drizzle.team/docs/get-started/turso-new).

## 4. Small architecture and scheduling engine

- Keep `src/app`, `src/components`, `src/domain`, `src/server`, and `src/demo`, plus
  migrations and tests. Do not add architectural layers without a concrete need.
- Domain functions have no UI/database dependencies. Implement interval subtraction,
  travel feasibility, workload, absence impact, mandatory eligibility, and ranking
  exactly as specified. Use ISO dates and integer minutes; no implicit host timezone.
- Use one deterministic fixture: 10 employees, 12 sites, two weeks beginning
  2026-11-30 and 2026-12-07; simulated today is Wednesday 2026-12-02. Include all
  required scenarios and a complete fictional travel matrix. Validate initial data.
- Route Handlers are the only HTTP mutation boundary; no duplicate Server Actions.
  Bootstrap uses POST; snapshots/preview/recommendations do not mutate schedules.
- Resolve sessions from the cookie, validate same-origin mutations, and keep
  responses private/non-cacheable. Never trust a client-supplied session identity
  or arbitrary replacement snapshot. All critical rules run on the server.
- Local React state handles forms and selection; useful week/day selection may
  use URL parameters. Refresh after mutations/refocus; no polling or sockets.

## 5. Minimal persistence, sessions, and concurrency

Two tables: `demo_sessions` holds token hash, JSON-text snapshot, revision, and
creation/expiry timestamps; `demo_guard` holds only the session-creation minute
and count. Stable employee/job IDs live inside the visitor's snapshot.

- One random opaque HTTP-only, SameSite=Lax cookie, Secure on hosting. Store only
  its hash; scope all reads/updates to that row. Resolve job references within it.
- Sessions expire two hours after creation, without renewal. Reload/tabs share a
  valid session. Reset restores its fixture without extending expiry.
- Validate snapshot structure and references with Zod/domain checks. Add SQL
  primary-key, JSON validity/size, revision/counter, and timestamp constraints,
  plus an expiry index. Derive totals/recommendations rather than persisting copies.
- Load a snapshot/revision, calculate and validate the whole scheduling change,
  then atomically replace it only where token hash, expected revision, and current
  database-clock expiry still match. Increment revision in the same statement.
  Check affected-row count; zero means reject stale/expired state and refresh.
- Absence changes, reassignment, cancellation, and reset use this same atomic path.
  Reset never resets revision. Duplicate old submissions cannot duplicate work;
  uncertain network outcomes require refresh before another decision.
- Session creation uses the same client's explicit `transaction("write")`
  (BEGIN IMMEDIATE): check creation rate, delete at most 20 expired sessions,
  check row cap, insert session, and update creation count. Roll back/close on
  failure. Use parameterized statements on that handle; Drizzle remains the
  schema/migration and normal query layer. No PostgreSQL row locks or local mutex.
- SQLite serializes writers across the database. Keep transactions short and
  domain calculation outside them. Use a bounded busy wait/retry only when no
  commit occurred, preserving the expected revision; otherwise show retry guidance.
  Never blindly replay stale decisions or uncertain commits.
- Use the primary hosted database without local/read replicas and return the
  committed snapshot/revision on mutation success. No sync protocol or migration
  between snapshot versions. Incompatible development snapshots require explicit reset.

These mechanisms use SQLite's [isolation rules](https://www.sqlite.org/isolation.html)
and libSQL's [write transactions](https://docs.turso.tech/sdk/ts/reference#transaction-modes).
Do not assume generic Drizzle transaction-mode options reach the pinned adapter;
use the explicit libSQL write-transaction API for creation.

## 6. Bounded demo resources

| Limit | Value |
| -------------------------------------------------------- | ----------------------------- |
| Stored sessions, including expired rows awaiting cleanup | 100 |
| New sessions across the demo | 10 per fixed real-time minute |
| Mutation body, checked before full parsing | 16 KiB |
| Serialized snapshot | 256 KiB |

Bootstrap reuses valid sessions without writes. Only new-session creation touches
the guard and performs bounded cleanup. No per-request database counter. Reads,
previews, and recommendations remain read-only; existing sessions remain usable
when creation limits are exhausted. Clearing cookies/reset cannot bypass limits.

Reject excess creation with 429/retry guidance, capacity with a demo-busy state,
and snapshot growth beyond the cap with reset guidance. Never discard changes
silently. Expired mutations fail; a new session explains that prior changes may
have expired. Cleanup is visit-triggered; idle expired rows remain bounded.

Prefer hosting-level API traffic limits where supported, documenting unavailable
protections. No custom IP limiter, CAPTCHA, extra service, or database request log.
These controls limit stored data/session creation, not all public traffic costs.

## 7. Implementation order and review points

| Stage | Deliverable and exit check |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1. UI and fixture | Scaffold the chosen stack and build the Finnish weekly table, daily/resolution sheets, white/navy styling, responsive states, and realistic fixture. Review visual hierarchy and the proposed flow before polishing backend details; fixture interaction is temporary, not acceptance evidence for server rules. |
| 2. Complete core flow | Implement/test the pure engine and minimal persistence. Connect absence preview/removal, candidate explanations, reassignment, unresolved work, and simulated messages. Server validation and refreshed UI satisfy AC-01–14. |
| 3. Finish and verify | Add session/reset/resource checks, complete critical browser tests, inspect accessibility/layout, run quality gates, and document local/hosted setup. Verify AC-15–19 and remove temporary fixture-only mutation paths. |

Tests accompany each stage. The first reviewable result should be the actual
workspace, not an infrastructure-only milestone. Use existing table/sheet patterns
throughout rather than designing separate flows for similar actions.

## 8. Proportionate testing and delivery

- Vitest: interval endpoints, overlapping absence removal, travel on both sides,
  whole-job impact, daily limits, exclusions, deterministic ranking, and seeded
  scenario outcomes. No timezone execution matrix or redundant UI unit tests.
- Integration: use the real production driver/migrations on temporary SQLite files.
  Cover isolation, invalid/locked changes, atomic updates, expiry/reset, creation
  limits/cleanup, size/SQL constraints, and read-only requests leaving data unchanged.
- Focus concurrency checks on same-revision writes, reset versus an old write,
  and simultaneous creation at capacity. Independent clients share the same file;
  assert no lost update/over-allocation and bounded busy handling. No full race matrix.
- Playwright Chromium: full/partial absence through replacement, no-candidate
  alternatives, removal, locked days, reload/reset, two visitors, and stale-tab
  feedback. Include week/day navigation, keyboard/focus, and narrow-screen access.
  Use a production-built server and its own migrated test file. No fixed sleeps.
- CI: npm ci, formatting, lint, strict types, unit/integration tests, production
  build, critical Chromium tests. No database service/container/secrets. Close
  clients and clean temporary files; never clear development or hosted data.
- Manually inspect desktop/narrow layouts, white/navy consistency, contrast, status
  clarity, and the complete supervisor workflow. Record actual checks and gaps.
- Deployment: one server-only libSQL Node client with bounded concurrency/timeouts.
  Require hosted URL/token on Vercel, with no silent local-file fallback. Explicit
  file URLs remain valid for local production tests; NODE_ENV alone is not hosting.
- Keep preview/test and public data separate. Apply migrations explicitly; document
  environment values, local setup, deploy steps, scenario hints, and limitations.
  No separate migration role, cron, rollback playbook, or automated release pipeline.
- When hosting access exists, verify identical migrations and a focused remote
  smoke test for atomic revisions, transaction rollback, isolation, and session cap.
  Missing access is a reported gap, not an assumption of hosted success.
- Deliver the public URL when deployed, source, reproducible README, and check
  evidence. After implementation acceptance, update the main specification and
  architecture. No commits, pushes, paid resources, or publication without authorization.

Plan approval covers this minimal UI-first implementation, the supplied palette,
libSQL/Turso with one driver/schema/migration set, and retained correctness and
resource safeguards. It authorizes implementation, not commits/pushes/publication.
