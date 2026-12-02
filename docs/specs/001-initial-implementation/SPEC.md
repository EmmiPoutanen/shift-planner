# 001 — Initial implementation

Status: Approved by the user on 2026-12-01; implementation authorized.

## 1. Purpose and scope

Build a publicly accessible, browser-based workforce management demonstration
for a fictional cleaning company. A supervisor must be able to understand weekly
capacity, register an absence, inspect affected jobs, select eligible replacements,
and see consistent updated schedules.

Deliver a finished, visually polished core workflow rather than a complete
workforce management system. Business value, correctness, usability,
maintainability, and appropriate scope are the evaluation priorities.

Included:

- Weekly employee schedule table and daily schedule drawer.
- Full-day and partial-day absences, including absence removal.
- Deterministic, explainable replacement recommendations and reassignment.
- Visible unresolved jobs, cancellation, and simulated client messages.
- Isolated, database-backed demo sessions and individual demo reset.
- Two populated consecutive weeks and realistic synthetic scenarios.

Excluded:

- Employee-facing applications, payroll, invoicing, and customer management.
- Real messages, real personal data, and business-system integrations.
- Actual rescheduling, assignment splitting, teams, and partially completed jobs.
- Automated assignment, joint optimization, and external routing services.
- Shared vehicle allocation, complex authentication, and role management.
- Full employment-law compliance, weekly limits, and statutory rest calculations.
- General editors for employees, sites, availability, and routine schedule creation.

## 2. Language, calendar, and demo time

- Product UI, feedback, and simulated messages are in Finnish. Code identifiers
  are in English.
- Weeks run Monday–Sunday; times use the 24-hour format and Europe/Helsinki.
- Use a fixed simulated Wednesday within a fixed demo week, clearly labelled
  as demo time. Open that week initially; populate it and the following week.
- Determine past days from the simulated date, never the visitor's real date.
- Days before simulated Wednesday remain viewable but are locked against
  schedule, absence, cancellation, and message-simulation changes on the server.
- The entire simulated current day and subsequent days are editable. There is
  no advancing intraday clock or partially completed work simulation.
- Week navigation must remain available. Weeks outside the populated range
  show an explicit empty state rather than invented schedules.
- Jobs, availability intervals, and partial absences stay within a single local
  calendar day. Overnight work is outside scope. Times have minute precision.

## 3. Scheduling model and business rules

### 3.1 Employees and availability

- An employee has required-skill qualifications, site experience, daily
  availability intervals, a daily workload limit, and vehicle access.
- Different employees may have different availability and daily limits.
- Each daily limit is at most 480 minutes. A shorter configured limit remains
  binding; a longer availability window does not increase that limit.
- Distinguish an available day off ("Vapaapäivä – käytettävissä") from an
  unavailable day ("Ei käytettävissä"). Available days off have explicit
  availability intervals and a daily limit and may receive replacements.
- Absences subtract from availability. Unavailable employees are not eligible.
- Availability must cover cleaning and inter-site travel. Explicit unavailable
  intervals may represent breaks; statutory break entitlement is not calculated.
- Vehicle access is an employee capability available for the whole day.
  A site requiring a vehicle excludes employees without it.

### 3.2 Jobs and intervals

- Every job has a site, fictional location, fixed start and end, duration,
  required skills, vehicle requirement, and status.
- A job is assigned to exactly one cleaner or is unresolved or cancelled.
- A replacement takes the complete job at its existing time and duration.
  Splitting, shortening, and automatically moving other jobs are prohibited.
- All required skills must be present; experience is a preference, not eligibility.
- Intervals use an inclusive start and exclusive end. Two intervals overlap
  when each starts before the other ends. Zero or negative durations are invalid.
- Jobs may touch at an endpoint only when the required inter-site travel fits.
- Retain the original employee and scheduled time for absence-related unresolved
  work so the supervisor can understand its origin.

### 3.3 Travel, workload, and capacity

- Use a complete, deterministic matrix of non-negative whole-minute travel times
  between fictional sites; travel within the same site is zero.
- Include one direct travel leg between each consecutive pair of active jobs
  assigned to an employee that day. Exclude travel to the first job from home
  and from the last job to home. Do not model home detours.
- Each travel leg must fit as a contiguous interval between the preceding job's
  end and the following job's start, entirely within effective availability.
- Evaluate both incoming and outgoing travel when inserting a replacement.
  Recalculate the complete resulting day's route rather than simply adding
  the new job's duration to an old total.
