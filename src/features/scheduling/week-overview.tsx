/** Weekly summary metrics derived from the shared scheduling engine. */
import type { ReactNode } from "react";
import { Clock3, Users, AlertCircle, type LucideIcon } from "lucide-react";
import { clsx } from "clsx";
import { type Snapshot, TODAY, formatDuration } from "@/domain/model";
import { daySchedule } from "@/domain/engine";

const metricTones = {
  neutral: "bg-primary-soft text-heading",
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
};

/** One summary item shares its layout, typography, and status palette with its peers. */
function OverviewMetric({
  icon: Icon,
  label,
  value,
  detail,
  tone = "neutral",
}: {
  icon: LucideIcon;
  label: string;
  value: ReactNode;
  detail: string;
  tone?: keyof typeof metricTones;
}) {
  return (
    <div className="flex items-start gap-3 px-6 not-first:border-l not-first:border-line wide:px-7 compact:gap-2 compact:px-3 tablet-down:flex-col tablet-down:gap-2.5 phone:px-2.5">
      <span
        className={clsx(
          "grid size-10 shrink-0 place-items-center rounded-xl compact:size-8",
          metricTones[tone],
        )}
      >
        <Icon size={20} />
      </span>
      <div>
        <span className="block text-xs text-muted phone:min-h-7 phone:leading-normal">
          {label}
        </span>
        <strong className="mt-2 mb-1 block text-2xl font-semibold tracking-tight text-heading compact:text-xl">
          {value}
        </strong>
        <small className="block text-xs leading-normal text-muted">
          {detail}
        </small>
      </div>
    </div>
  );
}

/** Total planned work and remaining capacity, excluding locked/unavailable days from capacity. */
export function WeekOverview({
  snapshot,
  dates,
  loading,
  unresolvedCount,
}: {
  snapshot: Snapshot | undefined;
  dates: string[];
  loading: boolean;
  unresolvedCount: number;
}) {
  const schedules = snapshot
    ? snapshot.employees.flatMap((e) =>
        dates.map((date) => ({ date, ...daySchedule(snapshot, e, date) })),
      )
    : [];
  const total = schedules.reduce((sum, d) => sum + d.total, 0);
  const remaining = schedules.reduce(
    (sum, day) =>
      sum + (day.date < TODAY || !day.slots.length ? 0 : day.remaining),
    0,
  );
  return (
    <section
      className="mb-7 grid grid-cols-3 rounded-xl border border-line bg-surface py-6 shadow-card phone:py-4"
      aria-label="Viikon yhteenveto"
    >
      <OverviewMetric
        icon={Clock3}
        label="Suunniteltu työaika"
        value={snapshot ? formatDuration(total) : "—"}
        detail="Siivous ja siirtymät"
      />
      <OverviewMetric
        icon={Users}
        tone="success"
        label="Vapaata kapasiteettia"
        value={snapshot ? formatDuration(remaining) : "—"}
        detail="Nykyiset ja tulevat päivät · ei lupaus vapaasta ajasta"
      />
      <OverviewMetric
        icon={AlertCircle}
        tone={unresolvedCount ? "warning" : "neutral"}
        label="Ratkaisemattomat tehtävät"
        value={
          <>
            {snapshot ? unresolvedCount : "—"}
            <small className="text-xs font-normal tracking-normal text-muted">
              {" tehtävää"}
            </small>
          </>
        }
        detail={
          !snapshot
            ? loading
              ? "Ladataan tietoja…"
              : "Tietoja ei saatavilla"
            : unresolvedCount
              ? "Odottaa työnjohtajan ratkaisua"
              : "Kaikki viikon tehtävät on jaettu"
        }
      />
    </section>
  );
}
