# 002 — Validation

Date: 2026-12-02. Implementation is ready for acceptance. No commit, push,
database migration, or deployment was performed. No dependencies were added.

## Implemented

- `fixture.ts` is a small assembly function. People/sites, dated itineraries,
  synthetic travel, and scenario help are explicit typed data in separate files.
  Comments explain availability, workload units, and the absence/no-replacement/
  long-travel scenarios. Names and declaration positions no longer choose skills,
  vehicle requirements, routes, or days off.
- `Workspace` now coordinates session data, requests, selection, and sheets.
  Weekly schedule, day cells, summary, unresolved work, and demo panel content have
  their own cohesive components. Scenario help imports no seed builder/data.
- Shared Zod HTTP contracts provide command-specific responses, typed scheduling
  callbacks, validated client payloads, and typed HTTP errors. Existing endpoint,
  server validation, and persistence behavior are preserved.
- Repeated CSS correction blocks were consolidated into base/state/breakpoint
  rules. Obsolete day-cell count styling was removed. The data-dependent inline
  workload-bar width remains appropriate and unchanged.

## Executed successfully

- Exact deep equality between the captured pre-refactor fixture and the new
  `createFixture()` output, including all records, ordering, and travel values.
- `npm run check`: formatting, ESLint, strict TypeScript, 49 Vitest tests, and
  the Next.js production build.
- `npm run test:e2e`: all ten Chromium workflows passed against the production
  build and a separately migrated temporary database. This includes all three
  preview/session regression tests from the preceding review.
- New tests cover independent fixtures, rename/reorder independence, invalid
  authored times/references, API response inference, invalid command types,
  malformed payloads/JSON, HTTP statuses, and network failures.
- Typecheck-only negative command examples use `@ts-expect-error`; type checking
  would fail if those malformed commands became accepted.
- A dedicated before/after browser comparison captured initial and absence states
  at 390, 850, 1190, 1191, 1499, and 1512 px. All twelve captured computed-style
  datasets match exactly. All fourteen PNG screenshots match byte-for-byte,
  including the day and replacement sheets. Desktop and mobile output inspected.
- The comparison initially detected a two-pixel mobile heading-margin difference
  caused by shorthand/longhand source order. The responsive rule was corrected;
  the final comparison has no differences.
- Stylesheet inspection found no repeated exact selector within the same media
  context. Intentional state and responsive selectors remain.
- `git diff --check` passed. Source changes were reviewed against a pre-refactor
  copy because the initial application files are still untracked in this checkout.

The existing session-replacement browser mock now includes `fresh: true`, matching
its real bootstrap response contract; workflow assertions were not weakened.

## Limits and acceptance

The available runtime was Node.js 22.18.0. The project's declared Node.js 24 runtime
was not installed, so these checks do not establish Node 24 compatibility. No
hosted Turso/Vercel checks, remote CI run, other-browser validation, or full
assistive-technology audit is claimed.

The fixture declarations are deliberately longer than the old generator: each
actual choice is visible as data rather than hidden in arithmetic. This makes
editing the fixed demo understandable without introducing another generator.
Main architecture/README updates remain subject to implementation acceptance,
as required by AGENTS.md. Existing business requirements remain unchanged.

## Follow-up validation — 2026-12-02

The user confirmed that the current application wording is correct. Browser tests
now check the current legend labels and the site name "Prisma Kauppalan toimisto".
The available-day explanation is asserted in its schedule cell. Application code,
wording, and scheduling behavior were not changed. README formatting was corrected
with Prettier without changing its wording.

Executed successfully after these corrections:

- `npm run check`: Prettier, ESLint, TypeScript, all 56 Vitest tests, and the
  production build.
- `npm run test:e2e`: all 12 Chromium workflows against the production build and
  an isolated temporary database.
- `git diff --check`.

These checks used Node.js 22.18.0. Node.js 24, hosted Turso/Vercel, and remote CI
remain unverified in this follow-up.

## Node.js 24 verification — 2026-12-02

- README passed its standalone Prettier check.
- `npm run check` passed on Node.js 24.18.1 with npm 11.16.0: formatting,
  ESLint, TypeScript, all 56 Vitest tests, and the production build.
- The Chromium rerun passed 11 of 12 workflows. The bootstrap retry test received
  the application's session-creation rate-limit response instead of a session.
  The browser suite shares one database and creates 11 sessions; completing
  within one database-clock minute exceeds the configured 10-session limit.
  Earlier passing runs do not establish deterministic browser-suite success.
- Test isolation for the creation counter remains unresolved. Hosted Turso/Vercel
  and remote CI remain unverified.

## Browser test isolation correction — 2026-12-02

Resolved the rate-limit failure identified above. Playwright now shares a unique
temporary database directory with its server and workers. Both browser suites use
an automatic fixture that atomically clears sessions and the creation counter
before each sequential test. The fixture never reads the application's
`DATABASE_URL`, and its database client closes before browser interaction starts.
The server still migrates and removes the temporary database for each run.

Production application code, session limits, browser assertions, and retry settings
were not changed. No dependencies were added. README documents the test isolation.

Executed successfully with Node.js 24.18.1 and npm 11.16.0:

- `npm run check`: formatting, ESLint, TypeScript, all 56 Vitest tests, and the
  production build.
- `npm run test:e2e -- --repeat-each=3`: all 36 browser executions passed in one
  run (12 workflows repeated three times) in 20.7 seconds. This exercises more
  session creations than the shared minute limit permits without test isolation.
- Prettier checks for the updated README and this validation record, and
  `git diff --check`.

The database reset relies on the configured single worker; parallel browser
execution would require separate databases and servers. Hosted Turso/Vercel and
remote CI remain unverified.
