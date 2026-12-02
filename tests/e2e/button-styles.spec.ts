/** Render the actual shared Button against production CSS, including caller overrides. */
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Button } from "../../src/components/ui/button";
import { test, expect } from "./fixtures";

test("button variants, disabled/focus states, and utility overrides preserve their styles", async ({
  page,
  request,
}) => {
  const response = await request.get("/");
  expect(response.ok()).toBe(true);
  const stylesheets = (await response.text()).match(
    /<link\b[^>]*rel="stylesheet"[^>]*>/g,
  );
  expect(stylesheets?.length).toBeGreaterThan(0);

  const overrides = [
    {
      label: "Compact",
      className: "px-2 text-xs",
      properties: ["padding-left", "padding-right", "font-size", "line-height"],
    },
    {
      label: "Custom leading",
      className: "text-xs leading-relaxed",
      properties: ["font-size", "line-height"],
    },
    {
      label: "Combined leading",
      className: "text-xs/6",
      properties: ["font-size", "line-height"],
    },
  ];
  const buttons = renderToStaticMarkup(
    createElement(
      "div",
      null,
      createElement(Button, null, "Default"),
      createElement(Button, { variant: "outline" }, "Outline"),
      createElement(Button, { variant: "ghost" }, "Ghost"),
      createElement(Button, { variant: "destructive" }, "Destructive"),
      createElement(Button, { disabled: true }, "Disabled"),
      ...overrides.flatMap(({ label, className }, index) => [
        createElement(Button, { className, key: label }, label),
        // Plain elements show what each caller utility means without Button's defaults.
        createElement("span", {
          id: `override-${index}`,
          className,
          key: `reference-${index}`,
          "aria-hidden": true,
        }),
      ]),
    ),
  );
  // This route exists only inside this browser test; the application gains no probe page.
  await page.route("**/button-styles", (route) =>
    route.fulfill({
      contentType: "text/html",
      body: `<!doctype html><html><head>${stylesheets!.join("")}</head><body>${buttons}</body></html>`,
    }),
  );
  await page.goto("/button-styles");

  // Assert semantic palette usage, allowing intentional theme changes.
  const colors = await page.evaluate(() => {
    const probe = document.createElement("span");
    document.body.append(probe);
    const colors = Object.fromEntries(
      [
        "primary",
        "surface",
        "line-strong",
        "heading",
        "muted",
        "danger",
        "focus",
      ].map((name) => {
        if (
          !getComputedStyle(document.documentElement)
            .getPropertyValue(`--color-${name}`)
            .trim()
        )
          throw new Error(`Missing theme color: ${name}`);
        probe.style.color = `var(--color-${name})`;
        return [name, getComputedStyle(probe).color];
      }),
    );
    probe.remove();
    return colors;
  });
  const primary = page.getByRole("button", { name: "Default", exact: true });
  await expect(primary).toHaveCSS("background-color", colors.primary);
  await expect(primary).toHaveCSS("color", colors.surface);

  const outline = page.getByRole("button", { name: "Outline", exact: true });
  await expect(outline).toHaveCSS("background-color", colors.surface);
  await expect(outline).toHaveCSS("border-top-color", colors["line-strong"]);
  await expect(outline).toHaveCSS("border-top-style", "solid");
  expect(
    await outline.evaluate((element) =>
      parseFloat(getComputedStyle(element).borderTopWidth),
    ),
  ).toBeGreaterThan(0);
  await expect(outline).toHaveCSS("color", colors.heading);

  const ghost = page.getByRole("button", { name: "Ghost", exact: true });
  await expect(ghost).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  await expect(ghost).toHaveCSS("color", colors.muted);
  await expect(page.getByRole("button", { name: "Destructive" })).toHaveCSS(
    "background-color",
    colors.danger,
  );
  await expect(page.getByRole("button", { name: "Destructive" })).toHaveCSS(
    "color",
    colors.surface,
  );

  const disabled = page.getByRole("button", { name: "Disabled", exact: true });
  await expect(disabled).toBeDisabled();
  expect(
    await disabled.evaluate((element) =>
      Number(getComputedStyle(element).opacity),
    ),
  ).toBeLessThan(1);
  await page.keyboard.press("Tab");
  await expect(primary).toBeFocused();
  await expect(primary).toHaveCSS("outline-style", "solid");
  expect(
    await primary.evaluate((element) =>
      parseFloat(getComputedStyle(element).outlineWidth),
    ),
  ).toBeGreaterThan(0);
  await expect(primary).toHaveCSS("outline-color", colors.focus);

  for (const [index, { label, properties }] of overrides.entries()) {
    const expected = await page
      .locator(`#override-${index}`)
      .evaluate((element, properties) => {
        const style = getComputedStyle(element);
        return Object.fromEntries(
          properties.map((property) => [
            property,
            style.getPropertyValue(property),
          ]),
        );
      }, properties);
    for (const property of properties)
      await expect(
        page.getByRole("button", { name: label, exact: true }),
      ).toHaveCSS(property, expected[property]);
  }
});
