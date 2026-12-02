/** Coordinate session requests, weekly navigation, feedback, and detail sheets. */
"use client";

import type { SchedulingAction, SessionData } from "@/api/demo-contract";
import { useCallback, useEffect, useRef, useState } from "react";
import { RotateCcw, AlertCircle, CheckCircle2 } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Sheet } from "@/components/ui/sheet";
import { FIRST_WEEK, addDays, formatTime, formatDate } from "@/domain/model";
import { requestDemo, ApiError, errorMessage } from "@/api/demo-client";
import { DayPanel } from "./day-panel";
import { ResolutionPanel } from "./resolution-panel";
import { WeeklySchedule } from "./weekly-schedule";
import { WeekOverview } from "./week-overview";
import { UnresolvedJobs } from "./unresolved-jobs";
import { DemoHelpPanel, ResetDemoPanel } from "./demo-panels";

/** The single sheet currently open; IDs resolve against the latest snapshot. */
type Selection =
  | { type: "day"; employeeId: string; date: string }
  | { type: "job"; id: string }
  | { type: "reset" }
  | { type: "help" };

/** Own server-backed session state and pass data/actions to scheduling views. */
export function Workspace() {
  const [sessionData, setSessionData] = useState<SessionData | null>(null);
  const [week, setWeek] = useState(FIRST_WEEK);
  const [selection, setSelection] = useState<Selection | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [expired, setExpired] = useState(false);

  const bootstrapStarted = useRef(false);
  const activeSelection = useRef<Selection | null>(null);
  const restoreFocus = useRef<HTMLElement | null>(null);

  /** Ignore late responses from older revisions or replaced sessions. */
  const updateData = useCallback((incoming: SessionData) => {
    setSessionData((current) => {
      if (!current) {
        return incoming;
      }

      // Absolute expiry stays fixed within a session and advances on replacement.
      const isNewerSession = incoming.expiresAt > current.expiresAt;
      const isCurrentSession = incoming.expiresAt === current.expiresAt;
      const isCurrentOrNewerRevision = incoming.revision >= current.revision;

      if (isNewerSession || (isCurrentSession && isCurrentOrNewerRevision)) {
        return incoming;
      }

      return current;
    });
    setExpired(false);
  }, []);

  /** Reload shared-tab changes, optionally preserving a mutation error for display. */
  const refresh = useCallback(
    async (clearError = true) => {
      try {
        updateData(await requestDemo());
        if (clearError) {
          setError("");
        }
      } catch (e) {
        setError(errorMessage(e));
        if (e instanceof ApiError && e.status === 401) {
          setExpired(true);
        }
      }
    },
    [updateData],
  );

  /** Open or resume a demo session and manage its initial loading state. */
  const bootstrap = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      updateData(await requestDemo({ type: "bootstrap" }));
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  }, [updateData]);

  useEffect(() => {
    if (!bootstrapStarted.current) {
      bootstrapStarted.current = true;
      void bootstrap();
    }
  }, [bootstrap]);

  useEffect(() => {
    const onFocus = () => {
      if (sessionData) {
        void refresh();
      }
    };

    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [sessionData, refresh]);

  /** Track sheet identity so a pending save cannot dismiss a subsequently opened sheet. */
  function selectSheet(next: Selection | null) {
    activeSelection.current = next;
    setSelection(next);
  }

  /** Remember the triggering element so closing the sheet can restore keyboard focus. */
  function openSheet(next: Selection) {
    restoreFocus.current = document.activeElement as HTMLElement;
    selectSheet(next);
    setError("");
  }

  /** Dismiss the sheet and restore focus after React processes the state change. */
  function closeSheet() {
    selectSheet(null);
    setError("");
    queueMicrotask(() => {
      const trigger = restoreFocus.current;
      if (trigger?.isConnected) {
        trigger.focus();
      }
    });
  }

  /** Submit against the current revision, refreshing conflicts without hiding errors. */
  async function submitAction(command: SchedulingAction, message: string) {
    if (!sessionData) {
      return;
    }

    setBusy(true);
    setError("");

    try {
      const next = await requestDemo({
        ...command,
        revision: sessionData.revision,
      });
      updateData(next);
      setNotice(message);
      if (activeSelection.current === selection) {
        closeSheet();
      }
    } catch (e) {
      setError(errorMessage(e));
      if (e instanceof ApiError && e.status === 409) {
        await refresh(false);
      }
      if (e instanceof ApiError && e.status === 401) {
        setExpired(true);
      }
    } finally {
      setBusy(false);
    }
  }

  const dates = Array.from({ length: 7 }, (_, i) => addDays(week, i));
  const snapshot = sessionData?.snapshot;
  const unresolved =
    snapshot?.jobs.filter(
      (job) => job.status === "unresolved" && dates.includes(job.date),
    ) ?? [];

  const selectedEmployee =
    selection?.type === "day"
      ? snapshot?.employees.find(
          (employee) => employee.id === selection.employeeId,
        )
      : undefined;
  const selectedJob =
    selection?.type === "job"
      ? snapshot?.jobs.find((job) => job.id === selection.id)
      : undefined;

  let title = "";
  let description = "";

  if (selection?.type === "day" && selectedEmployee) {
    title = selectedEmployee.name;
    description = formatDate(selection.date, {
      weekday: "long",
      day: "numeric",
      month: "long",
    });
  } else if (selectedJob && snapshot) {
    title =
      snapshot.sites.find((site) => site.id === selectedJob.siteId)?.name ??
      "Työtehtävä";
    description = `${formatDate(selectedJob.date)} · ${formatTime(selectedJob.start)}–${formatTime(selectedJob.end)}`;
  } else if (selection?.type === "reset") {
    title = "Palautetaanko demo alkutilaan?";
    description = "Vain tämän selaimen tekemät muutokset poistetaan.";
  } else {
    title = "Tutustu demoon";
    description =
      "Esimerkki työvuorojen hallinnasta. Voit tutustua sovellukseen joko vapaasti tai kahden alla olevan esimerkkitilanteen kautta. Sovellus demonstroi sitä, kuinka työntkeijän työvuorot voidaan jakaa uudelleen sairastumisen tai muun poissaolon vuoksi. Demossa on tilanteita, jossa uudelleenjako onnistuu, mutta myös sellaisia jossa se ei onnistu.";
  }

  return (
    <AppShell
      onSchedule={() => {
        setWeek(FIRST_WEEK);
        selectSheet(null);
      }}
      onHelp={() => openSheet({ type: "help" })}
    >
      <main className="m-auto pt-6 pb-5 px-9 max-w-workspace wide:py-8 wide:px-11 compact:p-6 phone:py-4 phone:px-3">
        <div className="py-2 px-3 border border-line bg-primary-soft rounded-lg min-h-10 flex items-center justify-between text-muted text-xs gap-4 phone:gap-1.5 phone:px-2">
          <span className="flex gap-2 items-center">
            <span className="py-0.5 px-1 border border-line-strong text-xs tracking-widest text-heading rounded-sm font-bold">
              DEMO
            </span>
            <span>
              Kaikki tiedot ovat kuvitteellisia.{" "}
              <span className="text-heading tablet-down:hidden">
                Demon päivä: ke 2.12.2026.
              </span>
            </span>
          </span>
          <button
            onClick={() => openSheet({ type: "reset" })}
            disabled={!sessionData || busy}
            className="border-0 flex items-center gap-1.5 text-xs text-heading bg-transparent whitespace-nowrap phone:gap-1"
          >
            <RotateCcw size={14} />
            Palauta alkutilaan
          </button>
        </div>
        <div className="mt-8 mb-6 flex items-center justify-between phone:mt-6">
          <div>
            <div className="text-xs text-muted tracking-widest font-bold">
              TYÖVUOROSUUNNITTELU
            </div>
            <h1 className="mt-2 mb-2 text-3xl font-semibold tracking-tight text-heading tablet-down:text-2xl">
              Viikon työvuorot
            </h1>
          </div>
        </div>
        {notice && (
          <div
            className="my-4 py-3 px-4 border border-success-line flex items-center gap-2.5 rounded-lg text-xs leading-relaxed bg-success-soft text-success"
            role="status"
          >
            <CheckCircle2 size={18} />
            {notice}
            <button
              onClick={() => setNotice("")}
              aria-label="Sulje ilmoitus"
              className="border-0 ml-auto bg-transparent text-success text-xl"
            >
              ×
            </button>
          </div>
        )}
        {error && !selection && (
          <div
            className="my-4 py-3 px-4 border border-danger-line flex items-center gap-2.5 rounded-lg text-xs leading-relaxed bg-danger-soft text-danger flex-wrap"
            role="alert"
          >
            <AlertCircle size={18} />
            {error}
            <Button
              variant="outline"
              onClick={() =>
                void (expired || !sessionData ? bootstrap() : refresh())
              }
            >
              {expired ? "Avaa uusi demo" : "Yritä uudelleen"}
            </Button>
          </div>
        )}
        <WeekOverview
          snapshot={snapshot}
          dates={dates}
          loading={loading}
          unresolvedCount={unresolved.length}
        />
        {snapshot && unresolved.length > 0 && (
          <UnresolvedJobs
            snapshot={snapshot}
            jobs={unresolved}
            onJob={(id) => openSheet({ type: "job", id })}
            onHelp={() => openSheet({ type: "help" })}
          />
        )}
        <WeeklySchedule
          snapshot={snapshot}
          week={week}
          loading={loading}
          onWeekChange={setWeek}
          onDay={(employeeId, date) =>
            openSheet({ type: "day", employeeId, date })
          }
        />
        {snapshot && unresolved.length === 0 && (
          <UnresolvedJobs
            snapshot={snapshot}
            jobs={unresolved}
            onJob={(id) => openSheet({ type: "job", id })}
            onHelp={() => openSheet({ type: "help" })}
          />
        )}
      </main>
      <Sheet
        open={!!selection}
        onClose={closeSheet}
        title={title}
        description={description}
      >
        {error && (
          <div
            className="my-4 py-3 px-4 border border-danger-line flex items-center gap-2.5 rounded-lg text-xs leading-relaxed bg-danger-soft text-danger flex-wrap"
            role="alert"
          >
            {error}
            {expired && (
              <Button
                onClick={() => {
                  closeSheet();
                  void bootstrap();
                }}
              >
                Avaa uusi demo
              </Button>
            )}
          </div>
        )}
        {snapshot &&
          sessionData &&
          selection?.type === "day" &&
          selectedEmployee && (
            <DayPanel
              key={`${selection.employeeId}-${selection.date}-${sessionData.expiresAt}`}
              snapshot={snapshot}
              employeeId={selection.employeeId}
              date={selection.date}
              revision={sessionData.revision}
              busy={busy}
              onAction={submitAction}
              onRefresh={refresh}
              onJob={(id) => selectSheet({ type: "job", id })}
            />
          )}
        {snapshot && selectedJob && (
          <ResolutionPanel
            key={`${selectedJob.id}-${sessionData?.revision}`}
            snapshot={snapshot}
            job={selectedJob}
            busy={busy}
            onAction={submitAction}
          />
        )}
        {selection?.type === "reset" && (
          <ResetDemoPanel
            busy={busy}
            onClose={closeSheet}
            onConfirm={() =>
              void submitAction(
                { type: "reset" },
                "Demo palautettiin alkutilaan.",
              )
            }
          />
        )}
        {selection?.type === "help" && (
          <DemoHelpPanel
            onDay={(employeeId, date) => {
              setWeek(FIRST_WEEK);
              selectSheet({ type: "day", employeeId, date });
            }}
          />
        )}
      </Sheet>
    </AppShell>
  );
}
