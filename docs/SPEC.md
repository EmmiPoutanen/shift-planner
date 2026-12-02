# Shift-planner — application specification

## Purpose and workspace

A supervisor-facing demo for managing absences and reallocating home and office
cleaning jobs.

- The main workspace is a Monday–Sunday employee schedule table with workload,
  remaining capacity, absences, week navigation, and unresolved jobs.
- Daily schedules and replacement decisions open in side sheets. Show reasons,
  projected workload, confirmation, and clear success/error feedback.
- Green **Vapaana** means no assigned jobs and available for work; yellow
  **Vapaapäivä / Ei käytettävissä** means unavailable. Absences are red,
  weekends neutral. Explain the colors below the table; do not rely on color alone.
- Support keyboard operation and smaller screens. Do not use slogans.

## Scheduling rules

- One cleaner completes each whole job at its fixed time. No splitting or
  automatic rescheduling. Intervals include their start and exclude their end.
- Full-day or timed partial absences make overlapping whole jobs unresolved.
  Also release jobs made unreachable by inter-site travel, checking remaining
  jobs chronologically. Preserve unaffected jobs and original-employee context.
- Removing an absence restores availability without automatically moving jobs back.
- Eligibility requires effective availability for cleaning and travel, no job
  overlap, all required skills, vehicle access where required, and feasible travel
  before and after the inserted job.
- Workload includes cleaning and inter-site travel, excluding home commuting and
  idle gaps. Enforce each employee's daily limit and an absolute eight-hour ceiling.
  Remaining capacity does not guarantee a continuous available time slot.
- Rank all eligible replacements by least added travel, most remaining daily
  capacity, previous site experience, then stable employee ID. Explain exclusions.
  Decisions are per job; the supervisor confirms and recommendations refresh.
- Jobs have assigned, unresolved, or cancelled status. Simulated cancellation
  retains a cancelled record. A simulated rescheduling request leaves the job
  unresolved at its original time. No actual client message is sent.
- Enforce scheduling rules and date locks on the server. Related changes are
  atomic; stale or conflicting requests must not overwrite newer changes.

## Demo data and sessions

- Ten fictional employees and twelve home/office sites cover 30 November–13
  December 2026. Simulated today is Wednesday 2 December; earlier days are locked.
  Use Europe/Helsinki dates and 24-hour times, independent of the real date.
- Seed weekday workloads of three to eight hours, one or two weekdays off per
  person/week, and no weekend availability or jobs. Include repeatable full/partial
  absence, multiple-candidate, exclusion, and no-replacement scenarios.
- Use deterministic travel times: 10–30 minutes between distinct sites, zero
  within a site, including a seeded day with an hour of travel.
- Anonymous browser sessions have isolated data and a two-hour absolute lifetime.
  Reloads/tabs share a valid session. Confirmed reset affects only that session,
  restores the current fixture, and does not extend expiry. Existing sessions
  retain their data until reset or expiry.

## Scope and delivery limits

No employee app, payroll, customer management, real integrations, actual
rescheduling, overnight work, shared vehicle allocation, global optimization,
or complete employment-law validation. The public demo is hosted on Vercel. Local workflows and the hosted API have
been tested; interactive browser verification of the hosted UI remains pending.
