# Gozdno steklo (IZVOR dark glass redesign) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn the whole IZVOR app into the dark "forest glass" look: full-bleed satellite map where the map is content, dark-green glass panels everywhere, icon rail navigation, one yellow highlight.

**Architecture:** The app shell gets the `dark` class, so every existing `dark:` utility and the `.dark` tokens apply; the tokens are retuned to the forest palette. A `.glass` component class in `globals.css` restyles all existing bordered cards inside `.app-surface`, so most pages change without edits. Map pages get a full-bleed layout wrapper (`MapStage`) with a floating glass side panel.

**Tech Stack:** Next.js 16 App Router, Tailwind v4 (`@theme inline`, `@layer components`), MapLibre via `PlotMapClient`/`PlotsOverviewMap`, next-intl (5 locales), Playwright e2e, Vitest.

**Spec:** `docs/superpowers/specs/2026-12-06-gozdno-steklo-design.md` (mockups in `docs/design/`).

## Global Constraints

- Yellow `--highlight` ≈ `#f2cf3c`, `--highlight-foreground` ≈ `#2a2405`; at most one `highlight` button per screen; yellow never encodes a status.
- Glass opacity ≥ 0.72 over a live map, ≥ 0.88 for work panels (forms, lists, steps). Text contrast ≥ 4.5:1.
- Below 1024 px no text floats over the map: map on top (~45 vh), panels below on solid dark.
- Existing `data-testid`s and accessible link/button names stay. New copy goes into all five `messages/*.json`.
- No satellite photo as static decoration (`TODO: preveri` Esri terms); backdrop is a gradient + contour SVG.
- No DB changes, no new features except the "shipments per month" chart from existing data.
- After every task: `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, build + full Playwright suite (`--trace off`), commit, push, Vercel preview, README link.

## Review Focus

- Long content in the plot glass panel (many issues/documents) → panel scrolls, buttons stay reachable. Check in Task 3 with a plot that has ≥ 5 issues.
- Plot or dashboard without geometry → no empty map; contour backdrop and panels only (Tasks 2, 3; covered by `sample.spec.ts` empty state and a no-geometry check).
- Phone width 390 px → no sideways scroll, no text over map (`mobile.spec.ts` after every task).
- Native `<select>` option lists and date pickers on dark → readable (`color-scheme: dark`; visual check in Task 1).
- Amber warning vs yellow highlight side by side → distinguishable (shipment page with a warning plot; visual check in Task 5).

---

### Task 1 (done): Foundation – tokens, glass, backdrop, highlight button, icon rail

**Files:** Modify `src/app/globals.css`, `src/components/ui/button.tsx`, `src/components/app/app-nav.tsx`, `src/components/app/app-header.tsx`, `src/app/[locale]/app/layout.tsx`, `src/components/site-footer.tsx` (footer offset), badges with light-only colours as found.

**Produces:** Tailwind colours `highlight`, `highlight-foreground`; classes `.glass`, `.glass-tile`, `.app-backdrop`; `Button` variant `highlight`; `AppNav` variants `'rail' | 'bottom'`; shell class `app-shell app-surface dark` with `lg:pl-24`.

- [ ] Retune `.dark` tokens to the forest palette (background ≈ `oklch(0.2 0.035 158)`, card = work glass), add highlight tokens, `color-scheme: dark` on `.dark`.
- [ ] `.app-surface .rounded-xl.border`/`.rounded-lg.border` → work glass (gradient, blur, border white 12 %); inputs/selects/textarea dark; focus ring yellow.
- [ ] `.app-backdrop`: fixed gradient + inline contour SVG behind the shell.
- [ ] `Button` variant `highlight`: `bg-highlight text-highlight-foreground hover:bg-highlight/90`.
- [ ] `AppNav`: `rail` = floating glass column of 44 px icon links with `aria-label` + `title` + hover tooltip, active = yellow; `bottom` = fixed bottom bar with icon + short label (phones). Header: logo top-left, org initials + sign-out at the rail bottom (org switch in a `<details>` popover), phone top bar keeps logo, org name, sign-out.
- [ ] Sweep light-only colour utilities without `dark:` counterpart (`grep -rn "bg-\(emerald\|amber\|red\|sky\)-\(50\|100\)" src | grep -v dark:`) and add dark variants.
- [ ] Run the full check list; fix a11y contrast findings; screenshot dashboard, shipment, settings at 1440 and 390.

### Task 2 (done): Dashboard

**Files:** Modify `src/app/[locale]/app/page.tsx`; create `src/components/app/map-stage.tsx`, `src/components/app/month-bars.tsx`, `src/lib/dashboard/monthly.ts` (+ `monthly.test.ts`); messages.

**Produces:** `MapStage({ map, panel, overlay }: { map: ReactNode; panel: ReactNode; overlay?: ReactNode })` – full-bleed map (fixed, behind content, `lg:` only) with right panel column 430 px; on phones map block 45 vh then panel. `shipmentsPerMonth(dates: string[], now: Date, months = 6): { key: string; count: number }[]` (oldest first, zero-filled).

- [ ] Test `shipmentsPerMonth`: 6 zero-filled buckets ending at `now`'s month; dates outside the window ignored; year boundary (Jan ← Aug..Jan).
- [ ] Implement; `MonthBars` renders thin bars, current month `bg-highlight`, with a visually hidden table of values.
- [ ] Dashboard: with ≥ 1 plot geometry use `MapStage` (map = `PlotsOverviewMap`), panels "Pregled" (4 tiles inside `data-testid="plot-counts"`, tiles link to filtered lists), todo, recent shipments, bottom-left month chart; top-right quick actions (`Nova pošiljka` = highlight). Without geometry: same panels on the backdrop, setup guide + sample card first.
- [ ] Messages: `app.overview`, `app.tiles.{valid,review,errors,deadline,monthShipments}`, `app.monthChart.{title,hint}` in 5 locales.
- [ ] Full check list; perf spec must still pass.

### Task 3: Plot page (done)

**Files:** Modify `src/app/[locale]/app/plots/[id]/page.tsx`, `src/components/map/plot-map.tsx` (optional `highlightId` prop: yellow outline/fill for that feature, label pill).

- [ ] `MapStage` with the single plot highlighted; panel holds everything the page shows today (status, issues, repair, facts, documents, actions); `max-h` + `overflow-y-auto`; "Uredi" = highlight.
- [ ] No geometry → panel on backdrop.
- [ ] Full check list (`plots.spec.ts`, `repair.spec.ts`, `documents.spec.ts`).

### Task 4: Plots list, draw, import (done)

**Files:** Modify `src/app/[locale]/app/plots/page.tsx`, `src/components/map/draw-plot.tsx`, `src/components/plots/import-wizard.tsx`, map control styles in `plot-map.tsx`.

- [ ] Map controls (Satelit/Zemljevid/Kje sem, zoom) → glass pills, active = highlight.
- [ ] List map view in a large rounded frame; draw page uses `MapStage` with the form as panel; save buttons = highlight.
- [ ] Full check list (`draw.spec.ts`, `import.spec.ts`, `bulk.spec.ts`, `plot-picker.spec.ts`).

### Task 5: Shipment and remaining work screens (done)

**Files:** Modify `src/components/shipments/step.tsx`, `src/app/[locale]/app/shipments/[id]/page.tsx`, TRACES panel submit button; visual pass over documents, master data, settings, help.

- [ ] `Step`: current (first not-done) step circle `bg-highlight`; done = light green with check. Add prop `current?: boolean`.
- [ ] Aside: small live map of the shipment's plots with a glass strip "N parcel · X ha" (`ship.plotsSummary` in 5 locales).
- [ ] "Oddaj v TRACES" = highlight; list "Nova pošiljka" = highlight.
- [ ] Screenshot every app route at 1440 and 390; fix unreadable spots; full check list.

### Task 6: Public pages, supplier portal, buyer share page (done)

**Files:** Modify `src/app/[locale]/page.tsx`, `(auth)/layout.tsx`, legal pages layout, portal and share layouts, `site-footer.tsx`.

- [ ] Apply `dark` + backdrop + glass to the locale layout so every page shares the palette; landing hero CTA = highlight; product preview in glass.
- [ ] Printable/export views stay light (`@media print` resets to light tokens).
- [ ] Full check list (`smoke`, `auth`, `portal`, `share`, `a11y`); update `docs/launch-checklist.md` status line.
