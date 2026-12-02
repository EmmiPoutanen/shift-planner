/** Employee-day details and the preview/confirmation flow for absence changes. */
"use client";

import type { ActionHandler, PreviewResponse } from "@/api/demo-contract";
import { useState } from "react";
import { Clock3, Plus, LockKeyhole, MapPin, Car } from "lucide-react";
import { Button } from "@/components/ui/button";
import { requestDemo, ApiError, errorMessage } from "@/api/demo-client";
import {
  type Snapshot,
  TODAY,
  formatDuration,
  formatTime,
} from "@/domain/model";
import { daySchedule } from "@/domain/engine";

/** Show assigned work and availability, delegating confirmed writes to Workspace. */
export function DayPanel({
  snapshot,
  employeeId,
  date,
  revision,
  busy,
  onAction,
  onRefresh,
  onJob,
}: {
  snapshot: Snapshot;
  employeeId: string;
  date: string;
  revision: number;
  busy: boolean;
  onAction: ActionHandler;
  onRefresh: () => Promise<void>;
  onJob: (id: string) => void;
}) {
  const employee = snapshot.employees.find((e) => e.id === employeeId)!;
  const day = daySchedule(snapshot, employee, date);
  const isDateLocked = date < TODAY;

  const [isAbsenceFormOpen, setAbsenceFormOpen] = useState(false);
  const [fullDay, setFullDay] = useState(true);
  const [start, setStart] = useState("09:00");
  const [end, setEnd] = useState("11:00");
  const [preview, setPreview] = useState<{
    revision: number;
    impact: PreviewResponse["impact"];
  } | null>(null);
  const [error, setError] = useState("");
  const [isPreviewPending, setPreviewPending] = useState(false);
  const [absenceToRemoveId, setAbsenceToRemoveId] = useState("");

  // A refresh invalidates previews from older schedules; confirmation needs a new one.
  const currentPreview = preview?.revision === revision ? preview.impact : null;
  const absences = snapshot.absences.filter(
    (a) => a.employeeId === employeeId && a.date === date,
  );
  const intervals =
    employee.days.find((d) => d.date === date)?.availability ?? [];

  /** Convert the current form into minute-based input; full days span midnight to midnight. */
  function buildAbsenceInput() {
    /** Convert the time input's HH:mm value to minutes from midnight. */
    const parseTime = (value: string) => {
      const [hours, minutes] = value.split(":").map(Number);
      return hours * 60 + minutes;
    };

    return {
      employeeId,
      date,
      fullDay,
      start: fullDay ? 0 : parseTime(start),
      end: fullDay ? 1440 : parseTime(end),
    };
  }

  /** Request authoritative impact for this revision and refresh stale/expired sessions. */
  async function previewAbsence() {
    setError("");
    setPreviewPending(true);

    try {
      const result = await requestDemo({
        type: "preview",
        revision,
        absence: buildAbsenceInput(),
      });
      setPreview({ revision, impact: result.impact });
    } catch (e) {
      const status = e instanceof ApiError ? e.status : undefined;
      setError(
        status === 409
          ? "Aikataulu muuttui. Esikatsele vaikutukset uudelleen ennen vahvistamista."
          : errorMessage(e),
      );
      if (status === 409 || status === 401) {
        await onRefresh();
      }
    } finally {
      setPreviewPending(false);
    }
  }

  return (
    <>
      <div className="py-5 px-3 border border-line grid grid-cols-3 bg-surface-muted rounded-lg gap-2">
        <div>
          <span className="text-xs block text-muted">Suunniteltu</span>
          <strong className="text-lg font-semibold block mt-2 text-heading phone:text-sm">
            {formatDuration(day.total)}
          </strong>
        </div>
        <div>
          <span className="text-xs block text-muted">Siirtymät</span>
          <strong className="text-lg font-semibold block mt-2 text-heading phone:text-sm">
            {day.travel} min
          </strong>
        </div>
        <div>
          <span className="text-xs block text-muted">
            Kapasiteettia jäljellä
          </span>
          <strong className="text-lg font-semibold block mt-2 text-heading phone:text-sm">
            {day.slots.length
              ? formatDuration(day.remaining)
              : "Ei käytettävissä"}
          </strong>
        </div>
      </div>
      <p className="mt-4 mb-6 text-sm flex gap-2 items-start leading-relaxed text-muted">
        <Clock3 size={15} />
        Käytettävissä:{" "}
        {intervals.length
          ? intervals
              .map((a) => `${formatTime(a.start)}–${formatTime(a.end)}`)
              .join(", ")
          : "ei käytettävissä"}{" "}
        · Enintään {formatDuration(day.limit)}
      </p>
      {isDateLocked ? (
        <div className="my-4 p-3.5 border border-line bg-surface-muted rounded-lg flex gap-2 items-start text-muted text-xs leading-relaxed">
          <LockKeyhole size={18} />
          <p className="text-sm text-muted">
            Mennyt päivä on lukittu. Voit tarkastella tietoja.
          </p>
        </div>
      ) : (
        !isAbsenceFormOpen && (
          <Button
            variant="outline"
            className="w-full"
            onClick={() => setAbsenceFormOpen(true)}
          >
            <Plus size={16} />
            Kirjaa poissaolo
          </Button>
        )
      )}
      {isAbsenceFormOpen && (
        <section className="my-5 p-5 border border-line rounded-lg bg-surface-subtle">
          <h3 className="text-base mb-4 font-semibold">Kirjaa poissaolo</h3>
          <div className="p-1 border border-line flex rounded-md bg-surface mb-5">
            <button
              disabled={isPreviewPending || busy}
              aria-pressed={fullDay}
              onClick={() => {
                setFullDay(true);
                setPreview(null);
              }}
              className="p-2 border-0 flex-1 bg-transparent text-xs rounded-sm text-muted aria-pressed:bg-primary-soft aria-pressed:text-primary aria-pressed:font-semibold"
            >
              Koko päivä
            </button>
            <button
              disabled={isPreviewPending || busy}
              aria-pressed={!fullDay}
              onClick={() => {
                setFullDay(false);
                setPreview(null);
              }}
              className="p-2 border-0 flex-1 bg-transparent text-xs rounded-sm text-muted aria-pressed:bg-primary-soft aria-pressed:text-primary aria-pressed:font-semibold"
            >
              Osa päivästä
            </button>
          </div>
          {!fullDay && (
            <div className="my-4 flex gap-3.5">
              <label className="text-xs text-muted flex-1">
                Alkaa
                <input
                  type="time"
                  disabled={isPreviewPending || busy}
                  required
                  value={start}
                  onChange={(e) => {
                    setStart(e.target.value);
                    setPreview(null);
                  }}
                  className="p-2.5 border border-line-strong block rounded-md mt-1.5 w-full bg-surface text-heading text-sm"
                />
              </label>
              <label className="text-xs text-muted flex-1">
                Päättyy
                <input
                  type="time"
                  disabled={isPreviewPending || busy}
                  required
                  value={end}
                  onChange={(e) => {
                    setEnd(e.target.value);
                    setPreview(null);
                  }}
                  className="p-2.5 border border-line-strong block rounded-md mt-1.5 w-full bg-surface text-heading text-sm"
                />
              </label>
            </div>
          )}
          {error && (
            <p className="my-2.5 text-sm text-muted" role="alert">
              {error}
            </p>
          )}
          {currentPreview !== null ? (
            <div data-testid="absence-preview">
              <h4 className="text-xs font-semibold mb-3.5">
                {currentPreview.length} tehtävää tarvitsee sijaisen
              </h4>
              {currentPreview.map((p) => {
                const job = snapshot.jobs.find((j) => j.id === p.id)!;
                return (
                  <p key={p.id} className="text-sm text-muted mb-3">
                    {
                      snapshot.sites.find((site) => site.id === job.siteId)
                        ?.name
                    }{" "}
                    · {formatTime(job.start)}–{formatTime(job.end)}
                    <small className="block text-xs text-muted mt-1">
                      {p.reason === "travel"
                        ? "Siirtyminen estyy"
                        : "Poissaolo osuu työtehtävään"}
                    </small>
                  </p>
                );
              })}
              <Button
                disabled={busy}
                onClick={() =>
                  void onAction(
                    { type: "absence", absence: buildAbsenceInput() },
                    "Poissaolo kirjattiin. Sijaista tarvitsevat tehtävät näkyvät viikkonäkymässä.",
                  )
                }
              >
                Vahvista poissaolo
              </Button>
            </div>
          ) : (
            <Button
              disabled={isPreviewPending || busy}
              onClick={() => void previewAbsence()}
            >
              {isPreviewPending ? "Tarkistetaan…" : "Esikatsele vaikutukset"}
            </Button>
          )}
          <Button
            variant="ghost"
            disabled={isPreviewPending || busy}
            onClick={() => {
              setAbsenceFormOpen(false);
              setPreview(null);
            }}
          >
            Takaisin
          </Button>
        </section>
      )}
      {absences.map((a) => (
        <div
          className="p-3.5 border border-danger-line bg-danger-soft rounded-lg flex items-center flex-wrap gap-2.5 mt-3.5 text-danger"
          key={a.id}
        >
          <div className="flex-1">
            <strong className="text-xs block">Poissaolo</strong>
            <span className="block mt-1 text-xs">
              {a.fullDay
                ? "Koko päivä"
                : `${formatTime(a.start)}–${formatTime(a.end)}`}
            </span>
          </div>
          {!isDateLocked && (
            <Button
              variant="ghost"
              disabled={busy}
              onClick={() => setAbsenceToRemoveId(a.id)}
            >
              Poista
            </Button>
          )}
          {absenceToRemoveId === a.id && (
            <div className="w-full text-xs leading-relaxed">
              <p className="mt-2 mb-3.5 text-sm text-muted">
                Poissaolon poistaminen palauttaa käytettävyyden. Tehtäviä ei
                siirretä automaattisesti takaisin.
              </p>
              <Button
                disabled={busy}
                onClick={() =>
                  void onAction(
                    { type: "removeAbsence", id: a.id },
                    "Poissaolo poistettiin. Tehtävien jako säilyi ennallaan.",
                  )
                }
              >
                Vahvista poistaminen
              </Button>
              <Button variant="ghost" onClick={() => setAbsenceToRemoveId("")}>
                Takaisin
              </Button>
            </div>
          )}
        </div>
      ))}
      <div className="mt-7 mb-4 flex justify-between items-center">
        <h3 className="text-sm font-semibold text-heading">Päivän tehtävät</h3>
        <span className="text-xs text-muted">{day.jobs.length} kohdetta</span>
      </div>
      {!day.jobs.length && (
        <div className="p-8 text-center text-muted text-xs">
          <p className="text-sm text-muted">Ei jaettuja työtehtäviä.</p>
        </div>
      )}
      {day.jobs.map((job) => {
        const leg = day.legs.find((l) => l.to === job.id);
        const site = snapshot.sites.find((site) => site.id === job.siteId)!;
        return (
          <div key={job.id}>
            {leg && leg.minutes > 0 && (
              <div className="my-3 ml-15 flex items-center gap-2 text-xs text-muted">
                <Car size={14} />
                {formatTime(leg.start)}–{formatTime(leg.end)} · Siirtymä{" "}
                {leg.minutes} min
              </div>
            )}
            <article className="my-2 p-5 border border-line flex gap-4 rounded-lg bg-surface">
              <div className="min-w-11 text-sm font-semibold text-heading">
                {formatTime(job.start)}
                <span className="text-xs font-normal block text-muted mt-2">
                  {formatTime(job.end)}
                </span>
              </div>
              <div className="flex-1 border-l-2 border-line-strong pl-4">
                <h4 className="font-semibold text-heading text-sm">
                  {site.name}
                </h4>
                <p className="text-sm mt-2 flex gap-1 leading-relaxed text-muted">
                  <MapPin size={13} />
                  {site.address}
                </p>
                <div className="flex gap-2 flex-wrap mt-3">
                  <span className="py-1 px-1.5 flex items-center gap-1 text-xs bg-surface-muted rounded-sm text-muted">
                    {formatDuration(job.end - job.start)}
                  </span>
                  {site.vehicle && (
                    <span className="py-1 px-1.5 flex items-center gap-1 text-xs bg-surface-muted rounded-sm text-muted">
                      <Car size={12} />
                      Auto
                    </span>
                  )}
                  <span className="py-1 px-1.5 flex items-center gap-1 text-xs bg-surface-muted rounded-sm text-muted">
                    Jaettu
                  </span>
                </div>
                <p className="text-xs mt-2.5 leading-relaxed text-muted flex gap-1">
                  {site.skills.join(" · ")}
                </p>
              </div>
            </article>
          </div>
        );
      })}
      {snapshot.jobs
        .filter(
          (j) =>
            j.originalEmployeeId === employeeId &&
            j.date === date &&
            j.status !== "assigned",
        )
        .map((job) => (
          <div
            key={job.id}
            className="p-3.5 border border-warning-line rounded-lg flex justify-between items-center gap-2.5 mt-2.5"
          >
            <div>
              <strong className="block text-xs">
                {snapshot.sites.find((site) => site.id === job.siteId)?.name}
              </strong>
              <span className="block mt-1 text-xs text-warning">
                {formatTime(job.start)}–{formatTime(job.end)} ·{" "}
                {job.status === "cancelled" ? "Peruttu" : "Odottaa sijaista"}
              </span>
            </div>
            {job.status === "unresolved" && (
              <Button variant="outline" onClick={() => onJob(job.id)}>
                Etsi sijainen
              </Button>
            )}
          </div>
        ))}
    </>
  );
}
