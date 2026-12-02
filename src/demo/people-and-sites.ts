/** Explicit fictional employee capabilities, day-off choices, and site requirements. */
import type { Employee, Snapshot } from "../domain/model";

// These are fictional people and fixed demo choices.
// Ordinary weekdays use the stated availability. Each dated day off explicitly
// says whether the person may be called in. Weekends are always unavailable.
export type DemoEmployee = Omit<Employee, "days"> & {
  availability: { start: string; end: string };
  dailyLimit: number; // Minutes of cleaning + inter-site travel, not the availability span.
  daysOff: Record<string, "available" | "unavailable">;
};

export const demoEmployees: DemoEmployee[] = [
  // Aino Korhonen
  {
    id: "employee-0",
    name: "Aino Korhonen",
    role: "Siivooja",
    skills: ["Kotisiivous", "Toimistosiivous"],
    vehicle: true,
    experience: ["site-0", "site-3"],
    availability: { start: "06:00", end: "18:00" },
    dailyLimit: 480,
    daysOff: { "2026-12-04": "unavailable", "2026-12-07": "available" },
  },
  // Mikko Laine
  {
    id: "employee-1",
    name: "Mikko Laine",
    role: "Siivooja",
    skills: ["Kotisiivous", "Toimistosiivous"],
    vehicle: true,
    experience: ["site-1", "site-4"],
    availability: { start: "06:00", end: "18:00" },
    dailyLimit: 480,
    daysOff: {
      "2026-12-01": "available",
      "2026-12-03": "available",
      "2026-12-09": "unavailable",
      "2026-12-11": "unavailable",
    },
  },
  // Sofia Nieminen
  {
    id: "employee-2",
    name: "Sofia Nieminen",
    role: "Siivooja",
    skills: ["Kotisiivous", "Toimistosiivous"],
    vehicle: false,
    experience: ["site-2", "site-5"],
    availability: { start: "06:00", end: "18:00" },
    dailyLimit: 480,
    daysOff: { "2026-11-30": "unavailable", "2026-12-08": "available" },
  },
  // Elias Virtanen
  {
    id: "employee-3",
    name: "Elias Virtanen",
    role: "Siivooja",
    skills: ["Kotisiivous", "Toimistosiivous"],
    vehicle: true,
    experience: ["site-3", "site-6"],
    availability: { start: "06:00", end: "18:00" },
    dailyLimit: 480,
    daysOff: {
      "2026-12-01": "available",
      "2026-12-04": "available",
      "2026-12-07": "unavailable",
      "2026-12-09": "unavailable",
    },
  },
  // Emma Salonen
  {
    id: "employee-4",
    name: "Emma Salonen",
    role: "Siivooja",
    skills: ["Kotisiivous", "Toimistosiivous"],
    vehicle: true,
    experience: ["site-4", "site-7"],
    availability: { start: "06:00", end: "18:00" },
    dailyLimit: 480,
    daysOff: { "2026-12-03": "unavailable", "2026-12-11": "available" },
  },
  // Lauri Mäkinen
  {
    id: "employee-5",
    name: "Lauri Mäkinen",
    role: "Siivooja",
    skills: ["Kotisiivous", "Toimistosiivous"],
    vehicle: true,
    experience: ["site-5", "site-8"],
    availability: { start: "06:00", end: "18:00" },
    dailyLimit: 480,
    daysOff: {
      "2026-11-30": "available",
      "2026-12-04": "available",
      "2026-12-07": "unavailable",
      "2026-12-08": "unavailable",
    },
  },
  // Venla Lehtinen
  {
    id: "employee-6",
    name: "Venla Lehtinen",
    role: "Siivooja",
    skills: ["Kotisiivous", "Toimistosiivous"],
    vehicle: true,
    experience: ["site-6", "site-9"],
    availability: { start: "06:00", end: "18:00" },
    dailyLimit: 480,
    daysOff: { "2026-12-01": "unavailable", "2026-12-09": "available" },
  },
  // Oskari Heikkinen
  {
    id: "employee-7",
    name: "Oskari Heikkinen",
    role: "Siivooja",
    skills: ["Kotisiivous", "Toimistosiivous"],
    vehicle: true,
    experience: ["site-7", "site-10"],
    availability: { start: "06:00", end: "18:00" },
    dailyLimit: 480,
    daysOff: {
      "2026-12-02": "available",
      "2026-12-04": "available",
      "2026-12-07": "unavailable",
      "2026-12-10": "unavailable",
    },
  },
  // Iida Koskinen — shorter availability and a six-hour daily limit.
  {
    id: "employee-8",
    name: "Iida Koskinen",
    role: "Siivooja",
    skills: ["Kotisiivous", "Toimistosiivous"],
    vehicle: false,
    experience: ["site-8", "site-0"],
    availability: { start: "09:00", end: "17:00" },
    dailyLimit: 360,
    daysOff: {
      "2026-11-30": "unavailable",
      "2026-12-03": "unavailable",
      "2026-12-08": "available",
      "2026-12-11": "available",
    },
  },
  // Eeva Saarinen — the only window-cleaning specialist.
  {
    id: "employee-9",
    name: "Eeva Saarinen",
    role: "Siivooja",
    skills: ["Kotisiivous", "Toimistosiivous", "Ikkunanpesu"],
    vehicle: true,
    experience: ["site-9", "site-1"],
    availability: { start: "06:00", end: "18:00" },
    dailyLimit: 480,
    daysOff: { "2026-12-01": "available", "2026-12-09": "unavailable" },
  },
];

