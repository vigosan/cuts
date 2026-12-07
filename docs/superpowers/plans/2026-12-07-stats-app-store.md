# App Store installs in the Cuts stats Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Count iPhone and Mac App Store first downloads in the Cuts stats, next to the GitHub installers.

**Architecture:** The hourly snapshot (`apps/web/scripts/stats-snapshot.ts`) also downloads Apple's daily sales reports and stores the units per day in a new `store` list of `stats.json`. `days` stays GitHub-only. A pure function in `stats.ts` adds the running sum of `store` to each day; the page and the home pill draw those combined days.

**Tech Stack:** Next.js 16, React 19 server components, Tailwind v4, Vitest with `renderToStaticMarkup`, Node 24 running `.ts` directly, Node `crypto` and `zlib` (no new dependency).

**Spec:** `docs/superpowers/specs/2026-12-07-stats-app-store-design.md`

## Global Constraints

- Work in a worktree from `master` (`git worktree add ../cuts-app-store-stats -b app-store-stats`); run `npm ci` inside `apps/web`.
- TDD red-green; test names say why; selectors data-testid > semantic > text, never CSS classes. No code comments, no TODOs.
- Before each commit, inside `apps/web`: `npx vitest run`, `npx tsc --noEmit`, `npx next build`. The root `npm run lint` does not cover `apps/web`.
- Commit titles only, one functionality per commit, never `--no-verify`. Do not push or deploy.
- The repository is public: the vendor number, key id, issuer id and private key appear only as secrets, never in code, tests, docs or commit messages. Tests use made-up values.
- Only units Apple reported are shown. No estimate, no extrapolation.
- Updates and re-downloads never count as installs.
- Copy in both `en` and `es`. Never say "users".
- Keep every existing section, test id and state of the stats page and the home pill.

## Review Focus

- A `stats.json` written before this change (no `store`): page and pill render exactly as today, with no iPhone figure and no `NaN`. Tests in Tasks 1 and 4.
- A day with App Store sales of other apps only (Welist, Mixxo share the vendor): Cuts gets zero for that day. Test in Task 2.
- Apple reporting a day late or out of order: units land on their own date, and days after the last report carry the last total instead of dropping to GitHub-only. Test in Task 1.
- Apple answering "no sales for the date" for a day in the middle: stored as zero and the loop continues, so one quiet day does not stall the history. Test in Task 3.
- A refund row with negative units: it lowers the count, and a day's units never go below zero. Test in Task 2.

---

### Task 1: Combine store units with the GitHub days

**Files:**
- Modify: `apps/web/stats.ts`
- Test: `apps/web/stats.test.ts`

**Interfaces:**
- Produces:
  - `export type StoreDay = { date: string; mac: number; ios: number }` (units of that day, not cumulative)
  - `Stats` gains `store?: StoreDay[]`; `Day` and `Week` gain `ios?: number`
  - `export function installDays(stats: Stats): Day[]`
  - `totalInstalls(stats)`, `installsInLast(days, count)`, `weeklyInstalls(days)` keep their signatures and add `ios ?? 0`

- [ ] **Step 1: Write the failing tests** in a new `describe("installDays")`:

```ts
const base = { versions: [], usage: [] };
const days = [
  { date: "2026-11-01", mac: 10, windows: 5 },
  { date: "2026-11-02", mac: 12, windows: 5 },
  { date: "2026-11-04", mac: 13, windows: 6 },
];
const store = [
  { date: "2026-11-01", mac: 1, ios: 4 },
  { date: "2026-11-02", mac: 0, ios: 3 },
];

it("adds the App Store units up to each day, the Mac App Store ones to Mac, since the page shows running totals", () => {
  expect(installDays({ ...base, days, store })).toEqual([
    { date: "2026-11-01", mac: 11, windows: 5, ios: 4 },
    { date: "2026-11-02", mac: 13, windows: 5, ios: 7 },
    { date: "2026-11-04", mac: 14, windows: 6, ios: 7 },
  ]);
});

it("leaves a history stored before the App Store was counted untouched, so the page shows no iPhone figure it does not have", () => {
  expect(installDays({ ...base, days })).toEqual(days);
});

it("counts iPhone in the total, the last days and the weeks, since they are the same new people", () => {
  const combined = installDays({ ...base, days, store });
  expect(totalInstalls({ ...base, days: combined })).toBe(27);
  expect(installsInLast(combined, 2)).toBe(2);
  expect(weeklyInstalls(combined).at(-1)).toEqual({ week: "2026-11-02", mac: 3, windows: 1, ios: 3 });
});
```

Add one more: a store entry dated `2026-11-03` (no GitHub day) shows up in the `2026-11-04` total.

- [ ] **Step 2: Run** `npx vitest run stats.test.ts` — FAIL, `installDays` is not exported.
- [ ] **Step 3: Implement.** `installDays` returns `stats.days` itself when `store` is absent. `weeklyInstalls` emits `ios` only when some day carries it, so the existing week assertions stay green.
- [ ] **Step 4: Run** the full checks — PASS.
- [ ] **Step 5: Commit** `Add the App Store units to the install days`.

