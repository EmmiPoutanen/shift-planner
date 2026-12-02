/** Seed-data regressions for independent snapshots, stable identities, and invalid definitions. */
import { describe, expect, it } from "vitest";
import { createFixture } from "../src/demo/fixture";
import { demoEmployees, demoSites } from "../src/demo/people-and-sites";
import { demoSchedules } from "../src/demo/schedules";

describe("explicit demo definitions", () => {
  it("returns deterministic, independent snapshots", () => {
    const first = createFixture(),
      second = createFixture();
    expect(first).toEqual(second);
    first.employees[0].skills.push("changed");
    first.employees[0].days[0].availability[0].start = 0;
    first.sites[0].skills.push("changed");
    first.travel["site-0"]["site-1"] = 999;
    first.jobs[0].start = 0;
    expect(createFixture()).toEqual(second);
  });
  it("does not infer capabilities or routes from declaration order or display names", () => {
    const original = createFixture();
    const employees = [...demoEmployees],
      sites = [...demoSites];
    const employeeNames = demoEmployees.map((e) => e.name),
      siteNames = demoSites.map((s) => s.name);
    try {
      demoEmployees.forEach((e) => (e.name = "Renamed employee"));
      demoSites.forEach((s) => (s.name = "Renamed site"));
      demoEmployees.reverse();
      demoSites.reverse();
      const changed = createFixture();
      expect(changed.jobs).toEqual(original.jobs);
      expect(changed.travel).toEqual(original.travel);
      for (const employee of original.employees)
        expect(changed.employees.find((e) => e.id === employee.id)).toEqual({
          ...employee,
          name: "Renamed employee",
        });
      for (const site of original.sites)
        expect(changed.sites.find((s) => s.id === site.id)).toEqual({
          ...site,
          name: "Renamed site",
        });
    } finally {
      demoEmployees.splice(0, demoEmployees.length, ...employees);
      demoSites.splice(0, demoSites.length, ...sites);
      demoEmployees.forEach((e, i) => (e.name = employeeNames[i]));
      demoSites.forEach((s, i) => (s.name = siteNames[i]));
    }
  });
  it("rejects invalid authored times and unknown references without a fallback", () => {
    const job = demoSchedules[0].jobs[0],
      saved = { ...job };
    try {
      job.start = "25:00";
      expect(() => createFixture()).toThrow("Invalid demo time");
      job.start = saved.start;
      job.siteId = "missing-site";
      expect(() => createFixture()).toThrow();
    } finally {
      Object.assign(job, saved);
    }
  });
});
