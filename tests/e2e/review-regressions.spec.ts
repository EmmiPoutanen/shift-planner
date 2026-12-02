/** Browser regressions for pending/stale previews and cross-tab session replacement. */
import type { Page } from "@playwright/test";
import { test, expect } from "./fixtures";
import { createFixture } from "../../src/demo/fixture";
import { mutate } from "../../src/domain/engine";

/** Open Aino's partial-absence form for the repeatable 09:00–09:30 scenario. */
async function absenceForm(page: Page) {
  await page.goto("/");
  await page.getByRole("button", { name: /Aino Korhonen, 2\.12\.,/ }).click();
  await page.getByRole("button", { name: "Kirjaa poissaolo" }).click();
  await page.getByRole("button", { name: "Osa päivästä" }).click();
  await page.getByLabel("Päättyy", { exact: true }).fill("09:30");
}

test("pending previews lock their input and edits require a new preview", async ({
  page,
}) => {
  let release!: () => void;
  const blocked = new Promise<void>((resolve) => {
    release = resolve;
  });
  let arrived!: () => void;
  const intercepted = new Promise<void>((resolve) => {
    arrived = resolve;
  });
  await page.route("**/api/demo", async (route) => {
    if (
      route.request().method() === "POST" &&
      route.request().postDataJSON().type === "preview"
    ) {
      const response = await route.fetch();
      arrived();
      await blocked;
      await route.fulfill({ response });
    } else await route.continue();
  });
  await absenceForm(page);
  await page.getByRole("button", { name: "Esikatsele vaikutukset" }).click();
  await intercepted;
  try {
    await expect(page.getByLabel("Alkaa", { exact: true })).toBeDisabled();
    await expect(page.getByLabel("Päättyy", { exact: true })).toBeDisabled();
    await expect(
      page.getByRole("button", { name: "Koko päivä", exact: true }),
    ).toBeDisabled();
    await expect(
      page.getByRole("button", { name: "Osa päivästä" }),
    ).toBeDisabled();
  } finally {
    release();
  }
  await expect(page.getByTestId("absence-preview")).toContainText(
    "Koti Aurinkolahti",
  );
  await page.getByLabel("Alkaa", { exact: true }).fill("13:00");
  await page.getByLabel("Päättyy", { exact: true }).fill("14:00");
  await expect(
    page.getByRole("button", { name: "Vahvista poissaolo" }),
  ).toHaveCount(0);
  await page.getByRole("button", { name: "Esikatsele vaikutukset" }).click();
  await expect(page.getByTestId("absence-preview")).toContainText(
    "Koti Merituuli",
  );
  await page.getByRole("button", { name: "Vahvista poissaolo" }).click();
  await expect(page.getByRole("dialog")).not.toBeVisible();
  const data = await (await page.request.get("/api/demo")).json();
  expect(data.snapshot.absences[0].start).toBe(780);
  expect(
    data.snapshot.jobs.find((job: { id: string }) => job.id === "job-2-0-0")
      .status,
  ).toBe("assigned");
  expect(
    data.snapshot.jobs.find((job: { id: string }) => job.id === "job-2-0-2")
      .status,
  ).toBe("unresolved");
});

test("stale previews refresh and preserve the entered absence for retry", async ({
  page,
}) => {
  await absenceForm(page);
  const current = await (await page.request.get("/api/demo")).json();
  const changed = await page.request.post("/api/demo", {
    headers: { origin: "http://127.0.0.1:3100" },
    data: { type: "reset", revision: current.revision },
  });
  expect(changed.status()).toBe(200);
  const refreshed = page.waitForResponse(
    (response) =>
      response.url().endsWith("/api/demo") &&
      response.request().method() === "GET",
  );
  await page.getByRole("button", { name: "Esikatsele vaikutukset" }).click();
  await refreshed;
  await expect(page.getByRole("alert")).toContainText(
    "Esikatsele vaikutukset uudelleen",
  );
  await expect(page.getByLabel("Alkaa", { exact: true })).toHaveValue("09:00");
  await expect(page.getByLabel("Päättyy", { exact: true })).toHaveValue(
    "09:30",
  );
  await page.getByRole("button", { name: "Esikatsele vaikutukset" }).click();
  await expect(page.getByRole("alert")).toHaveCount(0);
  await expect(page.getByTestId("absence-preview")).toContainText(
    "1 tehtävää tarvitsee sijaisen",
  );
  await page.getByRole("button", { name: "Vahvista poissaolo" }).click();
  await expect(page.getByRole("dialog")).not.toBeVisible();
  const data = await (await page.request.get("/api/demo")).json();
  expect(data.revision).toBe(current.revision + 2);
  expect(data.snapshot.absences).toHaveLength(1);
});

