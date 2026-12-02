# 002 — Demo maintainability refactor

Status: Approved by the user on 2026-12-02; implementation authorized.
User clarification: prioritize the simplest understandable fixture, explicit demo
values, and comments explaining the choices.

## Purpose

Make the fixture, stylesheet, workspace components, and HTTP contracts easier to
understand and safely change. This is a behavior-preserving refactor of the demo.
The accepted application specification and scheduling rules remain in force.

## Observed problems

- Fixture data is deterministic, but parallel arrays and numeric positions decide
  employee capabilities, days off, working hours, job sites, and scenario behavior.
  Site names determine cleaning skills. Several arithmetic formulas encode data
  choices without explaining their intent.
- Later CSS blocks repeatedly replace earlier declarations, including declarations
  inside responsive rules. Reading a component's original rule does not reveal
  its final appearance.
- `Workspace` combines session/request coordination, weekly summaries, unresolved
  work, table rendering, per-day presentation, and demo panel content.
- Client requests return untyped JSON and actions accept generic records, while
  HTTP command schemas exist only inside the server route. Error handling relies
  on unchecked casts to errors with HTTP statuses.

## Required outcome

### Fixture

- Express employee/site capabilities and the two weeks of availability and work as
  typed, explicit data associated with stable identifiers and dates.
- Replace position-dependent business choices, skill inference from display names,
  interdependent parallel arrays, and silent substitute-site selection with
  readable declarations. Loops may assemble data, create dates, and assign stable
  job IDs; they must not invent eligibility or workload choices from array order.
- Keep travel synthetic and explicit, with a complete table independent of the
  order of employee/site declarations. Document the purpose of the demo scenarios.
- Preserve the current fixture's identities, dates, availability, daily limits,
  jobs, ordering, travel values, and scenario outcomes. Existing sessions and reset
  semantics remain unchanged. No migration or fixture versioning is introduced.
- Every call returns independent mutable snapshot data; one session must never
  mutate the seed definitions or another session's fixture.
- Invalid fixture definitions fail clearly rather than being silently repaired.

### CSS

- Consolidate successive overrides into the relevant base, state, and responsive
  rules, and remove declarations made obsolete by the consolidation.
- Preserve the current rendered layout, colors, typography, table scrolling,
  responsive behavior, and focus treatment. Respect selector specificity and
  breakpoint order when moving declarations.
- Keep the dynamic inline width of the workload bar. A data-dependent width is
  appropriate here. Do not convert the application to a new styling system.

### Components

- Keep `Workspace` responsible for session data, request lifecycle, week/selection
  state, notices/errors, and sheet coordination.
- Extract cohesive components for the weekly schedule, employee/day cell, weekly
  overview, unresolved jobs, and demo help/reset panel content. Preserve existing
  day and resolution panels.
- Components receive explicit typed data and callbacks. Do not copy session state
  into children or add a global store, generic component framework, or dependency.
- Preserve semantics, accessible names, keyboard/focus behavior, loading and error
  states, and the three previously fixed preview/session refresh behaviors.

### API typing

- Define shared HTTP command schemas and inferred types, response contracts, and
  typed scheduling callbacks, used by the client and route handler.
- Give reads, bootstrap, preview, and mutations their appropriate response types;
  eliminate untyped JSON escaping from the API helper and generic action records.
- Validate response shapes with the existing Zod dependency. Malformed responses
  must produce explicit feedback rather than being treated as valid data.
- Use a small typed API error and safe unknown-error handling instead of unchecked
  casts for HTTP status checks.
- Preserve the endpoint, request/response fields, status codes, Finnish feedback,
  origin/body validation, server authority, and revision/expiry protections.

## Acceptance criteria

1. The refactored fixture matches a captured pre-refactor snapshot and satisfies
   the existing scheduling/scenario tests. Independent calls do not share mutable
   data. Changing declaration order or display names does not change capabilities
   or route choices associated with an identifier.
2. The stylesheet has no appended correction blocks for earlier design iterations.
   Intentional state and responsive overrides remain explicit. Representative
   computed styles and desktop/mobile screenshots agree with the baseline.
3. `Workspace` coordinates the application; schedule/day-cell presentation and the
   other identified sections have cohesive component boundaries and typed props.
4. Type checking rejects invalid command shapes and distinguishes preview results
   from session data. Client tests cover valid responses, HTTP errors, malformed
   responses, and network failures.
5. All existing unit/integration and browser regressions pass, including stale
   preview retry, pending-preview input locking, and replacement-session refresh.
6. Formatting, lint, strict type checking, relevant automated tests, and production
   build pass. Verification limitations are recorded honestly.

## Scope limits

No changes to scheduling policy, demo scenarios, visual design, persistence,
database schema, authentication, deployment, dependencies, or supported browsers.
No commit, push, or publication is authorized by this specification.