- Daily workload equals assigned cleaning minutes plus required inter-site
  travel minutes. Idle gaps, absences, and cancelled or unresolved jobs do not
  count as workload.
- A resulting schedule must not exceed the employee's configured daily limit
  or 480 minutes. Exactly the limit is allowed; one minute over is rejected.
- Remaining daily capacity is the non-negative difference between the daily
  limit and workload. It is not a promise of a continuous available time slot.
- Display cleaning time, travel time, remaining capacity, and availability
  distinctly. An unavailable day must not appear usable because its workload
  happens to be zero.

### 3.4 Absences

- Register one full-day absence or one explicitly timed partial-day absence
  for an employee and editable date. Additional absence records are allowed;
  their combined coverage subtracts from availability without double counting.
- Show a preview of affected jobs before the supervisor confirms an absence.
- Any cleaning overlap makes the entire job unresolved. Jobs are not partially
  completed or split, and jobs touching only an absence endpoint are unaffected
  unless travel feasibility is lost.
- Also identify jobs that cannot be reached because the absence prevents
  required inter-site travel. After removing overlapping jobs, process the
  remaining jobs in time order; if the next job cannot be reached from the
  preceding retained job, mark that next job unresolved and continue checking.
  Show travel as the reason in the preview.
- Save the absence and all resulting job changes atomically. Retained jobs
  keep their employee, time, duration, and requirements.
- Remove affected jobs from active workload and expose them in the unresolved
  list. Preserve their original employee for context.
- Absence removal restores availability but never automatically restores or
  moves unresolved, reassigned, or cancelled jobs. Other overlapping absences
  continue to apply. Explain this behavior before removal.

### 3.5 Replacement eligibility and ranking

A candidate is eligible only if the resulting whole-day schedule satisfies:

1. Effective availability for the full job and required travel.
2. No overlapping assigned jobs.
3. All required skills and vehicle access.
4. Feasible travel between consecutive sites.
5. The configured daily workload limit and eight-hour ceiling.

Show all eligible candidates, ordered lexicographically by:

1. Least additional inter-site travel compared with their current schedule.
2. Greatest remaining daily capacity after taking the job.
3. Previous experience at the site, preferred over no experience.
4. Stable employee identifier as the final deterministic tie-breaker.

- Explain suitability using availability, skills, transport, site experience,
  added travel, and projected workload. Show rejection reasons for excluded
  employees in a secondary view.
- Show the eligible-candidate count for every unresolved job, including zero.
- Recommendations concern one job at a time; they do not reserve employees
  or guarantee a solution for the remaining jobs.
- The supervisor makes the final decision. Refresh affected schedules, totals,
  counts, and recommendations after every successful scheduling change.
- Reassignment preserves the job's identity, site, time, duration, and
  requirements. It changes its employee and resolves its unresolved status.

### 3.6 Unresolved work and simulated client messages

- Unresolved jobs remain visible until assigned or cancelled. Leaving a job
  unresolved requires no destructive action or hidden status change.
- When no candidate qualifies, show that explicitly and offer cancellation,
  a simulated rescheduling request, or leaving the job for later handling.
- Provide Finnish cancellation/rescheduling message previews and an explicitly
  labelled "Simuloi lähetys" action. State that no message is actually sent.
- Confirming simulated cancellation marks the job cancelled locally. It no
  longer consumes workload or appears in unresolved counts; retain its record.
- A simulated rescheduling request records "Siirtopyyntö simuloitu" but leaves
  the job unresolved at its original time. It does not create a new booking or
  imply client agreement. Repeated simulation must not duplicate the job.
- An unresolved job with a simulated request can still be assigned or cancelled.
- Do not collect real contact details or connect a messaging provider.

## 4. Supervisor experience

- The primary workspace is an employee-by-day weekly table with all seven
  days, employee names, workload, remaining capacity, and clear exceptions.
- Make absences, unavailable days, available days off, and locked past days
  distinguishable through text and visual treatment, not color alone.
- Show a visible unresolved-work summary and list independent of employee rows,
  so unassigned work cannot disappear when removed from an employee's schedule.
- Selecting a day opens a daily schedule drawer with jobs in chronological
  order, travel information, site/location, times, duration, skills, vehicle
  requirements, and status. Expose absence registration and removal here.
- Resolve work in a drawer without unnecessarily leaving the weekly workspace.
- Show the proposed replacement's resulting workload before confirmation.
- Provide clear loading, empty, no-candidate, validation-error, stale-data,
  success, and unexpected-error states. Do not silently discard input or imply
  that a failed operation succeeded. Allow safe retry after transient failures.
