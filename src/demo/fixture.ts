/** Assemble explicit fictional seed definitions into independent session snapshots. */
import { type Snapshot, FIRST_WEEK, addDays } from "../domain/model";
import { validateSnapshot } from "../domain/engine";
import { demoEmployees, demoSites } from "./people-and-sites";
import { demoSchedules } from "./schedules";
import { demoTravel } from "./travel";

// Two complete Monday–Sunday weeks, starting at the fixed demo calendar.
const DEMO_DAY_COUNT = 14;

/** Parse an authored HH:mm time, rejecting invalid seed values instead of repairing them. */
function minutes(clock: string) {
  if (!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(clock)) {
    throw new Error(`Invalid demo time: ${clock}`);
  }
  const [hours, minutes] = clock.split(":").map(Number);
  return hours * 60 + minutes;
}

/** Build and validate two demo weeks, returning fresh mutable data for each caller. */
export function createFixture(): Snapshot {
  const employees = demoEmployees.map(
    ({ availability, dailyLimit, daysOff, ...employee }) => ({
      ...employee,
      days: Array.from({ length: DEMO_DAY_COUNT }, (_, dayIndex) => {
        const date = addDays(FIRST_WEEK, dayIndex);
        const weekend = dayIndex % 7 >= 5;
        const dayOff = daysOff[date];
        const available = !weekend && dayOff !== "unavailable";
        return {
          date,
          availability: available
            ? [
                {
                  start: minutes(availability.start),
                  end: minutes(availability.end),
                },
              ]
            : [],
          limit: available ? dailyLimit : 0,
          dayOff: !weekend && dayOff !== undefined,
        };
      }),
    }),
  );
  const jobs: Snapshot["jobs"] = demoSchedules.flatMap(
    ({ date, employeeId, jobs }) =>
      jobs.map(({ start, end, ...job }) => ({
        ...job,
        date,
        start: minutes(start),
        end: minutes(end),
        originalEmployeeId: employeeId,
        employeeId,
        status: "assigned" as const,
        rescheduleRequested: false,
      })),
  );
  // Validation also returns fresh objects, so sessions never share mutable seed data.
  return validateSnapshot({
    employees,
    sites: demoSites,
    jobs,
    travel: demoTravel,
    absences: [],
  });
}
