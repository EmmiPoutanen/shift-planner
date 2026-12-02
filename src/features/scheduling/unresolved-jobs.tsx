/** Actionable unresolved-work list and its all-clear guidance. */
import { AlertCircle, ChevronRight, CheckCircle2, Plus } from "lucide-react";
import {
  type Snapshot,
  type Job,
  formatDate,
  formatTime,
  formatDuration,
} from "@/domain/model";
import { recommendations } from "@/domain/engine";
import { Button } from "@/components/ui/button";

/** Show the supplied week's unresolved jobs with current eligible-replacement counts. */
export function UnresolvedJobs({
  snapshot,
  jobs: unresolved,
  onJob,
  onHelp,
}: {
  snapshot: Snapshot;
  jobs: Job[];
  onJob: (id: string) => void;
  onHelp: () => void;
}) {
  return (
    <section className="mt-7 mb-6">
      <div className="flex justify-between items-center mb-3.5">
        <h2 className="text-sm font-semibold text-heading phone:text-xs">
          {"Ratkaisemattomat tehtävät "}
          <span className="py-1 px-1.5 text-xs rounded-sm bg-line ml-1.5">
            {unresolved.length}
          </span>
        </h2>
        <span className="text-xs text-muted tablet-down:hidden">
          Poissaoloista vapautuneet työt
        </span>
      </div>
      {unresolved.length > 0 ? (
        <div className="flex flex-col gap-2">
          {unresolved.map((job) => {
            const candidates = recommendations(snapshot, job).filter(
              (c) => !c.reasons.length,
            );
            const site = snapshot.sites.find((site) => site.id === job.siteId)!;
            return (
              <button
                key={job.id}
                className="p-4 border border-warning-line bg-surface rounded-lg flex text-left gap-3 items-center tablet-down:flex-wrap"
                onClick={() => onJob(job.id)}
              >
                <span className="grid place-items-center text-warning bg-warning-soft w-8 h-8 rounded-lg">
                  <AlertCircle size={18} />
                </span>
                <div className="flex-1 phone:min-w-43">
                  <strong className="block text-sm">{site.name}</strong>
                  <span className="text-xs text-muted mt-1 block">
                    {formatDate(job.date)} · {formatTime(job.start)}–
                    {formatTime(job.end)} ·{" "}
                    {formatDuration(job.end - job.start)}
                  </span>
                </div>
                <span
                  className={
                    candidates.length
                      ? "text-xs text-success phone:ml-11"
                      : "text-xs text-warning phone:ml-11"
                  }
                >
                  {candidates.length
                    ? `${candidates.length} sopivaa sijaista`
                    : "Ei sopivaa sijaista"}
                </span>
                <span className="flex items-center gap-1 text-xs text-primary ml-4 tablet-down:ml-auto">
                  Ratkaise <ChevronRight size={16} />
                </span>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="p-5 border border-line flex gap-3 items-center bg-success-soft rounded-lg text-success phone:p-4 phone:flex-wrap">
          <CheckCircle2 size={23} />
          <div className="phone:flex-1">
            <strong className="text-xs text-success font-semibold">
              Kaikki kunnossa tällä viikolla
            </strong>
            <p className="text-xs text-success mt-1.5 tablet-down:leading-relaxed">
              Kun kirjaat poissaolon, sijaista tarvitsevat tehtävät ilmestyvät
              tähän.
            </p>
          </div>
          <Button
            variant="ghost"
            onClick={onHelp}
            className="ml-auto text-xs text-success phone:p-0 phone:ml-8 phone:min-h-5"
          >
            Kokeile poissaoloa <Plus size={15} />
          </Button>
        </div>
      )}
    </section>
  );
}
