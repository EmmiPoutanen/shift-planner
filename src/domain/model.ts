/** Shared scheduling schemas, inferred types, and Finnish date/time helpers. */
import { z } from "zod";

// The demo clock is fixed so date locks and scenarios do not depend on today.
export const TODAY = "2026-12-02";
export const FIRST_WEEK = "2026-11-30";

const intervalSchema = z
  .object({
    start: z.number().int().min(0).max(1439),
    end: z.number().int().min(1).max(1440),
  })
  .refine((v) => v.start < v.end, "Virheellinen aikaväli");

export const employeeSchema = z.object({
  id: z.string(),
  name: z.string(),
  role: z.string(),
  skills: z.array(z.string()),
  vehicle: z.boolean(),
  experience: z.array(z.string()),
  days: z.array(
    z.object({
      date: z.iso.date(),
      availability: z.array(intervalSchema),
      limit: z.number().int().min(0).max(480),
      dayOff: z.boolean(),
    }),
  ),
});

export const jobSchema = z
  .object({
    id: z.string(),
    siteId: z.string(),
    date: z.iso.date(),
    start: z.number().int().min(0),
    end: z.number().int().max(1440),
    originalEmployeeId: z.string(),
    employeeId: z.string().nullable(),
    status: z.enum(["assigned", "unresolved", "cancelled"]),
    reason: z.enum(["absence", "travel"]).optional(),
    rescheduleRequested: z.boolean(),
  })
  .refine(
    (v) =>
      v.start < v.end &&
      (v.status === "assigned" ? v.employeeId !== null : v.employeeId === null),
  );

export const absenceSchema = intervalSchema.safeExtend({
  id: z.string(),
  employeeId: z.string(),
  date: z.iso.date(),
  fullDay: z.boolean(),
});

export const snapshotSchema = z.object({
  employees: z.array(employeeSchema),
  sites: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      address: z.string(),
      skills: z.array(z.string()),
      vehicle: z.boolean(),
    }),
  ),
  jobs: z.array(jobSchema),
  absences: z.array(absenceSchema),
  travel: z.record(
    z.string(),
    z.record(z.string(), z.number().int().nonnegative()),
  ),
});

/** Complete session state; structural parsing is supplemented by validateSnapshot. */
export type Snapshot = z.infer<typeof snapshotSchema>;

/** Capabilities, known site IDs, and dated availability/daily workload limits. */
export type Employee = Snapshot["employees"][number];

/** Fixed-time whole job retaining its original employee after reassignment. */
export type Job = Snapshot["jobs"][number];

/** One employee's dated unavailability; full days span minutes 0–1440. */
export type Absence = Snapshot["absences"][number];

/** Minutes from local midnight, including start and excluding end. */
export type Interval = { start: number; end: number };

/** Scheduling constraints that can exclude a replacement employee. */
export type Reason =
  "availability" | "overlap" | "travel" | "skills" | "vehicle" | "limit";

export const reasonLabels: Record<Reason, string> = {
  availability: "Ei käytettävissä koko ajaksi",
  overlap: "Päällekkäinen työtehtävä",
  travel: "Siirtymiseen ei jää riittävästi aikaa",
  skills: "Vaadittu osaaminen puuttuu",
  vehicle: "Auto ei ole käytettävissä",
  limit: "Päivän enimmäistyöaika ylittyy",
};

/** Shift an ISO calendar date using UTC arithmetic to avoid host timezone drift. */
export function addDays(date: string, amount: number) {
  const result = new Date(date + "T12:00:00Z");
  result.setUTCDate(result.getUTCDate() + amount);
  return result.toISOString().slice(0, 10);
}

/** Format minutes from midnight as a 24-hour clock time. */
export function formatTime(minutes: number) {
  const hours = Math.floor(minutes / 60)
    .toString()
    .padStart(2, "0");
  const remainingMinutes = (minutes % 60).toString().padStart(2, "0");

  return `${hours}:${remainingMinutes}`;
}

/** Format workload minutes as Finnish hours and minutes. */
export function formatDuration(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  if (!remainingMinutes) {
    return `${hours} h`;
  }

  const hoursLabel = hours ? `${hours} h ` : "";
  return `${hoursLabel}${remainingMinutes} min`;
}

/** Format an ISO calendar date in Finnish using the demo's Helsinki timezone. */
export function formatDate(
  date: string,
  options: Intl.DateTimeFormatOptions = { day: "numeric", month: "numeric" },
) {
  return new Intl.DateTimeFormat("fi-FI", {
    ...options,
    timeZone: "Europe/Helsinki",
  }).format(new Date(date + "T12:00:00Z"));
}

/** Expected application failure whose message and status may be returned over HTTP. */
export class DomainError extends Error {
  constructor(
    message: string,
    public status = 400,
  ) {
    super(message);
  }
}

/** Reject mutations to dates before the fixed demo day. */
export function assertEditableDate(date: string) {
  if (date < TODAY) {
    throw new DomainError("Menneet päivät on lukittu.");
  }
}