### Task 2: Read Cuts' first downloads out of an Apple sales report

**Files:**
- Create: `apps/web/app-store.ts`
- Test: `apps/web/app-store.test.ts`

**Interfaces:**
- Produces: `export const CUTS_APPLE_ID = "6826686848"` and `export function storeUnits(report: string): { mac: number; ios: number }`

`report` is the gunzipped tab-separated text. Columns are found by header name: `Apple Identifier`, `Product Type Identifier`, `Units`. Identifiers `1` and `1F` count as `ios`, `F1` as `mac`; every other identifier is ignored.

- [ ] **Step 1: Write the failing tests.** Build reports with a helper `report(rows: [appleId, type, units][])` that writes the real header order (`Provider`, `Provider Country`, `SKU`, `Developer`, `Title`, `Version`, `Product Type Identifier`, `Units`, `Developer Proceeds`, `Begin Date`, `End Date`, `Customer Currency`, `Country Code`, `Currency of Proceeds`, `Apple Identifier`, …). Assertions:
  - rows `1`×3, `1F`×2 (two countries), `F1`×1 for Cuts → `{ mac: 1, ios: 5 }`, "since one person shows up once per country row"
  - rows `7`, `7F`, `F7`, `3`, `3F` for Cuts → `{ mac: 0, ios: 0 }`, "since an update or a re-download is not a new person"
  - rows for another Apple id → zero, "since the vendor sells other apps"
  - `1F` with `2` and `1F` with `-1` → `ios: 1`; `1F` with `-1` alone → `ios: 0`
  - a header-only report → zero
- [ ] **Step 2: Run** — FAIL, module missing.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** the full checks — PASS.
- [ ] **Step 5: Commit** `Read Cuts' first downloads out of an Apple sales report`.

### Task 3: Fetch the missing days from Apple

**Files:**
- Modify: `apps/web/app-store.ts`
- Test: `apps/web/app-store.test.ts`

**Interfaces:**
- Consumes: `storeUnits`, `StoreDay`
- Produces:
  - `export const STORE_SINCE = "2026-11-01"`
  - `export type Report = { status: "ok"; text: string } | { status: "none" } | { status: "pending" }`
  - `export async function storeDays(previous: StoreDay[], today: string, report: (date: string) => Promise<Report>): Promise<StoreDay[]>`
  - `export function appleToken(keyId: string, issuerId: string, privateKey: string, now: number): string`
  - `export async function appleReport(date: string, vendor: string, token: string): Promise<Report>`

`storeDays` asks for each date after the last one in `previous` (or from `STORE_SINCE`) up to the day before `today`, in order. `ok` appends the parsed units, `none` appends zeros, `pending` stops and returns what it has.

`appleReport` calls `https://api.appstoreconnect.apple.com/v1/salesReports` with `filter[frequency]=DAILY`, `filter[reportType]=SALES`, `filter[reportSubType]=SUMMARY`, `filter[vendorNumber]`, `filter[reportDate]` and `Accept: application/a-gzip`, and gunzips a 200. A 404 whose error `detail` contains `no sales` is `none`; a 404 whose `detail` contains `not available yet` is `pending`; anything else throws with the status and body. `appleToken` signs an ES256 JWT (`kid`, `iss`, `aud: "appstoreconnect-v1"`, 10 minute expiry) with `crypto.sign` and `dsaEncoding: "ieee-p1363"`.

- [ ] **Step 1: Write the failing tests** for `storeDays` with a fake `report`:
  - empty `previous`, today `2026-11-04`, all `ok` → three days from `2026-11-01`, asked in order
  - `previous` ending `2026-11-02`, today `2026-11-05` → asks only `11-03` and `11-04`, keeps the earlier entries
  - `none` in the middle → that date stored as `{ mac: 0, ios: 0 }` and the next one still asked, "so one quiet day does not stall the history"
  - `pending` → stops there and does not ask later dates, "since Apple publishes a day or two late and a gap would be filled with nothing"
  - a `report` that rejects → `storeDays` rejects, "so a broken key shows as a failed run"
  - `previous` already at yesterday → no calls

  And for `appleReport` with `vi.stubGlobal("fetch", …)`: a gzipped 200 → `ok`; the two 404 bodies → `none` and `pending`; a 403 → throws with `403` in the message. For `appleToken`: generate a P-256 key in the test, verify the signature with `crypto.verify`, and check `kid`, `iss` and `aud`.
- [ ] **Step 2: Run** — FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** the full checks — PASS.
- [ ] **Step 5: Commit** `Fetch the days Apple has not been asked for yet`.

### Task 4: Store the App Store days in the snapshot

**Files:**
- Modify: `apps/web/stats.ts` (`recordSnapshot`), `apps/web/scripts/stats-snapshot.ts`, `.github/workflows/stats.yml`
- Test: `apps/web/stats.test.ts`

