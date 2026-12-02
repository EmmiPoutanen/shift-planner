/** Replacement comparison and simulated customer-message flows for one job. */
"use client";

import type { ActionHandler } from "@/api/demo-contract";
import { useState } from "react";
import {
  MapPin,
  Clock3,
  Car,
  AlertCircle,
  Check,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { initials } from "./initials";
import {
  type Snapshot,
  type Job,
  formatTime,
  formatDuration,
  formatDate,
  reasonLabels,
} from "@/domain/model";
import { recommendations } from "@/domain/engine";

/** Explain candidates and exclusions, then request a confirmed assignment or simulation. */
export function ResolutionPanel({
  snapshot,
  job,
  busy,
  onAction,
}: {
  snapshot: Snapshot;
  job: Job;
  busy: boolean;
  onAction: ActionHandler;
}) {
  const [candidateId, setCandidateId] = useState("");
  const [message, setMessage] = useState<"cancel" | "reschedule" | null>(null);

  const site = snapshot.sites.find((site) => site.id === job.siteId)!;
  const candidates = recommendations(snapshot, job);
  const eligibleCandidates = candidates.filter(
    (candidate) => !candidate.reasons.length,
  );
  const excludedCandidates = candidates.filter(
    (candidate) => candidate.reasons.length,
  );
  const selectedCandidate = eligibleCandidates.find(
    (candidate) => candidate.employee.id === candidateId,
  );

  if (job.status !== "unresolved") {
    return (
      <div className="my-4 p-3.5 border border-line bg-surface-muted rounded-lg flex gap-2 items-start text-muted text-xs leading-relaxed">
        <Check size={18} />
        <p className="text-sm text-muted">
          {job.status === "assigned"
            ? "Tehtävä on jo jaettu. Päivitetty aikataulu näkyy viikkonäkymässä."
            : "Tehtävä on peruttu."}
        </p>
      </div>
    );
  }
  return (
    <>
      <div className="p-5 border border-line bg-surface-subtle rounded-lg">
        <span className="py-1 px-2 inline-block rounded-sm bg-warning-soft text-warning text-xs">
          Odottaa ratkaisua
        </span>
        <p className="text-sm mt-2 flex gap-1 leading-relaxed text-muted">
          <MapPin size={15} />
          {site.address}
        </p>
        <div className="flex gap-2 flex-wrap mt-3">
          <span className="py-1 px-1.5 flex items-center gap-1 text-xs bg-surface-muted rounded-sm text-muted">
            <Clock3 size={13} />
            {formatDuration(job.end - job.start)}
          </span>
          {site.vehicle && (
            <span className="py-1 px-1.5 flex items-center gap-1 text-xs bg-surface-muted rounded-sm text-muted">
              <Car size={13} />
              Auto vaaditaan
            </span>
          )}
        </div>
        <p className="text-xs mt-2 leading-relaxed text-muted flex gap-1">
          Vaadittu osaaminen: {site.skills.join(", ")}
        </p>
        {job.rescheduleRequested && (
          <span className="py-1 px-2 inline-block rounded-sm bg-surface-muted text-muted text-xs">
            Siirtopyyntö simuloitu
          </span>
        )}
      </div>
      <div className="mt-7 mb-4 flex justify-between items-center">
        <h3 className="text-sm font-semibold text-heading">Sopivat sijaiset</h3>
        <span className="text-xs text-muted">
          {eligibleCandidates.length} työntekijää
        </span>
      </div>
      <p className="text-sm leading-relaxed mb-5 text-muted">
        Vähiten lisäsiirtymää ensin, sitten jäljelle jäävä kapasiteetti ja
        kohdetuntemus.
      </p>
      {eligibleCandidates.length === 0 && (
        <div className="p-6 border border-warning-line text-center rounded-lg bg-warning-soft text-warning">
          <AlertCircle size={23} className="mb-3 mx-auto" />
          <h4 className="text-sm text-warning">Sopivaa sijaista ei löytynyt</h4>
          <p className="text-sm leading-loose mt-2 text-muted">
            Voit jättää tehtävän odottamaan tai simuloida asiakkaalle viestin.
          </p>
        </div>
      )}
      {eligibleCandidates.map((candidate, i) => (
        <button
          className="group/candidate p-4 border border-line rounded-lg mb-3 w-full text-left bg-surface aria-pressed:border-focus aria-pressed:bg-primary-soft aria-pressed:shadow-selected"
          key={candidate.employee.id}
          aria-pressed={candidateId === candidate.employee.id}
          onClick={() => {
            setCandidateId(candidate.employee.id);
            setMessage(null);
          }}
        >
          <div className="flex items-center gap-2.5">
            <span className="rounded-full w-8 h-8 inline-flex items-center justify-center text-xs shrink-0 text-muted bg-primary-soft font-semibold">
              {initials(candidate.employee.name)}
            </span>
            <div className="flex-1">
              <strong className="block text-heading font-semibold text-sm">
                {candidate.employee.name}
              </strong>
              <span className="block text-xs mt-1 text-muted">
                {i === 0 ? "Helpoin sijoittaa" : "Käytettävissä"}
                {candidate.employee.days.find((d) => d.date === job.date)
                  ?.dayOff
                  ? " · Vapaana"
                  : ""}
              </span>
            </div>
            <span className="border border-line-strong w-4 h-4 rounded-full text-white grid place-items-center group-aria-pressed/candidate:border-primary group-aria-pressed/candidate:bg-primary">
              {candidateId === candidate.employee.id && <Check size={14} />}
            </span>
          </div>
          <div className="mt-4 mb-3 flex gap-5 phone:gap-2">
            <span className="text-xs flex-1 text-muted">
              <strong className="block text-heading mb-1 font-semibold text-sm">
                {formatDuration(candidate.total)}
              </strong>
              päivän työaika
            </span>
            <span className="text-xs flex-1 text-muted">
              <strong className="block text-heading mb-1 font-semibold text-sm">
                {candidate.addedTravel} min
              </strong>
              lisäsiirtymää
            </span>
            <span className="text-xs flex-1 text-muted">
              <strong className="block text-heading mb-1 font-semibold text-sm">
                {formatDuration(candidate.remaining)}
              </strong>
              jää vapaaksi
            </span>
          </div>
          <div className="border-t border-t-line pt-2.5 flex flex-wrap gap-x-2.5 gap-y-1.5">
            <span className="text-xs flex items-center gap-1 text-success">
              <Check size={12} />
              Aika ja osaaminen sopivat
            </span>
            {site.vehicle && (
              <span className="text-xs flex items-center gap-1 text-success">
                <Car size={12} />
                Auto käytössä
              </span>
            )}
            {candidate.experienced && (
              <span className="text-xs flex items-center gap-1 text-success">
                Kohde ennestään tuttu
              </span>
            )}
          </div>
        </button>
      ))}
      {selectedCandidate && (
        <div className="my-5 p-4 border border-line bg-primary-soft rounded-lg">
          <p className="text-sm leading-loose text-muted mb-4">
            <strong>{selectedCandidate.employee.name}</strong> ottaa koko
            tehtävän klo {formatTime(job.start)}–{formatTime(job.end)}. Päivän
            työaika on tämän jälkeen {formatDuration(selectedCandidate.total)} /{" "}
            {formatDuration(selectedCandidate.limit)}.
          </p>
          <Button
            className="w-full"
            disabled={busy}
            onClick={() =>
              void onAction(
                {
                  type: "assign",
                  id: job.id,
                  employeeId: selectedCandidate.employee.id,
                },
                `Tehtävä siirrettiin: ${selectedCandidate.employee.name}.`,
              )
            }
          >
            Vahvista sijainen
          </Button>
        </div>
      )}
      <details className="mt-2.5 mb-6 pt-4 pb-5 border-b border-b-line">
        <summary className="cursor-pointer text-xs text-muted">
          Miksi muut eivät sovi? ({excludedCandidates.length})
        </summary>
        {excludedCandidates.map((candidate) => (
          <div
            key={candidate.employee.id}
            className="p-3 border-b border-b-line"
          >
            <strong className="text-xs font-semibold block text-muted">
              {candidate.employee.name}
            </strong>
            <span className="block text-xs mt-1.5 leading-relaxed text-muted">
              {candidate.reasons.map((r) => reasonLabels[r]).join(" · ")}
            </span>
          </div>
        ))}
      </details>
      <section>
        <h3 className="text-sm font-semibold text-heading">Muut vaihtoehdot</h3>
        <p className="mt-2.5 mb-4 text-sm text-muted leading-relaxed">
          Tehtävä voi jäädä odottamaan myöhempää ratkaisua.
        </p>
        <div className="flex gap-2 flex-wrap">
          <Button variant="outline" onClick={() => setMessage("reschedule")}>
            Siirtopyyntö
          </Button>
          <Button variant="outline" onClick={() => setMessage("cancel")}>
            Peruutusviesti
          </Button>
        </div>
        {message && (
          <div className="p-5 border border-line rounded-lg mt-5">
            <span className="text-xs text-muted tracking-widest font-bold">
              VIESTIN ESIKATSELU
            </span>
            <p className="my-4 text-sm text-muted leading-loose">
              {message === "cancel"
                ? `Hei! Joudumme peruuttamaan kohteen ${site.name} siivouksen ${formatDate(job.date)} klo ${formatTime(job.start)}. Pahoittelemme muutosta.`
                : `Hei! Voisimmeko sopia uuden ajan kohteen ${site.name} siivoukselle ${formatDate(job.date)}? Sovittu aika oli klo ${formatTime(job.start)}.`}
            </p>
            <div className="my-4 p-3.5 border border-line bg-surface-muted rounded-lg flex gap-2 items-start text-muted text-xs leading-relaxed">
              <ShieldCheck size={17} />
              <p className="text-sm text-muted">
                Vain simulaatio. Asiakkaalle ei lähetetä viestiä.
                {message === "reschedule"
                  ? " Tehtävä jää ratkaisemattomaksi alkuperäiseen aikaan."
                  : " Tehtävä merkitään demossa perutuksi."}
              </p>
            </div>
            <Button
              disabled={busy}
              onClick={() =>
                void onAction(
                  { type: message, id: job.id },
                  message === "cancel"
                    ? "Peruutus simuloitiin. Tehtävä merkittiin perutuksi."
                    : "Siirtopyyntö simuloitiin. Tehtävä odottaa edelleen ratkaisua.",
                )
              }
            >
              Simuloi lähetys
            </Button>
          </div>
        )}
      </section>
    </>
  );
}
