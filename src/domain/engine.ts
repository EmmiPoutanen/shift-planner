/** Pure scheduling rules shared by UI projections and authoritative server writes. */
import {
  type Snapshot,
  type Employee,
  type Job,
  type Interval,
  type Absence,
  type Reason,
  TODAY,
  DomainError,
  assertEditableDate,
  snapshotSchema,
} from "./model";

/** Test half-open intervals; touching boundaries do not overlap. */
export function overlaps(a: Interval, b: Interval) {
  return a.start < b.end && b.start < a.end;
}

/** Merge base availability and subtract absences without changing the snapshot. */
export function effectiveAvailability(
  snapshot: Snapshot,
  employee: Employee,
  date: string,
) {
  let result = [
    ...(employee.days.find((d) => d.date === date)?.availability ?? []),
  ].sort((a, b) => a.start - b.start);
  const merged: Interval[] = [];

  for (const slot of result) {
    const last = merged.at(-1);
    if (last && slot.start <= last.end) {
      last.end = Math.max(last.end, slot.end);
    } else {
      merged.push({ ...slot });
    }
  }

  result = merged;
  for (const absence of snapshot.absences.filter(
    (a) => a.employeeId === employee.id && a.date === date,
  )) {
    result = result.flatMap((slot) => {
      if (!overlaps(slot, absence)) {
        return [slot];
      }

      const beforeAbsence = {
        start: slot.start,
        end: Math.min(slot.end, absence.start),
      };
      const afterAbsence = {
        start: Math.max(slot.start, absence.end),
        end: slot.end,
      };

      return [beforeAbsence, afterAbsence].filter(
        (interval) => interval.start < interval.end,
      );
    });
  }

  return result;
}

/** Require one continuous availability slot to contain the entire interval. */
function contains(slots: Interval[], item: Interval) {
  return slots.some((slot) => slot.start <= item.start && slot.end >= item.end);
}

/** Read the explicit site-to-site travel time, failing if the matrix is incomplete. */
export function travelMinutes(snapshot: Snapshot, from: string, to: string) {
  const value = snapshot.travel[from]?.[to];
  if (value === undefined) {
    throw new DomainError("Siirtymäaikatieto puuttuu.", 500);
  }

  return value;
}

/** Find the earliest continuous travel slot between jobs, or null if unreachable. */
export function travelSlot(
  snapshot: Snapshot,
  slots: Interval[],
  previous: Job,
  next: Job,
): Interval | null {
  const minutes = travelMinutes(snapshot, previous.siteId, next.siteId);
  if (previous.end > next.start) {
    return null;
  }
  if (minutes === 0) {
    return { start: previous.end, end: previous.end };
  }

  for (const slot of slots) {
    const start = Math.max(previous.end, slot.start);
    if (start + minutes <= Math.min(slot.end, next.start)) {
      return { start, end: start + minutes };
    }
  }

  return null;
}

