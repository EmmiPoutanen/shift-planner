# Initial implementation — validation

Date: 2026-12-01. Local implementation is ready for user review; publication and
hosted compatibility verification remain pending. No commit, push, or deployment
was performed. Main SPEC/ARCHITECTURE updates wait for implementation acceptance.

## Executed successfully

- Clean `npm ci` using Node.js 24.23.0; audit reported zero vulnerabilities.
- `npm run check`: Prettier, ESLint, strict TypeScript, 33 Vitest tests, and
  the Next.js production build.
- `npm run test:e2e`: seven Chromium workflows against the production-built
  application and a separately migrated temporary SQLite database.
- `npm run db:migrate`: local initialization and repeat application.
- `npm run db:generate`: patched generator runs and reports no schema changes.
- `git diff --check`; environment/database files are ignored.
- Desktop and narrow-screen screenshots inspected for layout, drawer behavior,
  readable status text, white/navy styling, and horizontal schedule access.

## Acceptance coverage

| Criteria | Evidence |
| --- | --- |
| AC-01–03 | Browser week/day navigation, next/empty week, fixed calendar, daily itinerary, focus return, and locked-day checks. |
| AC-04–07 | Domain and browser full/partial absence and removal; overlapping absence, endpoint, travel-only impact, preserved jobs, and recalculated routes tested. |
| AC-08–11 | Domain eligibility, incoming/outgoing travel, day-off availability, vehicle/skills, ranking tie-breaks, short-day/eight-hour boundary and workload tests. |
| AC-12 | Browser replacement confirmation, refreshed counts, persistence on reload; domain tests preserve job identity/time/requirements. |
| AC-13–14 | Browser no-candidate, simulated request, retained unresolved status, and simulated cancellation workflows. No messaging integration exists. |
| AC-15–17 | Real-database cookie-session isolation, unchanged read state, expiry/reset, forged replacements, invalid payload/origin, concurrency/revision rejection, resource caps, SQL checks, and transaction rollback. Browser isolation, stale request, and locked server mutation verified. |
| AC-18 | Complete seeded schedules validated; scenario hints and repeatable fixtures exercised in tests. |
| AC-19 | Browser keyboard/Escape/focus return and narrow-screen interaction; simulated bootstrap failure/retry; manual screenshot inspection. Full assistive-technology audit is not claimed. |

## Implementation details established through testing

- Scheduling changes use a single conditional snapshot update, not row locks.
- Creation uses a short-lived client for its write transaction. This avoids a
  native libSQL failed-BEGIN statement preventing subsequent COMMIT on a reused
  connection. The standard read/update client remains shared; the driver/schema
  and migrations are the same in all environments.
- Webpack is selected explicitly because the execution environment rejected the
  local process/port used by Turbopack's CSS compiler. Production builds succeed.
- A transitive esbuild override fixes the older Drizzle Kit loader's audit issue;
  clean install and migration generation were verified afterward.
- ESLint 9 is retained for compatibility with the Next.js plugins' peer ranges.
  npm emits its upstream deprecation notice; lint passes and audit is clean.

## Remaining verification and delivery gaps

- Turso/Vercel accounts and credentials have not been connected. No public URL,
  hosted transaction/transport checks, or hosting traffic-limit configuration
  can be claimed. Follow README deployment and remote smoke instructions.
- GitHub Actions configuration is included but has not run on GitHub because
  the repository has not been pushed.
- Chromium is tested; Firefox/WebKit and a full accessibility audit are deferred.
- Sessions are short-lived demo data. Cleanup is visit-triggered, and the bounds
  on session creation/storage do not eliminate general public traffic costs.

## Review corrections verified (2026-12-01)

- Shift-planner branding, home/office-only sites, and the office window-cleaning
  no-replacement scenario are implemented. Removed the requested slogans, sidebar
  reassurance, duplicate header help button, coffee icons, and table/page footers.
- Cleaning and travel have explicit labels in daily table cells. Weekends have
  no availability or jobs. Weekday workload variation (three to eight hours) and
  one or two days off per employee/week have regression coverage.
- All 32 unit/integration tests, seven Chromium workflows, format/lint/type checks,
  and the production build passed after these changes. Desktop screenshot reviewed.
- Existing demo sessions preserve their edits; reset loads the revised fixture.