test("refresh accepts a replacement session with a lower revision and clears its old form", async ({
  page,
}) => {
  const original = mutate(createFixture(), {
    type: "absence",
    absence: {
      id: "old",
      employeeId: "employee-0",
      date: "2026-12-02",
      fullDay: true,
      start: 0,
      end: 1440,
    },
  });
  await page.route("**/api/demo", async (route) => {
    const isGet = route.request().method() === "GET";
    await route.fulfill({
      json: {
        snapshot: isGet ? createFixture() : original,
        revision: isGet ? 0 : 5,
        expiresAt: isGet ? 2000000000000 : 1900000000000,
        fresh: true,
      },
    });
  });
  await page.goto("/");
  await expect(page.getByText("3 vailla sijaista")).toBeVisible();
  await page.getByRole("button", { name: /Aino Korhonen, 2\.12\.,/ }).click();
  await page.getByRole("button", { name: "Kirjaa poissaolo" }).click();
  await page.evaluate(() => window.dispatchEvent(new Event("focus")));
  await expect(page.getByText("3 vailla sijaista")).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Kirjaa poissaolo" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Esikatsele vaikutukset" }),
  ).toHaveCount(0);
  await expect(page.getByText("3 kohdetta", { exact: true })).toBeVisible();
});

test("a late mutation response cannot replace a newer refreshed schedule", async ({
  page,
}) => {
  const session = {
    snapshot: createFixture(),
    revision: 0,
    expiresAt: 2000000000000,
  };
  const changed = mutate(session.snapshot, {
    type: "absence",
    absence: {
      id: "pending",
      employeeId: "employee-0",
      date: "2026-12-02",
      start: 540,
      end: 570,
      fullDay: false,
    },
  });
  let release!: () => void, arrived!: () => void;
  const blocked = new Promise<void>((resolve) => {
      release = resolve;
    }),
    intercepted = new Promise<void>((resolve) => {
      arrived = resolve;
    });
  await page.route("**/api/demo", async (route) => {
    if (route.request().method() === "GET") {
      await route.fulfill({ json: { ...session, revision: 2 } });
    } else {
      const { type } = route.request().postDataJSON();
      if (type === "absence") {
        arrived();
        await blocked;
        await route.fulfill({
          json: { ...session, snapshot: changed, revision: 1 },
        });
      } else if (type === "preview") {
        await route.fulfill({
          json: { impact: [{ id: "job-2-0-0", reason: "absence" }] },
        });
      } else await route.fulfill({ json: { ...session, fresh: true } });
    }
  });
  await absenceForm(page);
  await page.getByRole("button", { name: "Esikatsele vaikutukset" }).click();
  await page.getByRole("button", { name: "Vahvista poissaolo" }).click();
  await intercepted;
  try {
    await page.evaluate(() => window.dispatchEvent(new Event("focus")));
    // Wait until revision 2 has invalidated the old preview before releasing revision 1.
    await expect(
      page.getByRole("button", { name: "Vahvista poissaolo" }),
    ).toHaveCount(0);
  } finally {
    release();
  }
  await expect(page.getByRole("dialog")).not.toBeVisible();
  await expect(page.getByText("Kaikki kunnossa tällä viikolla")).toBeVisible();
  await expect(
    page.getByRole("button", { name: /Aurinkolahti.*Ratkaise/ }),
  ).toHaveCount(0);
});

