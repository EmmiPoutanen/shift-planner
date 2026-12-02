/** Scheduling-rule acceptance tests using deterministic fictional snapshots. */
import { describe, it, expect } from "vitest";
import { createFixture } from "../src/demo/fixture";
import {
  absenceImpact,
  daySchedule,
  effectiveAvailability,
  mutate,
  overlaps,
  recommendations,
  validateSnapshot,
} from "../src/domain/engine";
import { type Absence, TODAY } from "../src/domain/model";
/** Build Aino's demo-day absence, treating only midnight-to-midnight as a full day. */
const absence = (start = 0, end = 1440): Absence => ({
  id: "absence-test",
  employeeId: "employee-0",
  date: TODAY,
  start,
  end,
  fullDay: start === 0 && end === 1440,
});
describe("scheduling requirements", () => {
  it("seeds two complete valid weeks with ten employees and twelve sites", () => {
    const s = validateSnapshot(createFixture());
    expect(s.employees).toHaveLength(10);
    expect(s.sites).toHaveLength(12);
    expect(s.employees[0].days).toHaveLength(14);
    expect(s.jobs.length).toBeGreaterThan(100);
  });
  it("includes only homes and offices, with relevant cleaning skills", () => {
    const s = createFixture();
    expect(
      s.sites.every(
        (site) =>
          site.name.startsWith("Koti ") || site.name.endsWith("toimisto"),
      ),
    ).toBe(true);
    expect(new Set(s.sites.flatMap((site) => site.skills))).toEqual(
      new Set(["Kotisiivous", "Toimistosiivous", "Ikkunanpesu"]),
    );
  });
  it("varies weekday work from three to eight hours with one or two days off each week", () => {
    const s = createFixture(),
      workloads: number[] = [];
    for (const employee of s.employees) {
      const totals = employee.days
        .filter((_, d) => d % 7 < 5)
        .map((day) => daySchedule(s, employee, day.date).total);
      expect(new Set(totals.filter((total) => total > 0)).size).toBeGreaterThan(
        1,
      );
      for (let week = 0; week < 2; week++) {
        const days = employee.days.slice(week * 7, week * 7 + 5);
        expect(days.filter((day) => day.dayOff).length).toBeGreaterThanOrEqual(
          1,
        );
        expect(days.filter((day) => day.dayOff).length).toBeLessThanOrEqual(2);
        expect(
          days.filter(
            (day) => daySchedule(s, employee, day.date).jobs.length === 0,
          ).length,
        ).toBe(days.filter((day) => day.dayOff).length);
      }
      for (const total of totals.filter((total) => total > 0)) {
        expect(total).toBeGreaterThanOrEqual(180);
        expect(total).toBeLessThanOrEqual(480);
        workloads.push(total);
      }
    }
    expect(Math.min(...workloads)).toBe(180);
    expect(Math.max(...workloads)).toBe(480);
    expect(
      s.employees.some((e) =>
        e.days.some((d) => d.dayOff && d.availability.length > 0),
      ),
    ).toBe(true);
    expect(
      s.employees.some((e) =>
        e.days.some((d) => d.dayOff && d.availability.length === 0),
      ),
    ).toBe(true);
  });
  it("leaves weekends unavailable for everyone without marking them as days off", () => {
    const s = createFixture();
    for (const employee of s.employees)
      for (const day of employee.days.filter((_, d) => d % 7 >= 5)) {
        expect(day.availability).toEqual([]);
        expect(day.limit).toBe(0);
        expect(day.dayOff).toBe(false);
        expect(daySchedule(s, employee, day.date).jobs).toEqual([]);
      }
  });
  it("uses at least ten minutes between distinct sites and includes a one-hour travel day", () => {
    const s = validateSnapshot(createFixture());
    for (const from of s.sites)
      for (const to of s.sites) {
        const minutes = s.travel[from.id][to.id];
        if (from.id === to.id) expect(minutes).toBe(0);
        else expect(minutes).toBeGreaterThanOrEqual(10);
      }
    const days = s.employees.flatMap((e) =>
      e.days.map((d) => daySchedule(s, e, d.date)),
    );
    expect(days.some((d) => d.travel === 60)).toBe(true);
    expect(days.every((d) => d.total <= d.limit && d.total <= 480)).toBe(true);
    const route = daySchedule(s, s.employees[5], "2026-12-03");
    expect(route.travel).toBe(60);
    expect(route.cleaning).toBe(420);
    expect(route.total).toBe(480);
  });
  it("uses half-open intervals", () => {
    expect(overlaps({ start: 60, end: 120 }, { start: 120, end: 180 })).toBe(
      false,
    );
    expect(overlaps({ start: 60, end: 121 }, { start: 120, end: 180 })).toBe(
      true,
    );
  });
  it("unassigns entire jobs on partial overlap, preserving unaffected jobs", () => {
    const s = createFixture(),
      a = absence(540, 570),
      impact = absenceImpact(s, a);
    expect(impact).toEqual([{ id: "job-2-0-0", reason: "absence" }]);
    const next = mutate(s, { type: "absence", absence: a });
    expect(next.jobs.find((j) => j.id === "job-2-0-0")).toMatchObject({
      employeeId: null,
      status: "unresolved",
      start: 480,
      end: 600,
    });
    expect(next.jobs.find((j) => j.id === "job-2-0-1")).toEqual(
      s.jobs.find((j) => j.id === "job-2-0-1"),
    );
    expect(s.absences).toHaveLength(0);
  });
  it("identifies travel-only impact and keeps newly adjacent route feasible", () => {
    const s = createFixture();
    expect(absenceImpact(s, absence(600, 630))).toEqual([
      { id: "job-2-0-1", reason: "travel" },
    ]);
    const next = mutate(s, { type: "absence", absence: absence(600, 630) });
    expect(daySchedule(next, next.employees[0], TODAY).reasons).toEqual([]);
  });
  it("unions overlapping absences and removal preserves other coverage and jobs", () => {
    let s = mutate(createFixture(), {
      type: "absence",
      absence: absence(540, 570),
    });
    s = mutate(s, {
      type: "absence",
      absence: { ...absence(550, 600), id: "second" },
    });
    expect(effectiveAvailability(s, s.employees[0], TODAY)).toEqual([
      { start: 360, end: 540 },
      { start: 600, end: 1080 },
    ]);
    s = mutate(s, { type: "removeAbsence", id: "absence-test" });
    expect(effectiveAvailability(s, s.employees[0], TODAY)).toEqual([
      { start: 360, end: 550 },
      { start: 600, end: 1080 },
    ]);
    expect(s.jobs.find((j) => j.id === "job-2-0-0")?.status).toBe("unresolved");
  });
  it("excludes home commuting and idle gaps from workload", () => {
    const s = createFixture(),
      day = daySchedule(s, s.employees[0], TODAY);
    expect(day.cleaning).toBe(330);
    expect(day.travel).toBe(20);
    expect(day.total).toBe(350);
    expect(day.legs[0]).toMatchObject({ start: 600, end: 610 });
  });
  it("accepts exactly 480 minutes and excludes one minute more", () => {
    const s = createFixture();
    s.jobs = s.jobs.filter(
      (j) => !(j.date === TODAY && j.employeeId === "employee-0"),
    );
    const job = {
      ...createFixture().jobs.find((j) => j.id === "job-2-0-0")!,
      start: 360,
      end: 840,
    };
    expect(daySchedule(s, s.employees[0], TODAY, job).reasons).toEqual([]);
    expect(
      daySchedule(s, s.employees[0], TODAY, { ...job, end: 841 }).reasons,
    ).toContain("limit");
    s.employees[0].days.find((d) => d.date === TODAY)!.limit = 300;
    expect(daySchedule(s, s.employees[0], TODAY, job).reasons).toContain(
      "limit",
    );
  });
  it("checks outgoing travel even when a job itself fits", () => {
    const s = createFixture(),
      job = {
        ...s.jobs.find((j) => j.id === "job-2-0-1")!,
        start: 600,
        end: 720,
        siteId: "site-2",
      };
    expect(daySchedule(s, s.employees[2], TODAY, job).reasons).toContain(
      "travel",
    );
  });
  it("distinguishes available days off and unavailable days", () => {
    const s = mutate(createFixture(), { type: "absence", absence: absence() });
    const job = s.jobs.find((j) => j.id === "job-2-0-0")!;
    expect(
      recommendations(s, job).find((c) => c.employee.id === "employee-7")
        ?.reasons,
    ).toEqual([]);
    s.employees[7].days.find((d) => d.date === TODAY)!.availability = [];
    expect(
      recommendations(s, job).find((c) => c.employee.id === "employee-7")
        ?.reasons,
    ).toContain("availability");
  });
  it("excludes missing vehicle and unique qualification, reports no candidate", () => {
    let s = mutate(createFixture(), { type: "absence", absence: absence() });
    expect(
      recommendations(
        s,
        s.jobs.find((j) => j.id === "job-2-0-0")!,
      ).find((c) => c.employee.id === "employee-8")?.reasons,
    ).toContain("vehicle");
    s = mutate(s, {
      type: "absence",
      absence: { ...absence(), id: "special", employeeId: "employee-9" },
    });
    expect(
      recommendations(
        s,
        s.jobs.find((j) => j.id === "job-2-9-0")!,
      ).filter((c) => !c.reasons.length),
    ).toHaveLength(0);
  });
  it("ranks all eligible candidates deterministically and refreshes after assignment", () => {
    const s = mutate(createFixture(), { type: "absence", absence: absence() });
    const job = s.jobs.find((j) => j.id === "job-2-0-0")!,
      ranked = recommendations(s, job),
      eligible = ranked.filter((c) => !c.reasons.length);
    expect(eligible.length).toBeGreaterThan(1);
    expect(eligible[0].employee.id).toBe("employee-7");
    expect(recommendations(s, job)).toEqual(ranked);
    const otherJob = s.jobs.find((j) => j.id === "job-2-0-1")!;
    const before = recommendations(s, otherJob).find(
      (c) => c.employee.id === eligible[0].employee.id,
    )!;
    const next = mutate(s, {
      type: "assign",
      id: job.id,
      employeeId: eligible[0].employee.id,
    });
    expect(next.jobs.find((j) => j.id === job.id)).toMatchObject({
      id: job.id,
      siteId: job.siteId,
      start: job.start,
      end: job.end,
      originalEmployeeId: job.originalEmployeeId,
      employeeId: eligible[0].employee.id,
      status: "assigned",
    });
    expect(
      recommendations(
        next,
        next.jobs.find((j) => j.id === job.id)!,
      ),
    ).toEqual([]);
    const after = recommendations(next, otherJob).find(
      (c) => c.employee.id === eligible[0].employee.id,
    )!;
    expect(before.reasons).toEqual([]);
    expect(after.reasons).toEqual([]);
    expect(after.remaining).toBeLessThan(before.remaining);
    expect(after.addedTravel).toBeGreaterThan(before.addedTravel);
  });
  it("uses remaining capacity, experience and stable ID as ranking tie breakers", () => {
    const s = mutate(createFixture(), { type: "absence", absence: absence() });
    const job = s.jobs.find((j) => j.id === "job-2-0-0")!;
    s.jobs = s.jobs.filter((j) => j.status !== "assigned" || j.date !== TODAY);
    s.absences = [];
    s.employees.forEach((e) => {
      e.vehicle = true;
      e.experience = [];
      e.days.find((d) => d.date === TODAY)!.availability = [
        { start: 0, end: 1440 },
      ];
      e.days.find((d) => d.date === TODAY)!.limit = 480;
    });
    s.employees[4].experience = [job.siteId];
    const experienced = s.employees[4];
    // Declaration order must not supply the final ID tie-breaker accidentally.
    s.employees.reverse();
    let ranked = recommendations(s, job);
    expect(ranked.every((c) => c.reasons.length === 0)).toBe(true);
    expect(ranked.map((c) => c.employee.id)).toEqual([
      "employee-4",
      "employee-0",
      "employee-1",
      "employee-2",
      "employee-3",
      "employee-5",
      "employee-6",
      "employee-7",
      "employee-8",
      "employee-9",
    ]);
    experienced.days.find((d) => d.date === TODAY)!.limit = 400;
    ranked = recommendations(s, job);
    expect(ranked.map((c) => c.employee.id)).toEqual([
      "employee-0",
      "employee-1",
      "employee-2",
      "employee-3",
      "employee-5",
      "employee-6",
      "employee-7",
      "employee-8",
      "employee-9",
      "employee-4",
    ]);
  });
  it("prefers less added travel even when another candidate has more remaining capacity", () => {
    const s = createFixture();
    s.employees = s.employees.slice(0, 2);
    s.employees[0].days.find((d) => d.date === TODAY)!.limit = 120;
    const job = {
      ...s.jobs[0],
      date: TODAY,
      start: 600,
      end: 660,
      employeeId: null,
      status: "unresolved" as const,
    };
    s.jobs = [
      job,
      {
        ...job,
        id: "existing-job",
        siteId: "site-1",
        start: 480,
        end: 540,
        employeeId: "employee-1",
        status: "assigned",
      },
    ];
    const ranked = recommendations(validateSnapshot(s), job);
    expect(ranked.map((c) => c.reasons)).toEqual([[], []]);
    expect(ranked.map((c) => c.employee.id)).toEqual([
      "employee-0",
      "employee-1",
    ]);
    expect(ranked[0].addedTravel).toBeLessThan(ranked[1].addedTravel);
    expect(ranked[0].remaining).toBeLessThan(ranked[1].remaining);
  });
  it.each([
    { type: "assign", employeeId: "employee-0" },
    { type: "cancel" },
    { type: "reschedule" },
  ] as const)(
    "rejects $type for an unresolved job on a locked day",
    (action) => {
      const s = createFixture(),
        job = { ...s.jobs[0], employeeId: null, status: "unresolved" as const };
      s.jobs = [job];
      validateSnapshot(s);
      expect(job.date < TODAY).toBe(true);
      // The assignment would otherwise be eligible, so the date lock must reject it.
      expect(daySchedule(s, s.employees[0], job.date, job).reasons).toEqual([]);
      expect(() => mutate(s, { ...action, id: job.id })).toThrow("lukittu");
    },
  );
  it("rejects removing an absence on a locked day", () => {
    const s = createFixture();
    s.jobs = [];
    s.absences = [{ ...absence(), date: "2026-11-30" }];
    validateSnapshot(s);
    expect(() =>
      mutate(s, { type: "removeAbsence", id: "absence-test" }),
    ).toThrow("lukittu");
  });
  it("leaves simulated rescheduling unresolved and cancellation retained", () => {
    let s = mutate(createFixture(), { type: "absence", absence: absence() });
    s = mutate(s, { type: "reschedule", id: "job-2-0-0" });
    expect(s.jobs.find((j) => j.id === "job-2-0-0")).toMatchObject({
      status: "unresolved",
      rescheduleRequested: true,
      start: 480,
    });
    s = mutate(s, { type: "cancel", id: "job-2-0-0" });
    expect(s.jobs.find((j) => j.id === "job-2-0-0")).toMatchObject({
      status: "cancelled",
      employeeId: null,
    });
  });
  it("rejects past mutations, invalid intervals and missing travel rather than falling back", () => {
    expect(() =>
      mutate(createFixture(), {
        type: "absence",
        absence: { ...absence(), date: "2026-11-30" },
      }),
    ).toThrow("lukittu");
    const s = createFixture();
    delete s.travel["site-0"]["site-1"];
    expect(() => validateSnapshot(s)).toThrow("puuttuu");
    expect(() =>
      validateSnapshot({ ...createFixture(), absences: [absence(600, 500)] }),
    ).toThrow();
  });
});