/** Project a day's jobs, travel, workload, and violations, optionally inserting a job. */
export function daySchedule(
  snapshot: Snapshot,
  employee: Employee,
  date: string,
  extra?: Job,
) {
  const config = employee.days.find((d) => d.date === date);
  const slots = effectiveAvailability(snapshot, employee, date);
  const jobs = snapshot.jobs
    .filter(
      (job) =>
        job.status === "assigned" &&
        job.employeeId === employee.id &&
        job.date === date &&
        job.id !== extra?.id,
    )
    .concat(
      extra
        ? [{ ...extra, employeeId: employee.id, status: "assigned" as const }]
        : [],
    )
    .sort((a, b) => a.start - b.start || a.id.localeCompare(b.id));

  const reasons = new Set<Reason>();
  const legs: {
    from: string;
    to: string;
    start: number;
    end: number;
    minutes: number;
  }[] = [];

  for (const [index, job] of jobs.entries()) {
    const site = snapshot.sites.find((s) => s.id === job.siteId);
    if (!site) {
      throw new DomainError("Kohdetieto puuttuu.", 500);
    }

    if (!contains(slots, job)) {
      reasons.add("availability");
    }
    if (site.skills.some((skill) => !employee.skills.includes(skill))) {
      reasons.add("skills");
    }
    if (site.vehicle && !employee.vehicle) {
      reasons.add("vehicle");
    }

    const previous = jobs[index - 1];
    if (previous) {
      if (overlaps(previous, job)) {
        reasons.add("overlap");
      }
      const leg = travelSlot(snapshot, slots, previous, job);
      if (!leg) {
        reasons.add("travel");
      } else {
        legs.push({
          from: previous.id,
          to: job.id,
          ...leg,
          minutes: leg.end - leg.start,
        });
      }
    }
  }

  // Workload counts required inter-site travel even when a route is infeasible;
  // idle gaps and commuting from home are excluded.
  const cleaning = jobs.reduce((sum, job) => sum + job.end - job.start, 0);
  const travel = jobs
    .slice(1)
    .reduce(
      (sum, j, i) => sum + travelMinutes(snapshot, jobs[i].siteId, j.siteId),
      0,
    );
  const total = cleaning + travel;
  const limit = config?.limit ?? 0;
  if (total > Math.min(limit, 480)) {
    reasons.add("limit");
  }

  return {
    jobs,
    slots,
    legs,
    cleaning,
    travel,
    total,
    limit,
    remaining: Math.max(0, limit - total),
    reasons: [...reasons],
  };
}

/** Rank eligible replacements first, retaining excluded employees and their reasons. */
export function recommendations(snapshot: Snapshot, job: Job) {
  if (job.status !== "unresolved") {
    return [];
  }

  return snapshot.employees
    .map((employee) => {
      const before = daySchedule(snapshot, employee, job.date);
      const after = daySchedule(snapshot, employee, job.date, job);

      return {
        employee,
        ...after,
        addedTravel: after.travel - before.travel,
        experienced: employee.experience.includes(job.siteId),
      };
    })
    .sort(
      (a, b) =>
        Number(a.reasons.length > 0) - Number(b.reasons.length > 0) ||
        a.addedTravel - b.addedTravel ||
        b.remaining - a.remaining ||
        Number(b.experienced) - Number(a.experienced) ||
        a.employee.id.localeCompare(b.employee.id),
    );
}

/** Preview whole jobs released by an absence or by travel it makes infeasible. */
export function absenceImpact(snapshot: Snapshot, absence: Absence) {
  const employee = snapshot.employees.find((e) => e.id === absence.employeeId);
  if (!employee) {
    throw new DomainError("Työntekijää ei löytynyt.");
  }
  if (
    snapshot.absences.some(
      (a) =>
        a.employeeId === absence.employeeId &&
        a.date === absence.date &&
        a.start === absence.start &&
        a.end === absence.end,
    )
  ) {
    throw new DomainError("Sama poissaolo on jo kirjattu.");
  }

  const future = { ...snapshot, absences: [...snapshot.absences, absence] };
  const slots = effectiveAvailability(future, employee, absence.date);
  const jobs = daySchedule(snapshot, employee, absence.date).jobs;
  const affected: { id: string; reason: "absence" | "travel" }[] = [];

  // Released jobs drop out of the route; compare against the last retained job.
  let previous: Job | undefined;
  for (const job of jobs) {
    if (overlaps(job, absence)) {
      affected.push({ id: job.id, reason: "absence" });
    } else if (previous && !travelSlot(future, slots, previous, job)) {
      affected.push({ id: job.id, reason: "travel" });
    } else {
      previous = job;
    }
  }

  return affected;
}

