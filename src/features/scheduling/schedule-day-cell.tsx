/** One selectable employee-day cell in the weekly schedule. */
import type { Snapshot, Employee } from "@/domain/model";
import { TODAY, formatDuration, formatTime, formatDate } from "@/domain/model";
import { daySchedule } from "@/domain/engine";
import { clsx } from "clsx";

/** Summarize workload, absence/availability status, and unresolved original work. */
export function ScheduleDayCell({
  snapshot,
  employee,
  date,
  weekend,
  onSelect,
}: {
  snapshot: Snapshot;
  employee: Employee;
  date: string;
  weekend: boolean;
  onSelect: () => void;
}) {
  const day = daySchedule(snapshot, employee, date);
  const dayConfig = employee.days.find((d) => d.date === date);
  const absences = snapshot.absences.filter(
    (a) => a.employeeId === employee.id && a.date === date,
  );

  const hasAbsence = absences.length > 0;
  const hasFullDayAbsence = absences.some((a) => a.fullDay);
  const isAvailable =
    !weekend &&
    !hasAbsence &&
    day.jobs.length === 0 &&
    day.slots.length > 0 &&
    day.remaining > 0;
  const isUnavailable =
    !weekend && !hasAbsence && day.jobs.length === 0 && !isAvailable;
  let statusLabel = "Työpäivä";
  if (weekend) {
    statusLabel = "Viikonloppu";
  } else if (hasFullDayAbsence) {
    statusLabel = "Poissa";
  } else if (isAvailable) {
    statusLabel = "Vapaana";
  } else if (isUnavailable) {
    statusLabel = dayConfig?.dayOff ? "Vapaapäivä" : "Ei käytettävissä";
  }

  let statusClasses =
    "border-transparent bg-transparent hover:border-line-strong hover:bg-primary-soft";
  if (isAvailable) {
    statusClasses = "border-success-line bg-success-soft";
  } else if (isUnavailable) {
    statusClasses = "border-warning-line bg-warning-soft";
  } else if (hasAbsence) {
    statusClasses = "border-danger-line bg-danger-soft";
  }

  const unresolvedCount = snapshot.jobs.filter(
    (job) =>
      job.date === date &&
      job.originalEmployeeId === employee.id &&
      job.status === "unresolved",
  ).length;
  const workloadPercent = day.limit
    ? Math.min(100, (day.total / day.limit) * 100)
    : 0;

  return (
    <td
      className={clsx(
        "border-t border-r border-line p-1 align-top last:border-r-0",
        date === TODAY
          ? "bg-primary-soft"
          : date < TODAY
            ? "bg-surface-subtle"
            : "bg-surface",
      )}
    >
      <button
        className={clsx(
          "relative flex min-h-24 w-full flex-col rounded-md border p-2",
          weekend || isUnavailable
            ? "items-center justify-center text-center"
            : "text-left",
          statusClasses,
        )}
        onClick={onSelect}
        aria-label={`${employee.name}, ${formatDate(date)}, ${formatDuration(day.total)}, ${statusLabel}${hasAbsence ? ", poissaolo" : ""}`}
      >
        {weekend || isUnavailable ? (
          <>
            <span
              className={clsx(
                "text-sm",
                isUnavailable ? "font-semibold text-warning" : "text-muted",
              )}
            >
              {weekend ? "—" : statusLabel}
            </span>
            <span
              className={clsx(
                "mt-1.5 block text-xs leading-normal",
                isUnavailable ? "text-warning" : "whitespace-nowrap text-muted",
              )}
            >
              {weekend ? "Viikonloppu" : "Ei kutsuttavissa töihin"}
            </span>
          </>
        ) : (
          <>
            <div className="flex-wrap items-center gap-1 text-heading flex">
              {hasFullDayAbsence ? (
                <span className="text-danger text-sm font-semibold">
                  Poissa
                </span>
              ) : day.jobs.length ? (
                <strong
                  className={clsx(
                    "text-sm font-semibold",
                    date < TODAY && "text-muted",
                  )}
                >
                  {formatDuration(day.total)}
                </strong>
              ) : (
                <span
                  className={clsx(
                    "flex items-center gap-1 text-sm",
                    isAvailable ? "font-semibold text-success" : "text-muted",
                  )}
                >
                  {isAvailable ? "Vapaana" : "Ei tehtäviä"}
                </span>
              )}
            </div>
            {hasAbsence ? (
              <span className="text-danger mt-1 text-sm">
                {hasFullDayAbsence
                  ? "Koko päivä"
                  : absences
                      .map((a) => `${formatTime(a.start)}–${formatTime(a.end)}`)
                      .join(", ")}
              </span>
            ) : (
              <span
                className={clsx(
                  "mt-1.5 block whitespace-nowrap text-xs leading-normal",
                  isAvailable ? "text-success" : "text-muted",
                )}
              >
                {day.jobs.length ? (
                  <>
                    <span className="block leading-relaxed">
                      Siivous {formatDuration(day.cleaning)}
                    </span>
                    <span className="block leading-relaxed">
                      Siirtymät {day.travel} min
                    </span>
                  </>
                ) : day.slots.length > 0 && day.remaining > 0 ? (
                  "Voidaan kutsua töihin"
                ) : (
                  "Ei käytettävissä"
                )}
              </span>
            )}
            {!hasFullDayAbsence && (
              <>
                <span
                  className={clsx(
                    "mt-2 block h-1 w-full overflow-hidden rounded-sm",
                    isAvailable ? "bg-success-line/40" : "bg-line",
                  )}
                  role="img"
                  aria-label={`${formatDuration(day.total)} suunniteltu, päivän enimmäisaika ${formatDuration(day.limit)}`}
                >
                  <span
                    style={{
                      width: `${workloadPercent}%`,
                    }}
                    className={clsx(
                      "block h-full rounded-sm",
                      date < TODAY ? "bg-muted/40" : "bg-primary/50",
                    )}
                  />
                </span>
                <span
                  className={clsx(
                    "mt-1 block text-xs",
                    isAvailable ? "text-success" : "text-muted",
                  )}
                >
                  {formatDuration(day.remaining)} vapaana
                </span>
              </>
            )}
          </>
        )}
        {unresolvedCount > 0 && (
          <span className="text-xs text-warning mt-1.5">
            {unresolvedCount} vailla sijaista
          </span>
        )}
      </button>
    </td>
  );
}