- Support keyboard operation, labelled controls, visible focus, accessible
  status feedback, and drawer focus management. Keep the table usable on
  smaller screens through appropriate scrolling and accessible detail access.
- Use a polished professional visual design with white surfaces and #000C54
  for primary buttons and accents, as clarified by the user.

## 5. Demo data and session isolation

- Seed 10 fictional employees and 10–15 fictional sites across two populated
  consecutive weeks. The initial schedules must satisfy all scheduling rules.
- Include varied job durations, daily limits, availability, skill sets, vehicle
  capabilities, and previous site experience.
- Provide discoverable, repeatable scenarios for full-day and partial-day
  absences, multiple eligible candidates, scheduling/travel exclusions,
  skill/vehicle exclusions, and a job with no eligible replacement.
- Include both available and unavailable days off and past locked days.
- Use synthetic identities, locations, and client information only.
- Create a separate database-backed dataset for each anonymous browser session,
  identified by an opaque cookie. No sign-in is required.
- Enforce session ownership on every server read and mutation. Client-supplied
  identifiers must not allow access to another session's records.
- Reloads retain changes while the session remains valid. Tabs sharing the
  browser session share its data and must handle stale actions safely.
- Display a small persistent banner: "Demoympäristö · Kaikki tiedot ovat
  kuvitteellisia." Include the simulated date and "Palauta demo alkutilaan".
- Reset requires confirmation, restores the complete initial dataset atomically,
  and affects only that visitor's session. Pre-reset stale actions cannot
  modify the restored dataset.
- Expired demo sessions are cleaned up automatically. Session retention and
  cleanup mechanics must be documented during technical planning. Explain
  expiry to returning visitors rather than implying their changes were saved.

## 6. Server integrity and technical constraints

- Validate all untrusted input and enforce date locks, session ownership,
  eligibility, allowed status transitions, and workload limits on the server.
- Perform related schedule mutations atomically; failures leave no partial
  absence, reassignment, cancellation, or reset state.
- Revalidate against current data at mutation time. Concurrent requests must
  not double-assign a job, create conflicting employee schedules, or overwrite
  newer work silently. Explain stale-data rejection and offer refreshed data.
- Repeated submissions must not duplicate absences, jobs, or workload.
- Keep deterministic scheduling, workload, eligibility, and ranking logic
  separate from UI and persistence and independently testable.
- Prefer a simple modular monolith with React, Next.js App Router, TypeScript
  strict mode, Tailwind CSS, and Next.js server-side functionality.
- Approved persistence is local libSQL and hosted Turso with Drizzle ORM;
  hosting preference is Vercel. Evaluate operational details in technical
  planning, including local setup, migrations, initialization, and isolation.
- Starting quality-tool preferences are Vitest, Playwright, ESLint, Prettier,
  and GitHub Actions. Adding dependencies or changing major architectural
  choices requires approval through the implementation plan.
- Configure secrets through environment variables; never commit secrets,
  expose session credentials in logs, or connect real business systems.

## 7. Acceptance criteria

