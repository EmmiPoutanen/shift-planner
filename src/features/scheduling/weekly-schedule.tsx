/** Weekly employee table, calendar navigation, loading/empty states, and status legend. */
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  LockKeyhole,
} from "lucide-react";
import type { Snapshot } from "@/domain/model";
import { TODAY, FIRST_WEEK, addDays, formatDate } from "@/domain/model";
import { Button } from "@/components/ui/button";
import { initials } from "./initials";
import { ScheduleDayCell } from "./schedule-day-cell";

const weekdays = ["Ma", "Ti", "Ke", "To", "Pe", "La", "Su"];

/** Render the selected Monday–Sunday week and report navigation/day selections. */
export function WeeklySchedule({
  snapshot,
  week,
  loading,
  onWeekChange,
  onDay,
}: {
  snapshot: Snapshot | undefined;
  week: string;
  loading: boolean;
  onWeekChange: (week: string) => void;
  onDay: (employeeId: string, date: string) => void;
}) {
  const dates = Array.from({ length: 7 }, (_, i) => addDays(week, i));
  const populated = snapshot?.employees.some((e) =>
    e.days.some((d) => dates.includes(d.date)),
  );
  return (
    <section
      className="border border-line bg-surface rounded-xl overflow-hidden shadow-card"
      aria-label="Viikon työvuorotaulukko"
    >
      <div className="p-5 flex items-center justify-between gap-3.5 phone:py-3 phone:px-2.5 phone:gap-2">
        <div className="flex gap-2 items-center text-heading phone:gap-1.5">
          <CalendarDays size={19} className="phone:hidden" />
          <h2 className="text-heading text-sm font-semibold tracking-tight phone:text-xs">
            {formatDate(week)}–
            {formatDate(addDays(week, 6), {
              day: "numeric",
              month: "numeric",
              year: "numeric",
            })}
          </h2>
          <span className="py-1 px-2 bg-surface-muted text-muted rounded-sm text-xs whitespace-nowrap tablet-down:hidden">
            Viikko{" "}
            {Math.floor(
              (new Date(week + "T12:00Z").getTime() -
                new Date("2026-01-05T12:00Z").getTime()) /
                604800000,
            ) + 2}
          </span>
        </div>
        <div className="flex gap-1.5 phone:gap-1">
          <Button
            variant="ghost"
            onClick={() => onWeekChange(FIRST_WEEK)}
            className="py-1.5 px-2 min-h-8 text-xs phone:px-1.5"
          >
            Demoviikko
          </Button>
          <Button
            variant="outline"
            aria-label="Edellinen viikko"
            onClick={() => onWeekChange(addDays(week, -7))}
            className="py-1.5 px-2 min-h-8 text-xs phone:px-1.5"
          >
            <ChevronLeft size={17} />
          </Button>
          <Button
            variant="outline"
            aria-label="Seuraava viikko"
            onClick={() => onWeekChange(addDays(week, 7))}
            className="py-1.5 px-2 min-h-8 text-xs phone:px-1.5"
          >
            <ChevronRight size={17} />
          </Button>
        </div>
      </div>
      {loading ? (
        <div className="p-7 grid gap-3.5 text-muted text-xs" role="status">
          {Array.from({ length: 6 }, (_, i) => (
            <div
              className="h-14 rounded-md bg-linear-to-r from-surface-muted via-line to-surface-muted bg-size-[200%] animate-shimmer"
              key={i}
            />
          ))}
          <span>Ladataan työvuoroja…</span>
        </div>
      ) : snapshot && populated ? (
        <div className="overflow-auto">
          <table className="border-separate border-spacing-0 w-full table-fixed min-w-schedule">
            <thead>
              <tr>
                <th
                  scope="col"
                  className="py-3 pr-1.5 pl-5 border-t border-t-line border-r border-r-line h-23 bg-surface-subtle text-left font-normal text-muted text-xs w-sidebar"
                >
                  {"Työntekijä "}
                  <span className="py-0.5 px-1 bg-surface-muted rounded-sm text-xs ml-1">
                    {snapshot.employees.length}
                  </span>
                </th>
                {dates.map((date, i) => (
                  <th
                    key={date}
                    scope="col"
                    className="py-3 px-1.5 border-t border-t-line border-r border-r-line h-23 bg-surface-subtle text-center font-normal data-[today=true]:bg-primary-soft data-[past=true]:bg-surface-subtle last:border-r-0"
                    data-today={date === TODAY}
                    data-past={date < TODAY}
                  >
                    <span className="uppercase tracking-wide block mb-1.5 text-sm text-muted">
                      {weekdays[i]}
                    </span>
                    <span className="block text-heading font-semibold text-sm">
                      {formatDate(date)}
                    </span>
                    {date === TODAY ? (
                      <span className="py-1 px-2 bg-primary text-white inline-block text-xs rounded-sm mt-1.5">
                        Tänään
                      </span>
                    ) : date < TODAY ? (
                      <span className="flex items-center justify-center gap-1 text-xs mt-2 text-muted">
                        <LockKeyhole size={10} />
                        Lukittu
                      </span>
                    ) : (
                      <span className="block h-6 text-muted" />
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {snapshot.employees.map((employee, i) => (
                <tr key={employee.id}>
                  <th
                    scope="row"
                    className="py-4 pr-4 pl-5 border-t border-t-line border-r border-r-line bg-surface sticky left-0 z-1"
                  >
                    <div className="flex gap-2.5 items-center text-left">
                      <span
                        className="rounded-full w-8 h-8 inline-flex items-center justify-center text-xs shrink-0 text-muted bg-primary-soft font-semibold data-[tone=1]:text-lime-700 data-[tone=1]:bg-lime-50 data-[tone=2]:text-rose-700 data-[tone=2]:bg-rose-50 data-[tone=3]:text-violet-700 data-[tone=3]:bg-violet-50 data-[tone=4]:text-teal-700 data-[tone=4]:bg-teal-50"
                        data-tone={i % 5}
                      >
                        {initials(employee.name)}
                      </span>
                      <div>
                        <strong className="block font-semibold text-heading whitespace-nowrap text-sm">
                          {employee.name}
                        </strong>
                        <span className="text-xs block mt-1 font-normal text-muted">
                          {employee.role}
                        </span>
                      </div>
                    </div>
                  </th>
                  {dates.map((date, dayIndex) => {
                    return (
                      <ScheduleDayCell
                        key={date}
                        snapshot={snapshot}
                        employee={employee}
                        date={date}
                        weekend={dayIndex >= 5}
                        onSelect={() => onDay(employee.id, date)}
                      />
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="py-18 px-5 text-center text-muted">
          <CalendarDays size={32} className="mb-4 mx-auto" />
          <h3 className="text-lg text-heading">
            {snapshot
              ? "Ei työvuoroja tälle viikolle"
              : "Työvuoroja ei voitu ladata"}
          </h3>
          <p className="mt-3 mb-6 text-xs">
            {snapshot
              ? "Demossa on tiedot viikoille 49 ja 50."
              : "Yritä tietojen lataamista uudelleen."}
          </p>
          <Button variant="outline" onClick={() => onWeekChange(FIRST_WEEK)}>
            Palaa demoviikkoon
          </Button>
        </div>
      )}
      <div
        className="py-5 px-5 flex flex-wrap gap-x-7 gap-y-3.5 border-t border-t-line text-sm leading-relaxed text-heading legend-stack:p-4 legend-stack:gap-3.5"
        aria-label="Taulukon väriselitteet"
      >
        <span className="flex items-center gap-2 flex-wrap legend-stack:block">
          <i
            className="border border-success-line inline-block w-4 h-4 shrink-0 rounded-sm bg-success-soft legend-stack:align-middle legend-stack:mr-2"
            aria-hidden="true"
          />
          Vapaana
        </span>
        <span className="flex items-center gap-2 flex-wrap legend-stack:block">
          <i
            className="border border-warning-line inline-block w-4 h-4 shrink-0 rounded-sm bg-warning-soft legend-stack:align-middle legend-stack:mr-2"
            aria-hidden="true"
          />
          Vapaapäivä / ei käytettävissä
        </span>
        <span className="flex items-center gap-2 flex-wrap legend-stack:block">
          <i
            className="border border-danger-line inline-block w-4 h-4 shrink-0 rounded-sm bg-danger-soft legend-stack:align-middle legend-stack:mr-2"
            aria-hidden="true"
          />
          Poissaolo
        </span>
      </div>
    </section>
  );
}
