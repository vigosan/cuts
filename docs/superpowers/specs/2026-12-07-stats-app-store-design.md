# App Store installs in the Cuts stats

Date: 2026-12-07. Owner: Vicent Gozalbes. Scope: `apps/web` and `.github/workflows/stats.yml`.

## Why

The stats page answers "how many people started using Cuts", but it only sees the installers downloaded from GitHub. Cuts also ships on the iPhone and on the Mac App Store, and those installs are invisible today. The owner wants them counted.

## Goals

- The hero figure adds up Mac, Windows and iPhone. Mac App Store installs count as Mac.
- The quiet line under it reads `790 Mac · 309 Windows · 313 iPhone`.
- `+N in the last 7 / 30 days`, the weekly bars (a third segment and legend dot for iPhone) and the home pill (total, weekly delta, sparkline) all use the new total.
- The "How it's counted" list and the lede say where the App Store figures come from, in English and Spanish.

## Non-goals

- Microsoft Store.
- Per-version or per-country figures for the App Store. "Computers using Cuts" and the versions table stay as they are, built from GitHub only.
- Any tracking inside the apps.

## Anti-goals

- An estimated or extrapolated App Store number. Only units Apple has reported are shown.
- Counting App Store updates or re-downloads as installs.
- The vendor number or the API key in the repository, which is public.

## Approaches considered

1. **Extend the hourly snapshot** (chosen). `stats-snapshot.ts` also asks Apple for the daily sales reports and writes the units into the same `stats.json`. The site keeps reading one file and holds no Apple credentials.
2. The site asks Apple on render. Rejected: the key would live in Vercel and every revalidation would download one compressed report per day.
3. Apple's Analytics Reports API. Rejected: it needs an Admin key and reports are requested and delivered later; too much machinery for one number.

## Design

**Source.** `GET /v1/salesReports` with `frequency=DAILY`, `reportType=SALES`, `reportSubType=SUMMARY`, one request per date. The response is a gzipped tab-separated file. Keep the rows whose `Apple Identifier` is `6826686848` and sum `Units` by `Product Type Identifier`:

- `1` and `1F` (first download on iPhone) count as iPhone.
- `F1` (first download of the Mac app) counts as Mac.
- Everything else (updates `7`, `7F`, `F7`; re-downloads `3`, `3F`) is ignored.

These identifiers come from Apple's documentation. The existing key cannot read sales reports (403), so they have not been checked against real Cuts data. The first task of the build is to print one real report and confirm them before anything depends on them.

**Storage.** `stats.json` gains `store`: a list of `{ date, mac, ios }` with the units Apple reported for each day. `days` stays GitHub-only and unchanged, so the existing history keeps working and a report that arrives late lands on its real date.

**Fetching.** On each run the script asks for every date after the last one stored, up to yesterday (UTC), starting from the day the iPhone app was released when `store` is empty. Apple answering that a report is not available yet ends the loop for that run without error. Any other Apple failure fails the run loudly; the next hourly run retries. If the Apple secrets are absent the script fails rather than silently writing GitHub-only figures.

**Combining.** A pure function in `stats.ts` adds the running sum of `store` to each day: `mac` grows by the Mac App Store units, and a new `ios` field carries the iPhone total. `totalInstalls`, `installsInLast` and `weeklyInstalls` work on those combined days. Days Apple has not reported yet carry the last known total. A `stats.json` without `store` renders as today, with no iPhone figure.

**Page.** As in the goals. The iPhone segment of the weekly bars and its legend dot take a third tone from the same gray scale.

**Copy.** The lede no longer says the figures come only from GitHub. The line "The Mac App Store and Microsoft Store versions are not counted" becomes two: the App Store figures are first downloads as Apple reports them, a day or two late, with updates and re-downloads left out; the Microsoft Store version is not counted.

**Workflow.** `stats.yml` passes four new repository secrets to the script: `ASC_KEY_ID`, `ASC_ISSUER_ID`, `ASC_PRIVATE_KEY`, `ASC_VENDOR_NUMBER`.

## Needed from the owner

- A new App Store Connect API key with the **Sales** role (Users and Access → Integrations → App Store Connect API). The current "Cuts CLI" key is App Manager and Apple refuses it for sales reports.
- Adding the four secrets to the `vigosan/cuts` repository.

## Constraints

Owner's `CLAUDE.md`: TDD red-green, tests say why, `data-testid` selectors, no code comments, one functionality per commit with a title only, lint with `npm run lint`. Work in a git worktree, since other sessions commit in the main checkout. Nothing is pushed or deployed without the owner's approval.

## Left to the builder

- The exact copy in both languages, within the anti-goals.
- The third tone for the iPhone segment.
- How the JWT is signed (Node's `crypto`, no new dependency).
