/** Lightweight help metadata linking the UI to the repeatable fixture scenarios. */
import { TODAY } from "../domain/model";

// Help text is separate so the workspace does not import all the seed data.
export const scenarios = [
  {
    employeeId: "employee-0",
    date: TODAY,
    title: "Ainon yllättävä poissaolo",
    description: "Koko päivä tai klo 9–11. Tutki, kenelle tehtävät sopivat.",
  },
  {
    employeeId: "employee-9",
    date: TODAY,
    title: "Kun sijaista ei löydy",
    description: "Eevan kohteessa tarvitaan osaamista, jota ei ole saatavilla.",
  },
];