| ID | Verifiable outcome |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| AC-01 | A new visitor sees the populated fixed demo week, Finnish Monday–Sunday table, 24-hour times, demo banner, and simulated Wednesday. The next week is populated and an unpopulated week has an empty state. |
| AC-02 | Earlier days are visibly locked and server requests to change them fail without mutation. The simulated current day is editable regardless of the real date. |
| AC-03 | Selecting an employee's day opens the detailed schedule and displays cleaning, travel, availability, remaining capacity, and job requirements consistently with the table. |
| AC-04 | A full-day absence preview identifies affected work; confirming it atomically registers the absence, makes affected jobs unresolved, and updates workload and exception counts. |
| AC-05 | A partial absence overlapping only part of a job makes that entire job unresolved. Jobs with no cleaning or travel impact keep their employee and times. Endpoint contact alone is not cleaning overlap. |
| AC-06 | An absence preventing required travel identifies the affected job with a travel explanation. The resulting retained schedule remains feasible, including newly adjacent sites. |
| AC-07 | Removing an absence restores only availability. Reassigned, cancelled, and unresolved jobs do not move automatically, and overlapping remaining absences still apply. |
| AC-08 | Every eligible employee appears; missing skills, vehicle access, availability, feasible travel, or daily capacity excludes a candidate with an understandable reason. Both neighboring travel legs are checked. |
| AC-09 | Identical schedule data produces identical candidate order using added travel, resulting remaining capacity, site experience, and stable identifier in that order. Candidate explanations show projected workload. |
| AC-10 | An available day-off employee can qualify within their configured interval and limit; an unavailable day-off employee cannot. A shorter employee limit is enforced even below eight hours. |
| AC-11 | Workload includes inter-site travel and excludes home commuting and idle gaps. Exactly the daily limit is accepted; one minute above is rejected. Remaining capacity alone does not establish eligibility. |
| AC-12 | Confirming an eligible replacement resolves the same whole job, preserves its time and requirements, updates employee schedules and totals, and refreshes other candidate lists and counts. |
| AC-13 | A zero-candidate job stays visible with explicit alternatives. A simulated rescheduling request sends nothing, leaves its time and unresolved status intact, and displays the simulated-request label. |
| AC-14 | Simulated cancellation sends nothing, retains a cancelled job record, and removes that job from unresolved counts and workload. |
| AC-15 | Two independent browser sessions cannot see or change each other's data. Reload retains a valid session's changes, and confirmed reset restores only that session. |
| AC-16 | Concurrent assignment or absence/reassignment requests cannot create conflicts or silently overwrite newer data. Stale and pre-reset actions receive a clear rejection; retries do not duplicate records. |
| AC-17 | Invalid intervals, unauthorized session references, ineligible replacements, locked-date changes, and invalid status transitions are rejected on the server with no partial changes. |
| AC-18 | Each required seeded scenario is reproducible after reset without manual data entry. All initial assigned schedules meet the declared constraints. |
| AC-19 | The main workflow is keyboard operable, drawer focus is managed, statuses do not rely on color, and schedules remain accessible on smaller screens. Loading, empty, failure, and success states are demonstrable. |

## 8. Validation, delivery, and limitations

- Derive unit tests from interval boundaries, absence effects, travel insertion
  and removal, workload limits, mandatory eligibility, and ranking rules.
- Integration tests cover atomic mutations, session isolation, stale/concurrent
  updates, server validation, and reset behavior.
- End-to-end tests cover full-day and partial-day absence resolution,
  no-candidate alternatives, past-day locks, and independent demo sessions.
- Run formatting, linting, strict type checking, relevant automated tests, and
  production build checks before presenting implementation for acceptance.
- Deliver the source repository, public demo URL, reproducible local and
  database initialization instructions, automated quality checks, and concise
  documentation of technical decisions and known limitations.
- Document that travel is synthetic, communications are simulated, and the
  eight-hour rule does not constitute complete employment-law validation.
- The user approved the specification and implementation plan before application
  implementation. Commits, pushes, and publication require separate authorization.
- After implementation acceptance, update the main specification and
  architecture documentation. Preserve this change specification as history.

## 9. User-approved review corrections (2026-12-01)

- The product name is Shift-planner. Do not use slogans in the interface.
- Demonstration sites are homes (kotisiivous) and offices (toimistot) only.
  Skill-based examples use ordinary cleaning tasks, such as window cleaning.
- Weekends are non-working days for everyone: no availability, jobs, or weekday
  day-off labels. Keep all seven columns for the weekly overview.
- Seeded weekday workloads vary between three and eight hours including travel.
  Every employee has one or two weekdays off per week; some allow replacement
  work and some are unavailable. Retain the full/partial absence scenarios.
- Remove the sidebar reassurance block, duplicate header demo button, slogans,
  page footer, and small table legend/footer. Keep the existing sidebar help.
  Daily cells label cleaning and travel explicitly; use text without coffee icons.

### Availability labels clarified by the user

Use green “Vapaana” for an available employee with no assignments. Reserve red
“Vapaapäivä” / “Ei käytettävissä” for a person who cannot be called to work.
An available unscheduled day must not be labelled “Vapaapäivä”, including in
replacement recommendations. Keep weekends neutral. Restore a readable legend
below the table explaining available, unavailable, and absence states. These
labels describe existing effective availability; eligibility rules are unchanged.

### User-approved colors and travel-time correction

Use pale yellow for unavailable weekdays / “Vapaapäivä”; red is reserved for
“Poissa” / absence. Keep the table legend consistent. Seeded travel between
distinct sites is at least ten minutes and includes a day with sixty minutes
of travel. Same-site travel stays zero. Cleaning plus inter-site travel must
remain within the configured daily limit and the eight-hour ceiling.
