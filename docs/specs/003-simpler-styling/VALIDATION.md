# 003 — Validation

Date: 2026-12-02. Implementation is ready for acceptance. Changes are limited to
the approved styling refactor, its tests, and this change's documentation. No
commit, push, deployment, dependency change, or schema change was performed.
Migrations were applied only to disposable test databases.

## Implemented

- Application chrome, weekly workspace/table, employee-day cells, day/absence
  forms, replacement/simulation views, demo panels, shared controls, and the error
  view now express their styles through Tailwind utilities near the markup.
- The global stylesheet decreased from 1,766 to 119 lines. It contains the Tailwind
  import, shared design tokens, exact responsive thresholds, one animation, and
  shared native-element/accessibility defaults. No component selectors or `@apply`
  replacement stylesheet remain.
- Inclusive upper responsive bounds are explicit custom variants backed by theme
  values. Dimensions, typography, colors, and state precedence preserve the
  existing design rather than adopting different Tailwind defaults.
- Button retains its typed variants and native props. Class merging accounts for
  theme font sizes that inherit line height, preserving explicit leading while
  allowing caller font-size, spacing, and line-height overrides.
- Data/ARIA variants express conditional styling using complete detectable class
  names. Existing scheduling conditions, event handlers, and workload-bar inline
  width are unchanged.
- Three preview test locators now use `data-testid="absence-preview"` instead of
  the removed styling class. Existing behavioral assertions were preserved.
- A focused browser regression renders the real Button with production CSS and
  checks all four variants, disabled/focus states, and utility overrides. Its
  probe route exists only inside the test, not in the application.

## Executed successfully

Runtime: Node.js 24.18.1 with npm 11.16.0.

- `npm run check`: Prettier, ESLint, TypeScript, all 56 Vitest tests, and the
  production build.
- `npm run test:e2e`: all 13 Chromium tests, including the new Button regression.
- Before/after comparison of 38 screenshots and computed-style datasets using
  separately migrated temporary databases. Week and absence states cover widths
  390, 500, 501, 600, 601, 850, 851, 1190, 1191, 1499, 1500, and 1512 px. Additional
  captures cover desktop/mobile day sheets, partial-absence inputs, focused preview
  confirmation, selected replacements, exclusions/simulation, help, reset,
  no-candidate feedback, and disabled preview controls.
- All 38 computed-style datasets match exactly. In the final capture, 36 PNGs
  match byte-for-byte. The other two contain 27 and 7 differing pixels respectively,
  with maximum color-channel differences of 2 and 1 on a 0–255 scale. Repeated
  captures varied in these small differences; no corresponding measured layout
  or style differences were found. Desktop and mobile output was visually reviewed.
- A temporary faulty Button copy using the default class-merging conflict rules
  was rejected by the new regression: its primary line height became 21 px instead
  of 17.5 px. The real implementation passed; this mutation check changed no
  project files.
- A normalized TypeScript/JSX comparison, excluding styling attributes and
  equivalent text-node formatting, found no changes to application logic, markup
  structure, text, or event handlers outside Button's scoped styling helper.
- Comparison with a copy of the starting working tree confirms that domain,
  API, server, demo data, package manifests/lockfile, Next/PostCSS/Playwright
  configuration, and the browser isolation fixture/server are unchanged.
- Formatting checks for changed source/tests and this change's documents, plus
  `git diff --check`.

## Scope and limits

Remaining plain CSS is shared base behavior: body typography/colors, native button
transitions/disabled/hover treatment, keyboard focus outlines, SVG shrinking, and
the reduced-motion preference. The animation definition is also shared. Component
appearance and layout are implemented with utilities.

Existing mobile limitations were preserved. Other browsers, a full accessibility
audit, hosted Turso/Vercel, and remote CI were not verified in this change. Local
comparison artifacts are temporary and are not added to the repository.

After implementation acceptance, update the main architecture and README styling
explanation as required by the approved plan. The main business specification and
completed historical change records were not modified.

## Theme simplification after user review — 2026-12-02

The user explicitly prioritized readable, maintainable styling over exact visual
identity. SPEC and PLAN record this amendment. This section supersedes the earlier
pixel-preservation criterion; previous comparison results remain historical evidence.

- `globals.css` now defines 21 semantic colors, shared shadows and structural
  dimensions. Components reference purpose-based utilities such as `text-muted`,
  `bg-surface`, and `border-line`. Avatar accents use Tailwind's existing palette.
- Literal hexadecimal colors in application TSX decreased from 161 occurrences
  to zero. A source scan found only one arbitrary design value, `bg-size-[200%]`,
  which supplies the doubled background needed by the shimmer animation.
  Data/ARIA selectors are state variants, not exceptional design dimensions.
- Spacing, typography, line heights, weights, and radii now use Tailwind's normal
  scale. The custom font reset and class-merging conflict override were removed.
  Button uses the ordinary shared variant definition and `twMerge` again.
- Day-cell styling uses local conditions instead of a long chain of group/data
  selectors. Repeated weekly metric presentation shares one local component;
  scheduling calculations, messages, and event handlers retain their behavior.
- Button style assertions were updated to the authorized standard typography and
  palette. All four variants, disabled/focus states, spacing, font-size, and
  independent/combined line-height overrides remain explicitly checked.
- The global stylesheet is 99 lines. No dependency, lockfile, build configuration,
  domain, API, server, demo fixture, or browser-test isolation changes were made.

Executed successfully with Node.js 24.18.1:

- `npm run check`: formatting, ESLint, TypeScript, all 56 Vitest tests, and the
  production build.
- `npm run test:e2e`: all 13 Chromium tests.
- The same temporary capture workflow completed all 38 desktop/mobile states.
  Desktop week and mobile absence-form output were visually inspected against
  the original design. Expected differences include consolidated neutral/status
  shades, standard font metrics, spacing, radii, and slightly adjusted shared
  layout dimensions. Pixel identity is no longer claimed or required.
- Source scans confirmed no literal component colors or pixel-valued utilities;
  package/configuration and non-UI source comparisons confirmed the scope above.
- Prettier checks for the amended change documents and `git diff --check`.

Existing mobile limitations and the previously recorded hosted/other-browser
verification gaps remain unchanged. No commit, push, or deployment was performed.
