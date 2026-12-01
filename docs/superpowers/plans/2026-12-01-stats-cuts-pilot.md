# Stats page layout A — Cuts pilot Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Reshape Cuts' stats page into layout A: one labelled hero figure (new installs), a quiet secondary figure (computers using Cuts), and the home pill speaking the same words.

**Architecture:** All changes live in `apps/web/components/Stats.tsx`, `HeroStats.tsx` and `content.ts`. The data layer (`stats.ts`) is untouched. The page already has the sections in layout A order (hero, weekly, usage, versions, how); this plan changes the hero block, the usage block and the pill label.

**Tech Stack:** Next.js 16 App Router, React 19 server components, Tailwind v4, Vitest with `renderToStaticMarkup`.

**Spec:** `docs/superpowers/specs/2026-12-01-stats-page-design.md`

## Global Constraints

- Work in a worktree from `master` (`git worktree add ../cuts-stats -b stats-layout-a`), install with `npm ci` inside `apps/web` (it is not an npm workspace).
- TDD red-green; test names say why; selectors data-testid > semantic > text, never CSS classes. No code comments, no TODOs.
- Before each commit: `npx vitest run`, `npx tsc --noEmit`, `npx next build` (retry once on the intermittent `SecurityFatalError`). There is no lint script in `apps/web`.
- Commit titles only, one functionality per commit, never `--no-verify`. Do not push or deploy.
- Keep every existing section, test id and state: `stats-total`, `stats-mac`, `stats-windows`, `stats-weekly`, `stats-usage`, `stats-versions`, `stats-measured-since`, `stats-error`, the stacked weekly bars with their legend.
- Copy in both `en` and `es`. Never say "users"; the hero counts "new installs".

## Review Focus

- A Stats with an empty `usage` array (no stable release yet): the usage section must render without a secondary figure, not `NaN` or a crash. Test in Task 2.
- A week with 0 new installs: the `+0` line still renders as `+0`, never an empty or negative figure. Test in Task 1.
- Four-digit figures in Spanish group thousands (`1.200`) in the new platform line and secondary figure. Test in Tasks 1 and 2.
- A total of exactly 1 in the pill reads singular ("1 new install" / "1 instalación nueva"). Test in Task 3.
- Dark mode: new elements use the existing `dark:` gray pairs; checked in the screenshots of Task 4.

---

### Task 1: Labelled hero figure with one quiet platform line

**Files:**
- Modify: `apps/web/components/Stats.tsx` (the first `<section>` of `StatsView`, and remove `Figure` once unused)
- Modify: `apps/web/content.ts` (`stats.total`, both languages)
- Test: `apps/web/stats-page.test.tsx`

**Interfaces:**
- Produces: test ids `stats-total-label` (label above the number), `stats-week` and `stats-month` (the `+N` figures), keeps `stats-total`, `stats-mac`, `stats-windows`.

- [ ] **Step 1: Write the failing tests**

```tsx
it("names what the big number counts right above it, so nobody reads it as every download", () => {
  for (const lang of LANGS) {
    const html = view(stats, lang);
    expect(html.indexOf('data-testid="stats-total-label"'), lang).toBeLessThan(html.indexOf('data-testid="stats-total"'));
  }
  expect(text(view(stats), "stats-total-label")).toBe("Instalaciones nuevas desde el 25 de octubre, sin actualizaciones ni bots");
  expect(text(view(stats, "en"), "stats-total-label")).toBe("New installs since October 25, updates and bots left out");
});

it("folds Mac and Windows into one quiet line under the figure, so the page keeps a single headline number", () => {
  const big = { ...stats, days: [{ date: "2026-11-01", mac: 1200, windows: 309 }] };
  const html = view(big);
  expect(text(html, "stats-mac")).toBe("1.200");
  expect(text(html, "stats-windows")).toBe("309");
  expect(html.indexOf('data-testid="stats-total"')).toBeLessThan(html.indexOf('data-testid="stats-mac"'));
  expect(html.indexOf('data-testid="stats-mac"')).toBeLessThan(html.indexOf('data-testid="stats-weekly"'));
});

it("shows the last 7 and 30 days as plus figures, and +0 on a quiet week rather than hiding it", () => {
  const flat = { ...stats, days: [{ date: "2026-10-31", mac: 21, windows: 11 }, { date: "2026-11-01", mac: 21, windows: 11 }] };
  expect(text(view(flat), "stats-week")).toBe("+0");
  expect(text(view(stats), "stats-month")).toBe(`+${34 - 9}`);
});
```

Check `installsInLast` in `stats.ts` for how the window is computed and set the `stats-month` expectation to its real result for the fixture before running.

- [ ] **Step 2: Run to verify they fail**

Run: `npx vitest run stats-page.test.tsx`
Expected: the three new tests FAIL (`stats-total-label not found`, ordering, `stats-week not found`).

- [ ] **Step 3: Implement**

In the hero `<section>`: render `<p data-testid="stats-total-label">` with `c.stats.total` (date filled as today) above the number; keep `stats-total` as is; replace the two `Figure` tiles with one `text-sm text-gray-500` line `<span data-testid="stats-mac">{n}</span> {c.stats.mac} · <span data-testid="stats-windows">{n}</span> {c.stats.windows}` (numbers in `text-gray-900 dark:text-gray-50 tabular-nums`, separator `aria-hidden`); render the `+N` line as `<b data-testid="stats-week">` and `<b data-testid="stats-month">` joined by ` · `. Change `stats.total` to sentence case: en `"New installs since {date}, updates and bots left out"`, es `"Instalaciones nuevas desde el {date}, sin actualizaciones ni bots"`. Delete `Figure` if nothing else uses it.