**Interfaces:**
- Consumes: `storeDays`, `appleToken`, `appleReport`
- Produces: `recordSnapshot(previous, releases, now, store: StoreDay[]): Stats`, which writes `store` next to `days`

- [ ] **Step 1: Write the failing test:** `recordSnapshot(null, releases, now, store).store` equals `store`, and `days` equals what it returned before, "since the GitHub history must not change when Apple's figures arrive". Update the existing `recordSnapshot` calls to pass `[]`.
- [ ] **Step 2: Run** — FAIL.
- [ ] **Step 3: Implement.** The script reads `ASC_KEY_ID`, `ASC_ISSUER_ID`, `ASC_PRIVATE_KEY`, `ASC_VENDOR_NUMBER`; if any is missing it throws naming the missing ones. It calls `storeDays(previous?.store ?? [], today, …)` and passes the result to `recordSnapshot`. In `stats.yml` add the four as `env` of the snapshot step from `secrets`.
- [ ] **Step 4: Run** the full checks — PASS. Run `node apps/web/scripts/stats-snapshot.ts /tmp/x.json` with no Apple variables and confirm it exits non-zero naming them.
- [ ] **Step 5: Commit** `Store the App Store days in the stats snapshot`.

### Task 5: Show iPhone on the stats page and the home pill

**Files:**
- Modify: `apps/web/components/Stats.tsx`, `apps/web/components/HeroStats.tsx`, `apps/web/content.ts`
- Test: `apps/web/stats-page.test.tsx`, `apps/web/home-stats.test.tsx`, `apps/web/content.test.ts`

**Interfaces:**
- Consumes: `installDays(stats)`

- [ ] **Step 1: Write the failing tests.** With the page fixture plus `store: [{ date: "2026-10-31", mac: 2, ios: 6 }, { date: "2026-11-01", mac: 0, ios: 1 }]`:
  - `stats-total` is `43` (34 + 2 + 7), `stats-mac` is `24`, new `stats-ios` is `7`
  - the weekly bars carry a third segment and the legend a third entry `stats-legend-ios`, in both languages
  - without `store`, `stats-ios` and `stats-legend-ios` are absent and `stats-total` is still `34`
  - the usage chart has no iPhone segment
  - `hero-stats-total` and `hero-stats-week` in the pill include the store units
  - in both languages the `how` list has one line naming the App Store and one naming Microsoft Store, and the lede no longer says the figures come only from GitHub
- [ ] **Step 2: Run** — FAIL.
- [ ] **Step 3: Implement.** `StatsView` and `HeroStats` take `installDays(stats)` wherever they read `stats.days` for figures; `measuredSince` keeps reading `stats.days`. The iPhone segment and dot use `fill-gray-800/20 dark:fill-gray-100/20` and the matching `bg-`. Copy:

  | key | en | es |
  | --- | --- | --- |
  | `stats.ios` | `iPhone` | `iPhone` |
  | `stats.lede` | `Cuts has no telemetry, so it doesn't know who uses it. What it can count is how many times each installer is downloaded from GitHub and how many first downloads Apple reports from the App Store. These figures come from that.` | `Cuts no tiene telemetría, así que no sabe quién lo usa. Lo que sí puede contar es cuántas veces se baja cada instalador en GitHub y cuántas primeras descargas comunica Apple de la App Store. Con eso salen estas cifras.` |
  | `stats.how[4]` | `The iPhone and Mac App Store figures are the first downloads Apple reports, which arrive a day or two late. Updates and re-downloads are left out.` | `Las cifras del iPhone y de la Mac App Store son las primeras descargas que comunica Apple, que llegan con uno o dos días de retraso. Actualizaciones y redescargas quedan fuera.` |
  | `stats.how[5]` | `The Microsoft Store version is not counted.` | `La versión de Microsoft Store no se cuenta.` |

- [ ] **Step 4: Run** the full checks — PASS. Start `npx next dev`, open `/stats` and `/es/estadisticas` with a local `stats.json` that has `store`, and look at light and dark at 1000px and 390px.
- [ ] **Step 5: Commit** `Show the iPhone and Mac App Store installs on the stats page`.

### Task 6: Confirm against a real report (needs the Sales key)

Blocked until the owner creates an App Store Connect API key with the Sales role. The spec asked for this first; it runs last because the key does not exist yet, and everything it could change lives in `storeUnits` and `appleReport`.

- [ ] **Step 1:** With the new key in the environment, run the snapshot script against a scratch file.
- [ ] **Step 2:** Print one day's raw report and check: the Cuts rows use `Apple Identifier` `6826686848`; iPhone first downloads are `1` or `1F`; Mac ones are `F1`; and the 404 `detail` texts for a day without sales and for a day not yet published match what `appleReport` looks for.
- [ ] **Step 3:** If anything differs, fix it test-first in Task 2 or 3's files and commit `Match Apple's real sales report`.
- [ ] **Step 4:** Compare the totals with App Store Connect → Sales and Trends for the same range and report both numbers to the owner.
- [ ] **Step 5:** Ask the owner to add the four repository secrets, then to approve pushing.