// Skills and vehicle requirements are explicit: renaming a site changes no rules.
export const demoSites: Snapshot["sites"] = [
  {
    id: "site-0",
    name: "Koti Aurinkolahti",
    address: "Aurinkokuja 2, Helsinki",
    skills: ["Kotisiivous"],
    vehicle: true,
  },
  {
    id: "site-1",
    name: "Koivurannan toimisto",
    address: "Koivukatu 3, Helsinki",
    skills: ["Toimistosiivous"],
    vehicle: false,
  },
  {
    id: "site-2",
    name: "Koti Merituuli",
    address: "Meripolku 4, Helsinki",
    skills: ["Kotisiivous"],
    vehicle: false,
  },
  {
    id: "site-3",
    name: "Valon toimisto",
    address: "Valotie 5, Helsinki",
    skills: ["Toimistosiivous"],
    vehicle: false,
  },
  {
    id: "site-4",
    name: "Koti Pilvipolku",
    address: "Aurinkokuja 6, Helsinki",
    skills: ["Kotisiivous"],
    vehicle: false,
  },
  {
    id: "site-5",
    name: "Säteen toimisto",
    address: "Koivukatu 7, Helsinki",
    skills: ["Toimistosiivous"],
    vehicle: true,
  },
  {
    id: "site-6",
    name: "Sataman toimisto",
    address: "Meripolku 8, Helsinki",
    skills: ["Toimistosiivous"],
    vehicle: false,
  },
  {
    id: "site-7",
    name: "Koti Puistokulma",
    address: "Valotie 9 A 27, Helsinki",
    skills: ["Kotisiivous"],
    vehicle: false,
  },
  {
    id: "site-8",
    name: "Verson toimisto",
    address: "Aurinkokuja 10, Helsinki",
    skills: ["Toimistosiivous"],
    vehicle: false,
  },
  {
    id: "site-9",
    name: "Koti Lehmuspiha",
    address: "Koivukatu 11, Helsinki",
    skills: ["Kotisiivous"],
    vehicle: false,
  },
  {
    id: "site-10",
    name: "Inton toimisto",
    address: "Meripolku 12, Helsinki",
    skills: ["Toimistosiivous"],
    vehicle: true,
  },
  {
    id: "site-11",
    name: "Prisma Kauppalan toimisto",
    address: "Kauppakuja 2, Helsinki",
    skills: ["Toimistosiivous", "Ikkunanpesu"],
    vehicle: false,
  },
];
