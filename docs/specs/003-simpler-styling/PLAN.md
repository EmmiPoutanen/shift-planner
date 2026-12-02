# 003 — Implementation and testing plan

Status: Approved by the user on 2026-12-02; implementation authorized. Implements
[SPEC.md](./SPEC.md). Preserve unrelated work and make no out-of-scope changes.

User amendment on 2026-12-02: normalize colors and dimensions for readability;
maintain visual similarity rather than pixel identity. This supersedes the earlier
exact-value preservation instruction. Functional requirements remain unchanged.

## 1. Capture the current appearance

- Use Node.js 24 and a production build with an isolated temporary database.
- Capture representative computed styles and screenshots before edits at 390,
  850, 1190, 1191, 1499, and 1512 px. Cover the initial week, day sheet, partial
  absence form with time inputs, unresolved work, replacement sheet, and simulation.
- Include representative focus, disabled, selected, free, unavailable, absence,
  and locked states. Disable animations consistently for visual comparisons.
- Inspect existing selectors, their specificity/source order, computed values,
  and browser-test locators. Record which styles are inherited and which are
  component-specific. Include boundary checks on both sides of responsive thresholds.
- Use only temporary synthetic data and preserve the recent browser fixture's
  per-test database reset. Do not overwrite unrelated working-tree changes.

## 2. Establish the theme and shared controls

- Extend the existing Tailwind theme with the recurring semantic colors, font
  choices, and responsive thresholds used by the current design. Avoid a second
  set of parallel tokens. Consolidate the palette by semantic purpose and prefer
  Tailwind's regular spacing, typography, radius, and weight scales. Keep literal
  colors out of components and avoid unnecessary per-element design tokens.
- Keep the Tailwind import, Preflight, and PostCSS plugin. Retain only genuinely
  shared base styles and animation definitions outside the component utilities.
- Convert Button's base and four variant definitions to utility strings using
  the existing typed variant and class-merging helpers. Preserve native props,
  the default appearance, caller classes, and focus/disabled/hover states.
- Convert the shared Sheet's overlay, panel, header, and content styles while
  retaining Radix semantics, accessible names, focus behavior, and scrolling.

## 3. Migrate components in cohesive increments

- Migrate application chrome, workspace feedback, week overview/navigation/table,
  schedule cells, unresolved work, day/absence forms, replacement/simulation views,
  demo panels, and the error view. Retain their current responsibility boundaries.
- Move each component's styles and responsive/state rules together, checking
  parent/child interactions before deleting the corresponding global selectors.
- Use complete literal utility strings or small static state maps for conditional
  appearances. Preserve responsive threshold semantics and state precedence;
  do not replace the current breakpoints with Tailwind defaults.
- Preserve time-input rendering, sticky employee headers, horizontal table access,
  icon sizing, workload bars, and sheet scrolling on smaller screens.
- Where tests currently locate elements by a removed CSS class, use an existing
  accessible locator or a focused stable test attribute. Preserve the behavioral
  assertions and current user-facing text; do not retain obsolete styling solely
  as a test hook.
- Keep class strings near the relevant markup. Reuse an existing component or
  extract a cohesive repeated UI pattern when justified; avoid cosmetic wrappers
  and a generic utility-composition framework.

## 4. Finish the global stylesheet

- Remove all superseded component selectors and parallel theme variables.
- Leave only the Tailwind import/theme, shared base styles, animation definitions,
  and a small documented exception where CSS is demonstrably clearer.
- Inspect remaining rules for their concrete purpose. Avoid recreating the old
  stylesheet with large `@apply` blocks or broad descendant overrides.
- Remove custom merge/font configuration made obsolete by standard typography.
  Review final class lists for unnecessary arbitrary values, repetitions, and
  accidental complexity. Keep structural exceptions small and documented.
- Preserve the data-dependent inline width of workload bars and reduced-motion
  behavior. Keep the existing package versions, lockfile, and build configuration.

## 5. Verify the result

- Compare the captured screenshots and computed styles after the change at the
  same viewport sizes and states. Review intended palette/scale consolidation and
  correct layout regressions, especially native controls, responsive boundaries,
  and hover/focus/selected state precedence. Exact pixel matching is not required.
- Inspect desktop and mobile images. Keep comparison artifacts temporary rather
  than introducing a screenshot-testing framework or new package.
- Run `npm run check` and `npm run test:e2e`. Existing browser workflows verify
  actual button interactions, absence/replacement flows, focus restoration,
  disabled preview inputs, recovery states, and mobile operation. Add a focused
  regression only if a relevant state or interaction lacks coverage.
- Verify production CSS includes every conditional utility class and Button's
  supported variants. Review class-merging behavior for intentional caller
  overrides without adding a test or styling dependency.
- Review the diff for stale selectors, duplicated tokens, unreadable class
  composition, unrelated edits, or changed manifests/lockfile. Run `git diff --check`.
- Record executed results, visual comparisons, retained CSS exceptions, and
  limitations in this change's `VALIDATION.md`.
- After implementation acceptance, update the README technology explanation and
  architecture styling description. Preserve historical specifications.

Approval of this specification and plan authorizes the scoped implementation,
styling-related test locator updates, and local verification. It does not authorize
dependency changes, application behavior changes, commits, pushes, or publication.
