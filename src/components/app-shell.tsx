/** Shared application chrome; the workspace supplies content and navigation actions. */
"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { CalendarDays, CircleHelp, Sparkles } from "lucide-react";

/** Render the sidebar and supervisor header around the current workspace content. */
export function AppShell({
  children,
  onSchedule,
  onHelp,
}: {
  children: ReactNode;
  onSchedule: () => void;
  onHelp: () => void;
}) {
  return (
    <div className="min-h-screen flex">
      <aside className="pt-9 pb-5 px-5 w-sidebar shrink-0 bg-surface border-r border-r-line fixed inset-y-0 left-0 flex flex-col compact:w-sidebar-compact compact:px-3 tablet-down:hidden">
        <Link
          href="/"
          className="px-1.5 flex items-center font-bold text-primary text-lg tracking-tight compact:text-sm compact:px-0.5"
          aria-label="Shift-planner etusivu"
        >
          <span className="bg-primary text-white rounded-xl grid place-items-center w-7 h-7 mr-2 compact:w-6 compact:h-6 compact:mr-1.5">
            <Sparkles size={23} />
          </span>
          <span className="whitespace-nowrap">Shift-planner</span>
        </Link>
        <div className="mt-12 mb-3.5 mx-3.5 text-xs tracking-widest text-muted font-bold">
          TYÖNJOHTO
        </div>
        <button
          className="py-3 px-3.5 border-0 bg-primary-soft flex items-center gap-3 rounded-lg w-full text-left text-primary text-sm font-semibold compact:text-xs compact:gap-2"
          onClick={onSchedule}
        >
          <CalendarDays size={19} />
          Työvuorot
          <span className="h-1.5 w-1.5 bg-primary rounded-full ml-auto" />
        </button>
        <div className="mt-auto">
          <button
            className="py-3 px-3.5 border-0 bg-transparent flex items-center gap-3 rounded-lg w-full text-left text-muted text-sm compact:text-xs compact:gap-2"
            onClick={onHelp}
          >
            <CircleHelp size={18} />
            Näin kokeilet demoa
          </button>
        </div>
      </aside>
      <div className="flex-1 min-w-0 ml-sidebar compact:ml-sidebar-compact tablet-down:ml-0">
        <header className="px-10 h-20 border-b border-b-line bg-surface flex items-center justify-between compact:px-6 tablet-down:h-16 phone:px-4">
          <span className="text-xs text-muted">
            Työnjohto <span className="mx-3 text-muted">/</span>{" "}
            <strong className="text-heading font-medium">Työvuorot</strong>
          </span>
          <div className="flex items-center gap-2.5">
            <span className="rounded-full w-8 h-8 inline-flex items-center justify-center text-xs shrink-0 text-muted bg-primary-soft font-semibold">
              TJ
            </span>
            <div className="phone:hidden">
              <strong className="block text-xs">Työnjohtaja</strong>
              <span className="block text-xs mt-1 text-muted">Demoyritys</span>
            </div>
          </div>
        </header>
        {children}
      </div>
    </div>
  );
}