/** Parse a snapshot and enforce unique IDs, references, travel data, and valid days. */
export function validateSnapshot(input: unknown): Snapshot {
  const snapshot = snapshotSchema.parse(input);

  for (const records of [
    snapshot.employees,
    snapshot.sites,
    snapshot.jobs,
    snapshot.absences,
  ]) {
    if (new Set(records.map((r) => r.id)).size !== records.length) {
      throw new DomainError("Tunnisteet eivät ole yksilöllisiä.", 500);
    }
  }

  const employeeIds = new Set(
    snapshot.employees.map((employee) => employee.id),
  );
  const siteIds = new Set(snapshot.sites.map((site) => site.id));

  for (const site of snapshot.sites) {
    for (const target of snapshot.sites) {
      const minutes = travelMinutes(snapshot, site.id, target.id);
      if (site.id === target.id && minutes !== 0) {
        throw new DomainError("Virheellinen siirtymäaika.", 500);
      }
    }
  }

  for (const employee of snapshot.employees) {
    if (
      new Set(employee.days.map((d) => d.date)).size !== employee.days.length
    ) {
      throw new DomainError("Päivä on määritetty kahdesti.", 500);
    }
    for (const id of employee.experience) {
      if (!siteIds.has(id)) {
        throw new DomainError("Tuntematon kohde.", 500);
      }
    }
    for (const day of employee.days) {
      if (daySchedule(snapshot, employee, day.date).reasons.length) {
        throw new DomainError("Työpäivän aikataulu ei ole kelvollinen.", 500);
      }
    }
  }

  for (const job of snapshot.jobs) {
    if (
      !siteIds.has(job.siteId) ||
      !employeeIds.has(job.originalEmployeeId) ||
      (job.employeeId && !employeeIds.has(job.employeeId)) ||
      (job.employeeId &&
        !snapshot.employees
          .find((e) => e.id === job.employeeId)
          ?.days.some((d) => d.date === job.date))
    ) {
      throw new DomainError("Työtehtävän viite puuttuu.", 500);
    }
  }

  for (const absence of snapshot.absences) {
    if (
      !employeeIds.has(absence.employeeId) ||
      (absence.fullDay && (absence.start !== 0 || absence.end !== 1440))
    ) {
      throw new DomainError("Poissaolon viite tai aika on virheellinen.", 500);
    }
  }

  return snapshot;
}

/** Store-level commands; reset rebuilds the fixture rather than using mutate. */
export type Mutation =
  | { type: "absence"; absence: Absence }
  | { type: "removeAbsence"; id: string }
  | { type: "assign"; id: string; employeeId: string }
  | { type: "cancel" | "reschedule"; id: string }
  | { type: "reset" };

/** Apply one command to a copy, enforcing date locks and validating the result. */
export function mutate(
  snapshot: Snapshot,
  action: Exclude<Mutation, { type: "reset" }>,
) {
  const next = structuredClone(snapshot);

  if (action.type === "absence") {
    assertEditableDate(action.absence.date);
    const impact = absenceImpact(next, action.absence);
    next.absences.push(action.absence);
    for (const entry of impact) {
      const job = next.jobs.find((j) => j.id === entry.id)!;
      job.employeeId = null;
      job.status = "unresolved";
      job.reason = entry.reason;
    }
  } else if (action.type === "removeAbsence") {
    const absence = next.absences.find((a) => a.id === action.id);
    if (!absence) {
      throw new DomainError("Poissaoloa ei löytynyt.");
    }
    assertEditableDate(absence.date);
    next.absences = next.absences.filter((a) => a.id !== action.id);
  } else {
    const job = next.jobs.find((j) => j.id === action.id);
    if (!job) {
      throw new DomainError("Työtehtävää ei löytynyt.");
    }
    assertEditableDate(job.date);
    if (job.status !== "unresolved") {
      throw new DomainError("Tehtävä ei enää odota ratkaisua.", 409);
    }
    if (action.type === "assign") {
      const candidate = recommendations(next, job).find(
        (c) => c.employee.id === action.employeeId,
      );
      if (!candidate || candidate.reasons.length) {
        throw new DomainError(
          "Työntekijä ei ole käytettävissä tähän tehtävään.",
          409,
        );
      }
      job.employeeId = action.employeeId;
      job.status = "assigned";
      delete job.reason;
    } else if (action.type === "cancel") {
      job.status = "cancelled";
    } else {
      job.rescheduleRequested = true;
    }
  }

  return validateSnapshot(next);
}

/** Report whether a date precedes the fixed demo day. */
export function isLocked(date: string) {
  return date < TODAY;
}
