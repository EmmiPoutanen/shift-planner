# 002 — Implementation and testing plan

Status: Approved by the user on 2026-12-02; implementation authorized. Implements [SPEC.md](./SPEC.md).

## 1. Capture the behavior to preserve

- Capture the current validated `createFixture()` output for an exact comparison
  during the fixture rewrite. Keep the existing scenario assertions as independent
  behavioral checks, rather than replacing them with a snapshot test alone.
- Capture desktop/mobile screenshots and representative computed styles before
  changing CSS. Cover 390, 850, 1190, 1191, 1499, and 1512 px widths to include the
  current layout modes and important breakpoint boundaries. Include absent, free,
  unavailable, locked, unresolved, and sheet states.
- Use only temporary local test databases and synthetic fixtures. Do not reset the
  development database or overwrite unrelated working-tree changes.

## 2. Make fixture definitions explicit

- Keep `src/demo/fixture.ts` as the public builder. Add focused data modules under
  `src/demo/` for explicit employee/site definitions, schedules, and travel data
  where separating them makes the declarations easier to inspect.
- Declare capabilities by stable ID, including Eeva's window-cleaning skill,
  Iida's shorter day, vehicle access, and previous site experience. Display names
  must not select business attributes.
- Represent each employee's two-week calendar with explicit scheduled work and
  available/unavailable days off. Use readable time values and named day states;
  preserve the original jobs and their IDs when assembling the snapshot.
- Store the existing travel values as an explicit keyed table. Keep the Aino,
  Eeva, and Lauri Thursday examples visibly identifiable in the seed data/comments.
- Keep assembly small and deterministic. Reuse existing snapshot/domain validation
  and reject invalid references; do not build a generic scheduling-data generator.
- Verify exact old/new snapshot equality, independent fixture instances, and
  independence from declaration ordering/display names. Retain all existing
  workload, weekend, availability, absence, travel, and ranking tests.

## 3. Establish shared HTTP contracts

- Add a shared `src/api/demo-contract.ts` module containing the existing command
  schemas and inferred command, scheduling-action, session, bootstrap, preview,
  and error response types/schemas. It must not import server-only code.
- Reuse these contracts in the route and client helper. Use overloads or a small
  explicit command/response mapping so callers cannot choose an unrelated return
  type. Treat parsed JSON as unknown until validated.
- Replace `Record<string, unknown>` action callbacks with the scheduling action
  union, and use typed API errors plus safe extraction of unknown-error messages.
  Keep the route's current validation and persistence behavior.
- Add focused client tests using mocked HTTP responses for transport behavior;
  continue using the real database tests for scheduling and persistence integrity.
  Include type assertions for command and response inference.

## 4. Extract cohesive workspace components

- Extract `WeeklySchedule` for week navigation, loading/empty states, the schedule
  table, and its legend; extract `ScheduleDayCell` for one employee/day's status,
  totals, absence information, and selection button.
- Extract `WeekOverview` for weekly metrics and `UnresolvedJobs` for the actionable
  unresolved list and its empty state. Keep calculations based on the domain
  engine rather than copying scheduling rules into components.
- Move help and reset presentation into focused demo panel components, which may
  share one small module. Leave application chrome in `Workspace` unless an
  extraction removes a clear responsibility; do not create tiny wrapper components.
- Retain session/refocus/revision logic, selection, request handling, notices, and
  sheet coordination in `Workspace`. Preserve day-panel keys and preview revision
  checks from the preceding bug fixes.
- Import scenario-help metadata separately from full fixture construction so the
  presentation dependency does not need to pull in the seed builder/data.
- Run types and the existing browser workflows after the extraction.

## 5. Consolidate CSS without redesigning

- Resolve each repeated property's currently effective value, including
  specificity, media queries, state selectors, and source order.
- Fold the typography/compact-table/branding correction blocks into the relevant
  rules. Keep intentional absent/free/unavailable and responsive rules grouped
  clearly. Remove provably obsolete declarations/selectors within this scope.
- Keep the existing stylesheet approach and tokens. Do not add a CSS framework,
  module migration, arbitrary specificity increases, or new `!important` fixes.
- Compare computed styles at the recorded widths and inspect representative
  desktop/mobile screenshots, including the daily and replacement sheets. Correct
  regressions rather than updating the visual baseline to accept them.

## 6. Final verification and acceptance

- Run `npm run check` and `npm run test:e2e` against the production build and an
  isolated test database. Use Node 24 if available; otherwise report the runtime
  verification gap. Add no dependencies to obtain an alternate runtime.
- Review all touched files for behavior drift, unsafe casts, accidental server
  imports in the client, stale CSS, unnecessary abstractions, and unrelated edits.
- Record executed checks, visual comparisons, and remaining gaps in this change's
  `VALIDATION.md`. Do not claim hosted Turso/Vercel verification.
- After implementation acceptance, update the main architecture description and
  relevant README notes. Preserve the completed initial change documentation and
  the accepted business specification.

Approval of this specification and plan authorizes the scoped refactor and local
verification, without dependency additions, commits, pushes, or publication.