for (const name of ["Aino Korhonen", "Mikko Laine"]) {
  test(`a pending save preserves a newly opened ${name} sheet and its focus`, async ({
    page,
  }) => {
    let release!: () => void, arrived!: () => void;
    const blocked = new Promise<void>((resolve) => {
      release = resolve;
    });
    const intercepted = new Promise<void>((resolve) => {
      arrived = resolve;
    });
    await page.route("**/api/demo", async (route) => {
      if (
        route.request().method() === "POST" &&
        route.request().postDataJSON().type === "absence"
      ) {
        const response = await route.fetch();
        arrived();
        await blocked;
        await route.fulfill({ response });
      } else await route.continue();
    });
    await absenceForm(page);
    await page.getByRole("button", { name: "Esikatsele vaikutukset" }).click();
    await page.getByRole("button", { name: "Vahvista poissaolo" }).click();
    await intercepted;
    try {
      await page.keyboard.press("Escape");
      await page
        .getByRole("button", { name: new RegExp(`${name}, 2\\.12\\.,`) })
        .click();
      await page.getByRole("button", { name: "Kirjaa poissaolo" }).click();
      await page.getByRole("button", { name: "Sulje", exact: true }).focus();
    } finally {
      release();
    }
    const sheet = page.getByRole("dialog", { name, exact: true });
    await expect(sheet).toBeVisible();
    await expect(
      sheet.getByRole("button", { name: "Esikatsele vaikutukset" }),
    ).toBeEnabled();
    await expect(
      sheet.getByRole("button", { name: "Sulje", exact: true }),
    ).toBeFocused();
  });
}

test("a valid session refresh clears expired-session recovery", async ({
  page,
}) => {
  const session = {
    snapshot: createFixture(),
    revision: 0,
    expiresAt: 2000000000000,
  };
  let stage: "expired" | "valid" | "unavailable" = "expired";
  await page.route("**/api/demo", async (route) => {
    if (route.request().method() === "POST") {
      await route.fulfill({ json: { ...session, fresh: true } });
    } else if (stage === "expired") {
      await route.fulfill({
        status: 401,
        json: { error: "Demoistunto on vanhentunut." },
      });
    } else if (stage === "valid") {
      await route.fulfill({
        json: { ...session, expiresAt: session.expiresAt + 10000 },
      });
    } else {
      await route.fulfill({
        status: 503,
        json: { error: "Palvelu on varattu." },
      });
    }
  });
  await page.goto("/");
  await expect(page.getByRole("table")).toBeVisible();
  await page.evaluate(() => window.dispatchEvent(new Event("focus")));
  await expect(
    page.getByRole("button", { name: "Avaa uusi demo" }),
  ).toBeVisible();
  stage = "valid";
  await page.evaluate(() => window.dispatchEvent(new Event("focus")));
  await expect(
    page.getByRole("alert").filter({ hasText: "Demoistunto on vanhentunut." }),
  ).toHaveCount(0);
  stage = "unavailable";
  await page.evaluate(() => window.dispatchEvent(new Event("focus")));
  await expect(
    page.getByRole("alert").filter({ hasText: "Palvelu on varattu." }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Yritä uudelleen" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Avaa uusi demo" }),
  ).toHaveCount(0);
});

test("small muted text has sufficient contrast on shared surfaces", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByRole("table")).toBeVisible();
  const samples = [
    page
      .locator("main > div")
      .filter({ hasText: "Kaikki tiedot ovat kuvitteellisia." }),
    page.getByText("Viikko 49", { exact: true }),
  ];
  // WCAG relative luminance for the browser's computed sRGB foreground/background.
  function luminance(color: string) {
    const [r, g, b] = color
      .match(/[\d.]+/g)!
      .slice(0, 3)
      .map(Number)
      .map((value) => {
        const channel = value / 255;
        return channel <= 0.04045
          ? channel / 12.92
          : ((channel + 0.055) / 1.055) ** 2.4;
      });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }
  for (const sample of samples) {
    const { foreground, background } = await sample.evaluate((element) => {
      const style = getComputedStyle(element);
      return { foreground: style.color, background: style.backgroundColor };
    });
    const [dark, light] = [luminance(foreground), luminance(background)].sort(
      (a, b) => a - b,
    );
    expect((light + 0.05) / (dark + 0.05)).toBeGreaterThanOrEqual(4.5);
  }
});
