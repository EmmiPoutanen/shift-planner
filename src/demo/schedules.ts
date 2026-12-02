// Fixed itineraries for the two demo weeks. Times are local 24-hour times.
// The gaps include room for travel between sites; the domain engine validates them.
// These are authored demo choices.
// Existing IDs are preserved for saved demo state and tests; their numeric parts
// do not control assignments. Edit the site/time fields to read or change a job.
export type DemoSchedule = {
  date: string;
  employeeId: string;
  jobs: { id: string; siteId: string; start: string; end: string }[];
};

export const demoSchedules: DemoSchedule[] = [
  // 2026-11-30
  // Aino Korhonen
  {
    date: "2026-11-30",
    employeeId: "employee-0",
    jobs: [
      { id: "job-0-0-0", siteId: "site-0", start: "07:00", end: "08:25" },
      { id: "job-0-0-1", siteId: "site-1", start: "08:50", end: "10:15" },
    ],
  },
  // Mikko Laine
  {
    date: "2026-11-30",
    employeeId: "employee-1",
    jobs: [
      { id: "job-0-1-0", siteId: "site-1", start: "07:30", end: "09:25" },
      { id: "job-0-1-1", siteId: "site-2", start: "09:50", end: "11:45" },
    ],
  },
  // Elias Virtanen
  {
    date: "2026-11-30",
    employeeId: "employee-3",
    jobs: [
      { id: "job-0-3-0", siteId: "site-3", start: "08:30", end: "11:25" },
      { id: "job-0-3-1", siteId: "site-4", start: "11:50", end: "14:45" },
    ],
  },
  // Emma Salonen
  {
    date: "2026-11-30",
    employeeId: "employee-4",
    jobs: [
      { id: "job-0-4-0", siteId: "site-4", start: "09:00", end: "11:14" },
      { id: "job-0-4-1", siteId: "site-5", start: "11:39", end: "13:52" },
      { id: "job-0-4-2", siteId: "site-6", start: "14:17", end: "16:30" },
    ],
  },
  // Venla Lehtinen
  {
    date: "2026-11-30",
    employeeId: "employee-6",
    jobs: [
      { id: "job-0-6-0", siteId: "site-6", start: "07:30", end: "08:55" },
      { id: "job-0-6-1", siteId: "site-7", start: "09:20", end: "10:45" },
    ],
  },
  // Oskari Heikkinen
  {
    date: "2026-11-30",
    employeeId: "employee-7",
    jobs: [
      { id: "job-0-7-0", siteId: "site-7", start: "08:00", end: "09:55" },
      { id: "job-0-7-1", siteId: "site-8", start: "10:20", end: "12:15" },
    ],
  },
  // Eeva Saarinen
  {
    date: "2026-11-30",
    employeeId: "employee-9",
    jobs: [
      { id: "job-0-9-0", siteId: "site-9", start: "09:00", end: "11:55" },
      { id: "job-0-9-1", siteId: "site-10", start: "12:20", end: "15:15" },
    ],
  },
  // 2026-12-01
  // Aino Korhonen
  {
    date: "2026-12-01",
    employeeId: "employee-0",
    jobs: [
      { id: "job-1-0-0", siteId: "site-1", start: "07:30", end: "09:55" },
      { id: "job-1-0-1", siteId: "site-2", start: "10:20", end: "12:45" },
    ],
  },
  // Sofia Nieminen
  {
    date: "2026-12-01",
    employeeId: "employee-2",
    jobs: [
      { id: "job-1-2-0", siteId: "site-4", start: "08:30", end: "10:42" },
      { id: "job-1-2-1", siteId: "site-6", start: "11:12", end: "13:24" },
      { id: "job-1-2-2", siteId: "site-7", start: "13:49", end: "16:00" },
    ],
  },
  // Emma Salonen
  {
    date: "2026-12-01",
    employeeId: "employee-4",
    jobs: [
      { id: "job-1-4-0", siteId: "site-5", start: "07:00", end: "08:25" },
      { id: "job-1-4-1", siteId: "site-6", start: "08:50", end: "10:15" },
    ],
  },
  // Lauri Mäkinen
  {
    date: "2026-12-01",
    employeeId: "employee-5",
    jobs: [
      { id: "job-1-5-0", siteId: "site-6", start: "07:30", end: "09:25" },
      { id: "job-1-5-1", siteId: "site-7", start: "09:50", end: "11:45" },
    ],
  },
  // Oskari Heikkinen
  {
    date: "2026-12-01",
    employeeId: "employee-7",
    jobs: [
      { id: "job-1-7-0", siteId: "site-8", start: "08:30", end: "11:25" },
      { id: "job-1-7-1", siteId: "site-9", start: "11:50", end: "14:45" },
    ],
  },
  // Iida Koskinen
  {
    date: "2026-12-01",
    employeeId: "employee-8",
    jobs: [
      { id: "job-1-8-0", siteId: "site-2", start: "09:00", end: "11:25" },
      { id: "job-1-8-1", siteId: "site-3", start: "11:50", end: "14:15" },
    ],
  },
  // 2026-12-02
  // Aino Korhonen
  // Main absence example: three jobs; 09:00–09:30 releases only the first.
  {
    date: "2026-12-02",
    employeeId: "employee-0",
    jobs: [
      { id: "job-2-0-0", siteId: "site-0", start: "08:00", end: "10:00" },
      { id: "job-2-0-1", siteId: "site-1", start: "10:30", end: "12:00" },
      { id: "job-2-0-2", siteId: "site-2", start: "13:00", end: "15:00" },
    ],
  },
  // Mikko Laine
  {
    date: "2026-12-02",
    employeeId: "employee-1",
    jobs: [
      { id: "job-2-1-0", siteId: "site-2", start: "09:00", end: "11:00" },
      { id: "job-2-1-1", siteId: "site-3", start: "12:00", end: "14:00" },
    ],
  },
  // Sofia Nieminen
  {
    date: "2026-12-02",
    employeeId: "employee-2",
    jobs: [
      { id: "job-2-2-0", siteId: "site-4", start: "07:00", end: "09:00" },
      { id: "job-2-2-1", siteId: "site-1", start: "12:00", end: "14:00" },
    ],
  },
  // Elias Virtanen
  {
    date: "2026-12-02",
    employeeId: "employee-3",
    jobs: [
      { id: "job-2-3-0", siteId: "site-6", start: "07:00", end: "09:00" },
      { id: "job-2-3-1", siteId: "site-7", start: "13:00", end: "15:00" },
    ],
  },
  // Emma Salonen
  {
    date: "2026-12-02",
    employeeId: "employee-4",
    jobs: [
      { id: "job-2-4-0", siteId: "site-8", start: "06:00", end: "08:00" },
      { id: "job-2-4-1", siteId: "site-9", start: "12:00", end: "14:00" },
    ],
  },
  // Lauri Mäkinen
  {
    date: "2026-12-02",
    employeeId: "employee-5",
    jobs: [
      { id: "job-2-5-0", siteId: "site-10", start: "12:00", end: "14:00" },
      { id: "job-2-5-1", siteId: "site-0", start: "15:00", end: "17:00" },
    ],
  },
  // Venla Lehtinen
  {
    date: "2026-12-02",
    employeeId: "employee-6",
    jobs: [
      { id: "job-2-6-0", siteId: "site-1", start: "07:00", end: "09:00" },
      { id: "job-2-6-1", siteId: "site-2", start: "13:00", end: "15:00" },
    ],
  },
  // Iida Koskinen
  {
    date: "2026-12-02",
    employeeId: "employee-8",
    jobs: [
      { id: "job-2-8-0", siteId: "site-1", start: "09:30", end: "11:30" },
      { id: "job-2-8-1", siteId: "site-6", start: "13:00", end: "14:30" },
    ],
  },
  // Eeva Saarinen
  // No-replacement example: this office requires Eeva's window-cleaning skill.
  {
    date: "2026-12-02",
    employeeId: "employee-9",
    jobs: [
      { id: "job-2-9-0", siteId: "site-11", start: "08:00", end: "11:00" },
    ],
  },
  // 2026-12-03
  // Aino Korhonen
  {
    date: "2026-12-03",
    employeeId: "employee-0",
    jobs: [
      { id: "job-3-0-0", siteId: "site-3", start: "08:30", end: "09:55" },
      { id: "job-3-0-1", siteId: "site-4", start: "10:20", end: "11:45" },
    ],
  },
  // Sofia Nieminen
  {
    date: "2026-12-03",
    employeeId: "employee-2",
    jobs: [
      { id: "job-3-2-0", siteId: "site-7", start: "07:00", end: "09:25" },
      { id: "job-3-2-1", siteId: "site-8", start: "09:50", end: "12:15" },
    ],
  },
  // Elias Virtanen
  {
    date: "2026-12-03",
    employeeId: "employee-3",
    jobs: [
      { id: "job-3-3-0", siteId: "site-6", start: "07:30", end: "10:25" },
      { id: "job-3-3-1", siteId: "site-7", start: "10:50", end: "13:45" },
    ],
  },
  // Lauri Mäkinen
  // Long travel example: 420 cleaning minutes + 60 travel minutes = 480 minutes.
  {
    date: "2026-12-03",
    employeeId: "employee-5",
    jobs: [
      { id: "job-3-5-0", siteId: "site-0", start: "08:30", end: "10:50" },
      { id: "job-3-5-1", siteId: "site-5", start: "11:35", end: "13:55" },
      { id: "job-3-5-2", siteId: "site-10", start: "14:40", end: "17:00" },
    ],
  },
  // Venla Lehtinen
  {
    date: "2026-12-03",
    employeeId: "employee-6",
    jobs: [
      { id: "job-3-6-0", siteId: "site-9", start: "09:00", end: "10:25" },
      { id: "job-3-6-1", siteId: "site-10", start: "10:50", end: "12:15" },
    ],
  },
  // Oskari Heikkinen
  {
    date: "2026-12-03",
    employeeId: "employee-7",
    jobs: [
      { id: "job-3-7-0", siteId: "site-10", start: "07:00", end: "08:45" },
      { id: "job-3-7-1", siteId: "site-0", start: "09:30", end: "11:15" },
    ],
  },
  // Eeva Saarinen
  {
    date: "2026-12-03",
    employeeId: "employee-9",
    jobs: [
      { id: "job-3-9-0", siteId: "site-1", start: "08:00", end: "10:55" },
      { id: "job-3-9-1", siteId: "site-2", start: "11:20", end: "14:15" },
    ],
  },
  // 2026-12-04
  // Mikko Laine
  {
    date: "2026-12-04",
    employeeId: "employee-1",
    jobs: [
      { id: "job-4-1-0", siteId: "site-5", start: "07:00", end: "09:55" },
      { id: "job-4-1-1", siteId: "site-6", start: "10:20", end: "13:15" },
    ],
  },
  // Sofia Nieminen
  {
    date: "2026-12-04",
    employeeId: "employee-2",
    jobs: [
      { id: "job-4-2-0", siteId: "site-8", start: "07:30", end: "09:37" },
      { id: "job-4-2-1", siteId: "site-9", start: "10:02", end: "12:09" },
      { id: "job-4-2-2", siteId: "site-1", start: "12:54", end: "15:00" },
    ],
  },
  // Emma Salonen
  {
    date: "2026-12-04",
    employeeId: "employee-4",
    jobs: [
      { id: "job-4-4-0", siteId: "site-8", start: "08:30", end: "09:55" },
      { id: "job-4-4-1", siteId: "site-9", start: "10:20", end: "11:45" },
    ],
  },
  // Venla Lehtinen
  {
    date: "2026-12-04",
    employeeId: "employee-6",
    jobs: [
      { id: "job-4-6-0", siteId: "site-10", start: "07:00", end: "09:15" },
      { id: "job-4-6-1", siteId: "site-0", start: "10:00", end: "12:15" },
    ],
  },
  // Iida Koskinen
  {
    date: "2026-12-04",
    employeeId: "employee-8",
    jobs: [
      { id: "job-4-8-0", siteId: "site-6", start: "09:00", end: "10:25" },
      { id: "job-4-8-1", siteId: "site-7", start: "10:50", end: "12:15" },
    ],
  },
  // Eeva Saarinen
  {
    date: "2026-12-04",
    employeeId: "employee-9",
    jobs: [
      { id: "job-4-9-0", siteId: "site-2", start: "08:30", end: "11:04" },
      { id: "job-4-9-1", siteId: "site-3", start: "11:29", end: "14:02" },
      { id: "job-4-9-2", siteId: "site-4", start: "14:27", end: "17:00" },
    ],
  },
  // 2026-12-07
  // Mikko Laine
  {
    date: "2026-12-07",
    employeeId: "employee-1",
    jobs: [
      { id: "job-7-1-0", siteId: "site-8", start: "08:30", end: "10:44" },
      { id: "job-7-1-1", siteId: "site-9", start: "11:09", end: "13:22" },
      { id: "job-7-1-2", siteId: "site-10", start: "13:47", end: "16:00" },
    ],
  },
  // Sofia Nieminen
  {
    date: "2026-12-07",
    employeeId: "employee-2",
    jobs: [
      { id: "job-7-2-0", siteId: "site-2", start: "09:00", end: "11:34" },
      { id: "job-7-2-1", siteId: "site-3", start: "11:59", end: "14:32" },
      { id: "job-7-2-2", siteId: "site-4", start: "14:57", end: "17:30" },
    ],
  },
  // Emma Salonen
  {
    date: "2026-12-07",
    employeeId: "employee-4",
    jobs: [
      { id: "job-7-4-0", siteId: "site-0", start: "07:30", end: "09:25" },
      { id: "job-7-4-1", siteId: "site-1", start: "09:50", end: "11:45" },
    ],
  },
  // Venla Lehtinen
  {
    date: "2026-12-07",
    employeeId: "employee-6",
    jobs: [
      { id: "job-7-6-0", siteId: "site-2", start: "08:30", end: "11:25" },
      { id: "job-7-6-1", siteId: "site-3", start: "11:50", end: "14:45" },
    ],
  },
  // Iida Koskinen
  {
    date: "2026-12-07",
    employeeId: "employee-8",
    jobs: [
      { id: "job-7-8-0", siteId: "site-9", start: "09:00", end: "11:45" },
      { id: "job-7-8-1", siteId: "site-1", start: "12:30", end: "15:15" },
    ],
  },
  // Eeva Saarinen
  {
    date: "2026-12-07",
    employeeId: "employee-9",
    jobs: [
      { id: "job-7-9-0", siteId: "site-5", start: "07:30", end: "08:55" },
      { id: "job-7-9-1", siteId: "site-6", start: "09:20", end: "10:45" },
    ],
  },
  // 2026-12-08
  // Aino Korhonen
  {
    date: "2026-12-08",
    employeeId: "employee-0",
    jobs: [
      { id: "job-8-0-0", siteId: "site-8", start: "08:30", end: "11:04" },
      { id: "job-8-0-1", siteId: "site-9", start: "11:29", end: "14:02" },
      { id: "job-8-0-2", siteId: "site-10", start: "14:27", end: "17:00" },
    ],
  },
  // Mikko Laine
  {
    date: "2026-12-08",
    employeeId: "employee-1",
    jobs: [
      { id: "job-8-1-0", siteId: "site-9", start: "09:00", end: "10:25" },
      { id: "job-8-1-1", siteId: "site-10", start: "10:50", end: "12:15" },
    ],
  },
  // Elias Virtanen
  {
    date: "2026-12-08",
    employeeId: "employee-3",
    jobs: [
      { id: "job-8-3-0", siteId: "site-0", start: "07:30", end: "09:55" },
      { id: "job-8-3-1", siteId: "site-1", start: "10:20", end: "12:45" },
    ],
  },
  // Emma Salonen
  {
    date: "2026-12-08",
    employeeId: "employee-4",
    jobs: [
      { id: "job-8-4-0", siteId: "site-1", start: "08:00", end: "10:55" },
      { id: "job-8-4-1", siteId: "site-2", start: "11:20", end: "14:15" },
    ],
  },
  // Venla Lehtinen
  {
    date: "2026-12-08",
    employeeId: "employee-6",
    jobs: [
      { id: "job-8-6-0", siteId: "site-3", start: "09:00", end: "11:34" },
      { id: "job-8-6-1", siteId: "site-4", start: "11:59", end: "14:32" },
      { id: "job-8-6-2", siteId: "site-5", start: "14:57", end: "17:30" },
    ],
  },
  // Oskari Heikkinen
  {
    date: "2026-12-08",
    employeeId: "employee-7",
    jobs: [
      { id: "job-8-7-0", siteId: "site-4", start: "07:00", end: "08:25" },
      { id: "job-8-7-1", siteId: "site-5", start: "08:50", end: "10:15" },
    ],
  },
  // Eeva Saarinen
  {
    date: "2026-12-08",
    employeeId: "employee-9",
    jobs: [
      { id: "job-8-9-0", siteId: "site-6", start: "08:00", end: "10:25" },
      { id: "job-8-9-1", siteId: "site-7", start: "10:50", end: "13:15" },
    ],
  },
  // 2026-12-09
  // Aino Korhonen
  {
    date: "2026-12-09",
    employeeId: "employee-0",
    jobs: [
      { id: "job-9-0-0", siteId: "site-9", start: "09:00", end: "10:55" },
      { id: "job-9-0-1", siteId: "site-10", start: "11:20", end: "13:15" },
    ],
  },
  // Sofia Nieminen
  {
    date: "2026-12-09",
    employeeId: "employee-2",
    jobs: [
      { id: "job-9-2-0", siteId: "site-4", start: "07:30", end: "10:23" },
      { id: "job-9-2-1", siteId: "site-6", start: "10:53", end: "13:45" },
    ],
  },
  // Emma Salonen
  {
    date: "2026-12-09",
    employeeId: "employee-4",
    jobs: [
      { id: "job-9-4-0", siteId: "site-2", start: "08:30", end: "11:04" },
      { id: "job-9-4-1", siteId: "site-3", start: "11:29", end: "14:02" },
      { id: "job-9-4-2", siteId: "site-4", start: "14:27", end: "17:00" },
    ],
  },
  // Lauri Mäkinen
  {
    date: "2026-12-09",
    employeeId: "employee-5",
    jobs: [
      { id: "job-9-5-0", siteId: "site-3", start: "09:00", end: "10:25" },
      { id: "job-9-5-1", siteId: "site-4", start: "10:50", end: "12:15" },
    ],
  },
  // Oskari Heikkinen
  {
    date: "2026-12-09",
    employeeId: "employee-7",
    jobs: [
      { id: "job-9-7-0", siteId: "site-5", start: "07:30", end: "09:55" },
      { id: "job-9-7-1", siteId: "site-6", start: "10:20", end: "12:45" },
    ],
  },
  // Iida Koskinen
  {
    date: "2026-12-09",
    employeeId: "employee-8",
    jobs: [
      { id: "job-9-8-0", siteId: "site-2", start: "09:00", end: "11:55" },
      { id: "job-9-8-1", siteId: "site-3", start: "12:20", end: "15:15" },
    ],
  },
  // 2026-12-10
  // Aino Korhonen
  {
    date: "2026-12-10",
    employeeId: "employee-0",
    jobs: [
      { id: "job-10-0-0", siteId: "site-10", start: "07:00", end: "09:45" },
      { id: "job-10-0-1", siteId: "site-0", start: "10:30", end: "13:15" },
    ],
  },
  // Mikko Laine
  {
    date: "2026-12-10",
    employeeId: "employee-1",
    jobs: [
      { id: "job-10-1-0", siteId: "site-0", start: "07:30", end: "09:44" },
      { id: "job-10-1-1", siteId: "site-1", start: "10:09", end: "12:22" },
      { id: "job-10-1-2", siteId: "site-2", start: "12:47", end: "15:00" },
    ],
  },
  // Sofia Nieminen
  {
    date: "2026-12-10",
    employeeId: "employee-2",
    jobs: [
      { id: "job-10-2-0", siteId: "site-6", start: "08:00", end: "10:34" },
      { id: "job-10-2-1", siteId: "site-7", start: "10:59", end: "13:32" },
      { id: "job-10-2-2", siteId: "site-8", start: "13:57", end: "16:30" },
    ],
  },
  // Elias Virtanen
  {
    date: "2026-12-10",
    employeeId: "employee-3",
    jobs: [
      { id: "job-10-3-0", siteId: "site-2", start: "08:30", end: "09:55" },
      { id: "job-10-3-1", siteId: "site-3", start: "10:20", end: "11:45" },
    ],
  },
  // Emma Salonen
  {
    date: "2026-12-10",
    employeeId: "employee-4",
    jobs: [
      { id: "job-10-4-0", siteId: "site-3", start: "09:00", end: "10:55" },
      { id: "job-10-4-1", siteId: "site-4", start: "11:20", end: "13:15" },
    ],
  },
  // Lauri Mäkinen
  {
    date: "2026-12-10",
    employeeId: "employee-5",
    jobs: [
      { id: "job-10-5-0", siteId: "site-4", start: "07:00", end: "09:25" },
      { id: "job-10-5-1", siteId: "site-5", start: "09:50", end: "12:15" },
    ],
  },
  // Venla Lehtinen
  {
    date: "2026-12-10",
    employeeId: "employee-6",
    jobs: [
      { id: "job-10-6-0", siteId: "site-5", start: "07:30", end: "10:25" },
      { id: "job-10-6-1", siteId: "site-6", start: "10:50", end: "13:45" },
    ],
  },
  // Iida Koskinen
  {
    date: "2026-12-10",
    employeeId: "employee-8",
    jobs: [
      { id: "job-10-8-0", siteId: "site-3", start: "09:00", end: "10:55" },
      { id: "job-10-8-1", siteId: "site-4", start: "11:20", end: "13:15" },
    ],
  },
  // Eeva Saarinen
  {
    date: "2026-12-10",
    employeeId: "employee-9",
    jobs: [
      { id: "job-10-9-0", siteId: "site-8", start: "09:00", end: "10:25" },
      { id: "job-10-9-1", siteId: "site-9", start: "10:50", end: "12:15" },
    ],
  },
  // 2026-12-11
  // Aino Korhonen
  {
    date: "2026-12-11",
    employeeId: "employee-0",
    jobs: [
      { id: "job-11-0-0", siteId: "site-0", start: "07:30", end: "10:04" },
      { id: "job-11-0-1", siteId: "site-1", start: "10:29", end: "13:02" },
      { id: "job-11-0-2", siteId: "site-2", start: "13:27", end: "16:00" },
    ],
  },
  // Sofia Nieminen
  {
    date: "2026-12-11",
    employeeId: "employee-2",
    jobs: [
      { id: "job-11-2-0", siteId: "site-7", start: "08:30", end: "10:25" },
      { id: "job-11-2-1", siteId: "site-8", start: "10:50", end: "12:45" },
    ],
  },
  // Elias Virtanen
  {
    date: "2026-12-11",
    employeeId: "employee-3",
    jobs: [
      { id: "job-11-3-0", siteId: "site-3", start: "09:00", end: "11:25" },
      { id: "job-11-3-1", siteId: "site-4", start: "11:50", end: "14:15" },
    ],
  },
  // Lauri Mäkinen
  {
    date: "2026-12-11",
    employeeId: "employee-5",
    jobs: [
      { id: "job-11-5-0", siteId: "site-5", start: "07:30", end: "09:44" },
      { id: "job-11-5-1", siteId: "site-6", start: "10:09", end: "12:22" },
      { id: "job-11-5-2", siteId: "site-7", start: "12:47", end: "15:00" },
    ],
  },
  // Venla Lehtinen
  {
    date: "2026-12-11",
    employeeId: "employee-6",
    jobs: [
      { id: "job-11-6-0", siteId: "site-6", start: "08:00", end: "10:34" },
      { id: "job-11-6-1", siteId: "site-7", start: "10:59", end: "13:32" },
      { id: "job-11-6-2", siteId: "site-8", start: "13:57", end: "16:30" },
    ],
  },
  // Oskari Heikkinen
  {
    date: "2026-12-11",
    employeeId: "employee-7",
    jobs: [
      { id: "job-11-7-0", siteId: "site-7", start: "08:30", end: "09:55" },
      { id: "job-11-7-1", siteId: "site-8", start: "10:20", end: "11:45" },
    ],
  },
  // Eeva Saarinen
  {
    date: "2026-12-11",
    employeeId: "employee-9",
    jobs: [
      { id: "job-11-9-0", siteId: "site-9", start: "07:00", end: "09:25" },
      { id: "job-11-9-1", siteId: "site-10", start: "09:50", end: "12:15" },
    ],
  },
];
