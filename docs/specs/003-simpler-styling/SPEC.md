# 003 — Consistent Tailwind styling

Status: Approved by the user on 2026-12-02; implementation authorized. Changes
must remain strictly within this scope and preserve unrelated work.

User amendment on 2026-12-02: prioritize clear, maintainable styling over pixel
identity. Centralize the palette and use Tailwind's regular sizing/typography
scales. Small visual differences from consolidating near-identical colors and
spacing are authorized; keep the UI close to the original and preserve behavior.

## Purpose

Use the already installed Tailwind CSS consistently for component styling, making
styles visible near the markup and reducing the large global stylesheet. Preserve
the current Finnish wording, visual design, accessibility, responsive layout, and
application behavior. The accepted application specification remains in force.

## Findings

- Components use named application CSS classes rather than Tailwind utilities.
- `globals.css` contains the actual design, so Tailwind currently adds a second
  styling layer without expressing most component styles.
- `class-variance-authority`, `clsx`, and `tailwind-merge` are used only by the
  shared Button, whose variants currently map to ordinary CSS class names. These
  existing tools can support typed utility variants and caller class overrides.
- The Tailwind theme and PostCSS plugin are already configured. No new styling
  framework, dependency, or package upgrade is needed.

## Required outcome

1. Express ordinary component layout, spacing, typography, colors, borders,
   responsive changes, and interaction states using Tailwind utility classes in
   the existing React components. Cover the application shell, weekly workspace,
   day/absence/replacement views, demo panels, shared controls, and error view.
2. Define shared design values in the Tailwind theme, including semantic colors,
   typography, and the application's existing responsive thresholds. Consolidate
   near-identical shades into a small semantic palette and use the standard
   spacing, font, line-height, radius, and weight scales. Components must not
   contain literal color values. Reserve arbitrary values for justified structural
   constraints, not historical one-pixel differences.
3. Keep `globals.css` for the Tailwind import, theme, shared base styles, animation
   definitions, and any small documented exception that is clearer as plain CSS.
   Remove component CSS made obsolete by the migration. Do not merely translate
   the large stylesheet into semantic classes containing `@apply` declarations.
4. Retain a small typed Button variant definition using the existing helpers,
   now with utility classes. Preserve the default, outline, ghost, and destructive
   variants, additional class names, disabled state, and native button props.
   Keep consistent focus/hover behavior and intentional caller utility overrides.
5. Keep repeated markup in cohesive existing components. Extract a component only
   when it removes a meaningful repeated UI pattern. Use readable complete class
   strings or small static state maps; do not generate utility names from fragments
   that Tailwind's source detection cannot discover. Do not build a generic styling
   abstraction or add components solely to hide a long class string.
6. Preserve the visual hierarchy, status meanings, icons, form controls, sheet layout,
   focus indicators, hover/disabled/selected states, reduced-motion handling,
   table scrolling, and responsive breakpoints. Keep the workload bar's dynamic
   inline width. Retain Radix Dialog, Lucide, Tailwind, its PostCSS configuration,
   and the existing class/variant helpers. Add no dependencies or package upgrades.

## Acceptance criteria

- Ordinary component styling uses Tailwind utilities consistently. The global
  stylesheet contains only the import, theme, shared base styles, animation
  definitions, and justified small exceptions. Migrated component rules are removed.
- Shared colors, typography, and breakpoints come from one coherent theme. Class
  strings remain readable and detectable by the production build.
- Button remains typed and supports its existing visual variants, additional
  classes, intended utility overrides, disabled state, and native event/ARIA props.
- Representative before/after screenshots show the same layout and visual identity
  on desktop/mobile, including week, day, absence, and replacement views. Small
  differences from the approved scale/palette consolidation are expected and
  documented; exact computed-style or pixel identity is not an acceptance criterion.
- Existing business-rule, persistence, API, and browser tests remain intact and
  pass. Do not weaken assertions to accommodate styling regressions.
- Prettier, ESLint, TypeScript, unit/integration tests, and the production build
  pass on Node.js 24. Package manifests, pinned versions, and the lockfile are
  unchanged; the existing Tailwind/PostCSS setup remains functional.
- Validation records the executed checks, visual comparison, retained CSS
  exceptions, and any remaining verification gaps. After implementation acceptance,
  README and architecture describe the Tailwind approach and its rationale accurately.

## Scope limits

No changes to text, features, business rules, API, database, sessions, demo data,
or deployment. Preserve the recent browser-test isolation correction. Existing
mobile limitations are outside this change. No dependency additions, removals,
upgrades, CSS Modules migration, new UI library, or redesign. No commit, push,
or publication.
Completed change specifications remain historical records; this specification
authorizes only the styling refactor above when approved.