- [ ] **Step 4: Run tests, typecheck, build**

Run: `npx vitest run && npx tsc --noEmit && npx next build`
Expected: all pass.

- [ ] **Step 5: Commit**

```bash
git add apps/web/components/Stats.tsx apps/web/content.ts apps/web/stats-page.test.tsx
git commit -m "Label the stats hero figure and fold the platforms into one quiet line"
```

### Task 2: Secondary figure for computers using Cuts

**Files:**
- Modify: `apps/web/components/Stats.tsx` (`WeeklyBars` gets `quiet?: boolean`; the `stats-usage` article)
- Modify: `apps/web/content.ts` (new `stats.usageFigure`, both languages)
- Test: `apps/web/stats-page.test.tsx`

**Interfaces:**
- Consumes: `Stats.usage: Week[]` (`{ week, mac, windows }`), ordered oldest first.
- Produces: test id `stats-usage-latest`; `WeeklyBars({ weeks, label, format, quiet })`.

- [ ] **Step 1: Write the failing tests**

```tsx
it("states how many computers took the latest version as a smaller second figure, under the new installs", () => {
  const busy = { ...stats, usage: [{ week: "2026-10-19", mac: 1, windows: 1 }, { week: "2026-10-26", mac: 1100, windows: 200 }] };
  const html = view(busy);
  expect(text(html, "stats-usage-latest")).toBe("1.300");
  expect(html.indexOf('data-testid="stats-total"')).toBeLessThan(html.indexOf('data-testid="stats-usage-latest"'));
});

it("leaves the second figure out before any version has been updated to, instead of showing zero computers", () => {
  const html = view({ ...stats, usage: [] });
  expect(html).not.toContain("stats-usage-latest");
  expect(html).toContain('data-testid="stats-usage"');
});
```

- [ ] **Step 2: Run to verify they fail**

Run: `npx vitest run stats-page.test.tsx`
Expected: FAIL (`stats-usage-latest not found`; the empty case may crash on `Math.max()` of an empty list — that is the bug the second test pins).

- [ ] **Step 3: Implement**

In the `stats-usage` article, after the `h2`: when `stats.usage.length > 0`, render `<p><span data-testid="stats-usage-latest" class="text-3xl font-semibold tabular-nums …">{format.number(last.mac + last.windows)}</span> <span class="text-sm">{c.stats.usageFigure}</span></p>` where `last` is the final week. Add `usageFigure`: en `"computers took the latest version"`, es `"equipos se actualizaron a la última versión"`. Render the chart and legend only when `usage` is non-empty. `WeeklyBars` with `quiet` uses `fill-gray-400/fill-gray-300` (light) and `dark:fill-gray-500/dark:fill-gray-600` instead of the dark fills; pass `quiet` for the usage chart only, and match the legend dots.

- [ ] **Step 4: Run tests, typecheck, build**

Run: `npx vitest run && npx tsc --noEmit && npx next build`
Expected: all pass.

- [ ] **Step 5: Commit**

```bash
git add apps/web/components/Stats.tsx apps/web/content.ts apps/web/stats-page.test.tsx
git commit -m "Show the computers using Cuts as a quieter second figure"
```

### Task 3: Home pill speaks of new installs

**Files:**
- Modify: `apps/web/content.ts` (`home.downloads`, both languages)
- Test: `apps/web/home-stats.test.tsx`

**Interfaces:**
- Consumes: `HeroStats` picks `c.home.downloads.one | other` with `Intl.PluralRules` (unchanged).

- [ ] **Step 1: Write the failing test**

```tsx
it("calls the pill's figure new installs, the same words as the stats page, so the two never seem to disagree", () => {
  // render HeroStats as the file's existing tests do, with a total of 1 and then 33
  // es: "1 instalación nueva" / "33 instalaciones nuevas"; en: "1 new install" / "33 new installs"
});
```

Write it with the file's existing render helper and fixtures; assert the text after `hero-stats-total` for both counts and both languages.

- [ ] **Step 2: Run to verify it fails**

Run: `npx vitest run home-stats.test.tsx`
Expected: FAIL (reads "installs").

- [ ] **Step 3: Implement**

`home.downloads`: en `{ one: "new install", other: "new installs" }`, es `{ one: "instalación nueva", other: "instalaciones nuevas" }`.

- [ ] **Step 4: Run tests, typecheck, build**

Run: `npx vitest run && npx tsc --noEmit && npx next build`
Expected: all pass.

- [ ] **Step 5: Commit**

```bash
git add apps/web/content.ts apps/web/home-stats.test.tsx
git commit -m "Call the home pill's figure new installs"
```

### Task 4: Screenshots for the owner

- [ ] **Step 1:** `npx next start -p 3473` in the worktree; start Brave with `--headless=new --remote-debugging-port=9333 --user-data-dir=<scratchpad>/brave-cdp`.
- [ ] **Step 2:** One at a time with `<scratchpad>/cuts-2-cdpshot.mjs <url> <out> <width> <scheme> full`: `/es/estadisticas` light 1000, dark 1000, light 390; `/es` light 1000 cropped to the pill. Compare with production `https://cuts.vicent.io/es/estadisticas`.
- [ ] **Step 3:** Stop the server and Brave. Report paths; wait for the owner's approval before merging, pushing, or starting any other site.
