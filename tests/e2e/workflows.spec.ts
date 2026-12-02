/** Browser acceptance coverage for weekly navigation, absences, resolutions, and reset. */
import type { Page } from "@playwright/test";
import { test, expect } from "./fixtures";
/** Open a fresh browser session and wait until the weekly table is ready. */
async function open(page: Page) {
  await page.goto("/");
  await expect(page.getByRole("table")).toBeVisible();
}
/** Open an employee-day sheet through its accessible schedule-cell name. */
async function day(page: Page, name = "Aino Korhonen", date = "2.12.") {
  await page
    .getByRole("button", {
      name: new RegExp(`${name}, ${date.replaceAll(".", "\\.")},`),
    })
    .click();
  await expect(page.getByRole("dialog")).toBeVisible();
}
/** Confirm Aino's full-day or 09:00–09:30 absence through the preview workflow. */
async function absent(page: Page, partial = false) {
  await day(page);
  await page.getByRole("button", { name: "Kirjaa poissaolo" }).click();
  if (partial) {
    await page.getByRole("button", { name: "Osa päivästä" }).click();
    await page.getByLabel("Alkaa", { exact: true }).fill("09:00");
    await page.getByLabel("Päättyy", { exact: true }).fill("09:30");
  }
  await page.getByRole("button", { name: "Esikatsele vaikutukset" }).click();
  await expect(
    page.getByRole("button", { name: "Vahvista poissaolo" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Vahvista poissaolo" }).click();
  await expect(page.getByRole("dialog")).not.toBeVisible();
}
test("weekly workspace, next/empty week, day details, locks and keyboard focus", async ({
  page,
}) => {
  await open(page);
  const available = page.getByRole("button", {
    name: /Oskari Heikkinen, 2\.12\.,.*Vapaana/,
  });
  await expect(available.getByText("Vapaana", { exact: true })).toBeVisible();
  await expect(
    available.getByText("Voidaan kutsua töihin", { exact: true }),
  ).toBeVisible();
  await expect(
    available.getByText("Vapaapäivä", { exact: true }),
  ).not.toBeVisible();
  const unavailable = page.getByRole("button", {
    name: /Emma Salonen, 3\.12\.,.*Vapaapäivä/,
  });
  await expect(
    unavailable.getByText("Ei kutsuttavissa töihin", { exact: true }),
  ).toBeVisible();
  const weekend = page.getByRole("button", {
    name: /Oskari Heikkinen, 5\.12\.,.*Viikonloppu/,
  });
  await expect(
    weekend.getByText("Vapaapäivä", { exact: true }),
  ).not.toBeVisible();
  const legend = page.getByLabel("Taulukon väriselitteet");
  await expect(legend.getByText("Vapaana", { exact: true })).toBeVisible();
  await expect(
    legend.getByText("Vapaapäivä / ei käytettävissä", { exact: true }),
  ).toBeVisible();
  await expect(legend.getByText("Poissaolo", { exact: true })).toBeVisible();
  await page.screenshot({ path: "test-results/workspace.png", fullPage: true });
  await day(page);
  await expect(
    page.getByRole("heading", { name: "Päivän tehtävät" }),
  ).toBeVisible();
  await expect(
    page.getByText("Siirtymä 10 min", { exact: false }).first(),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).not.toBeVisible();
  await expect(
    page.getByRole("button", { name: /Aino Korhonen, 2\.12\.,/ }),
  ).toBeFocused();
  await day(page, "Aino Korhonen", "30.11.");
  await expect(
    page.getByText("Mennyt päivä on lukittu.", { exact: false }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Kirjaa poissaolo" }),
  ).not.toBeVisible();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Seuraava viikko" }).click();
  await expect(page.getByRole("heading", { name: /7\.12\./ })).toBeVisible();
  await page.getByRole("button", { name: "Seuraava viikko" }).click();
  await expect(
    page.getByRole("heading", { name: "Ei työvuoroja tälle viikolle" }),
  ).toBeVisible();
});

test("shell navigation restores the schedule and help returns keyboard focus", async ({
  page,
}) => {
  await open(page);
  await page.getByRole("button", { name: "Seuraava viikko" }).click();
  await page.getByRole("button", { name: "Seuraava viikko" }).click();
  await expect(
    page.getByRole("heading", { name: "Ei työvuoroja tälle viikolle" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Työvuorot", exact: true }).click();
  await expect(page.getByRole("table")).toBeVisible();
  await expect(
    page.getByRole("button", { name: /Oskari Heikkinen, 2\.12\.,.*Vapaana/ }),
  ).toBeVisible();
  const help = page.getByRole("button", { name: "Näin kokeilet demoa" });
  await help.click();
  await expect(
    page.getByRole("heading", { name: "Tutustu demoon", exact: true }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).not.toBeVisible();
  await expect(help).toBeFocused();
});
test("full absence, explained replacement, reload and reset", async ({
  page,
}) => {
  await open(page);
  await absent(page);
  await expect(page.getByText("3 vailla sijaista")).toBeVisible();
  await page.getByRole("button", { name: /Aurinkolahti.*Ratkaise/ }).click();
  await expect(
    page.getByRole("heading", { name: "Sopivat sijaiset" }),
  ).toBeVisible();
  await page.screenshot({
    path: "test-results/recommendations.png",
    fullPage: false,
  });
  await page
    .getByRole("button", { name: /Oskari Heikkinen.*Helpoin sijoittaa/ })
    .click();
  await expect(page.getByText(/ottaa koko tehtävän/)).toBeVisible();
  await page.getByRole("button", { name: "Vahvista sijainen" }).click();
  await expect(
    page.getByText("Tehtävä siirrettiin: Oskari Heikkinen."),
  ).toBeVisible();
  await page.reload();
  await expect(page.getByRole("table")).toBeVisible();
  await expect(
    page.getByRole("button", { name: /Aurinkolahti.*Ratkaise/ }),
  ).not.toBeVisible();
  await page.getByRole("button", { name: "Palauta alkutilaan" }).click();
  await page.getByRole("button", { name: "Palauta demo", exact: true }).click();
  await expect(page.getByText("Kaikki kunnossa tällä viikolla")).toBeVisible();
});
test("partial absence retains other jobs; removing absence does not restore work", async ({
  page,
}) => {
  await open(page);
  await absent(page, true);
  await expect(page.getByText("1 vailla sijaista")).toBeVisible();
  await day(page);
  await expect(
    page.getByText("2 kohdetta", { exact: true }).last(),
  ).toBeVisible();
  await page.getByRole("button", { name: "Poista", exact: true }).click();
  await expect(
    page.getByText(/Tehtäviä ei siirretä automaattisesti takaisin/),
  ).toBeVisible();
  await page.getByRole("button", { name: "Vahvista poistaminen" }).click();
  await expect(page.getByText("1 vailla sijaista")).toBeVisible();
});
test("no candidate, simulated rescheduling and cancellation", async ({
  page,
}) => {
  await open(page);
  await day(page, "Eeva Saarinen");
  await page.getByRole("button", { name: "Kirjaa poissaolo" }).click();
  await page.getByRole("button", { name: "Esikatsele vaikutukset" }).click();
  await page.getByRole("button", { name: "Vahvista poissaolo" }).click();
  await page
    .getByRole("button", { name: /Prisma Kauppalan toimisto.*Ratkaise/ })
    .click();
  await expect(
    page.getByRole("heading", { name: "Sopivaa sijaista ei löytynyt" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Siirtopyyntö", exact: true }).click();
  await expect(page.getByText(/Asiakkaalle ei lähetetä viestiä/)).toBeVisible();
  await page.getByRole("button", { name: "Simuloi lähetys" }).click();
  await page
    .getByRole("button", { name: /Prisma Kauppalan toimisto.*Ratkaise/ })
    .click();
  await expect(
    page.getByText("Siirtopyyntö simuloitu", { exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Peruutusviesti" }).click();
  await page.getByRole("button", { name: "Simuloi lähetys" }).click();
  await expect(page.getByText("Kaikki kunnossa tällä viikolla")).toBeVisible();
});
test("independent visitors, stale rejection and server validation", async ({
  page,
  browser,
}) => {
  await open(page);
  const other = await browser.newContext();
  try {
    const second = await other.newPage();
    await open(second);
    const before = await page.request.get("/api/demo");
    const old = await before.json();
    await absent(page);
    await second.reload();
    await expect(
      second.getByText("Kaikki kunnossa tällä viikolla"),
    ).toBeVisible();
    await absent(second, true);
    await expect(second.getByText("1 vailla sijaista")).toBeVisible();
    await page.reload();
    await expect(page.getByText("3 vailla sijaista")).toBeVisible();
    const stale = await page.request.post("/api/demo", {
      headers: { origin: "http://127.0.0.1:3100" },
      data: { type: "reset", revision: old.revision },
    });
    expect(stale.status()).toBe(409);
    const current = await (await page.request.get("/api/demo")).json();
    const invalid = await page.request.post("/api/demo", {
      headers: { origin: "http://127.0.0.1:3100" },
      data: {
        type: "absence",
        revision: current.revision,
        absence: {
          employeeId: "employee-0",
          date: "2026-11-30",
          start: 0,
          end: 1440,
          fullDay: true,
        },
      },
    });
    expect(invalid.status()).toBe(400);
    expect(await (await page.request.get("/api/demo")).json()).toEqual(current);
    const reset = await page.request.post("/api/demo", {
      headers: { origin: "http://127.0.0.1:3100" },
      data: { type: "reset", revision: current.revision },
    });
    expect(reset.status()).toBe(200);
    await page.reload();
    await expect(
      page.getByText("Kaikki kunnossa tällä viikolla"),
    ).toBeVisible();
    await second.reload();
    await expect(second.getByText("1 vailla sijaista")).toBeVisible();
  } finally {
    await other.close();
  }
});
test("narrow screens allow later-column access and saving a partial absence", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page);
  const sunday = page.getByRole("button", {
    name: /Aino Korhonen, 6\.12\.,/,
  });
  await sunday.scrollIntoViewIfNeeded();
  await expect(sunday).toBeInViewport({ ratio: 1 });
  await sunday.click();
  await expect(
    page.getByRole("dialog").getByText("Ei jaettuja työtehtäviä."),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await absent(page, true);
  await expect(page.getByText("1 vailla sijaista")).toBeVisible();
  await page.reload();
  await expect(page.getByText("1 vailla sijaista")).toBeVisible();
  await day(page);
  await expect(
    page.getByRole("dialog").getByText("09:00–09:30", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("dialog").getByText("2 kohdetta", { exact: true }),
  ).toBeVisible();
  await page.screenshot({ path: "test-results/mobile.png", fullPage: true });
  await page.keyboard.press("Escape");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
});

test("failed bootstrap has an honest error state and can be retried", async ({
  page,
}) => {
  await page.route("**/api/demo", (route) =>
    route.fulfill({
      status: 503,
      contentType: "application/json",
      body: JSON.stringify({ error: "Palvelu on varattu." }),
    }),
  );
  await page.goto("/");
  await expect(
    page.getByRole("alert").filter({ hasText: "Palvelu on varattu." }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Työvuoroja ei voitu ladata" }),
  ).toBeVisible();
  await expect(
    page.getByText("Kaikki kunnossa tällä viikolla"),
  ).not.toBeVisible();
  await page.unroute("**/api/demo");
  await page
    .getByRole("button", { name: "Yritä uudelleen", exact: true })
    .click();
  await expect(page.getByRole("table")).toBeVisible();
  await expect(
    page.getByRole("alert").filter({ hasText: "Palvelu on varattu." }),
  ).not.toBeVisible();
});
