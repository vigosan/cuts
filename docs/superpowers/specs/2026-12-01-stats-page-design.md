# Stats page redesign across the product sites

Date: 2026-12-01. Owner: Vicent Gozalbes. Pilot: Cuts (`apps/web`).

## Why

The owner wants each stats page to answer one question first: how many real people started using the app. The current pages mix updates with new downloads (the Oh My DJ table shows "macOS 7 · Windows 10 · Linux 2" per version with no way to tell who is new), and visitors read updates as installs. Updates are still worth showing, as a sign of how many people keep using the app, but they come second.

A page must never claim more than its data says. Where the data can't tell new people from returning ones, the page says "downloads", not "users" or "new".

## Goals

- One shared layout for every stats page in the family ("layout A, one hero figure"):
  1. Title and a one-sentence lede saying what is counted and where it comes from.
  2. **Hero figure**: a label that names exactly what is counted, a very large number, and under it `+N in the last 7 days · +N in the last 30 days`.
  3. **Weekly chart** of that same figure (existing weekly bars).
  4. **Secondary figure** (only where it exists): a medium-size number with its own label and its existing chart in a quieter tone.
  5. **Per-version table** (only for downloadable apps), with the hero figure's column first and emphasised, and any breakdown folded into one quiet column (the pattern already shipped in Cuts `437dbde` and Surco `b49c6acf`).
  6. **How it's counted** list and the "measured since" note (existing content).
  7. Existing loading and error states stay.
- The home page stats pill uses the same label words as the hero figure.

## What each site shows

| Site | Hero figure | Secondary | Versions table |
| --- | --- | --- | --- |
| Cuts | New installs (updates and bots left out; existing `installs`) | Computers using Cuts (existing `usage`) | Version · New installs · Updates (`60 Mac · 26 Windows`) — already shipped |
| Surco | New installs (existing) | Computers using Surco (existing `usage`) | Same as Cuts — already shipped |
| Nada | Downloads of `Nada.zip` (installs and Sparkle updates share that file; say so in the lede) | none | Version · Downloads |
| Oh My DJ | Downloads (`.pkg` + Windows `.zip` + `.deb`; updates are manual re-downloads of the same files; say so) | none | Version · Downloads · By system (`7 macOS · 10 Windows · 2 Linux`, quiet) |
| Gotwifi | WiFi QR codes generated (existing Redis counter) | none | none |
| Welist | Lists created (existing) | People (existing, if the page has it today) | none |
| Tracklist | **No stats.** It has no releases and installs from a script, so there is no download data, and the owner doesn't care about stars. | — | — |

## Nada and Oh My DJ: no estimates (owner's decision)

Neither site stores history; their daily totals today are rebuilt by spreading each version's downloads evenly over the days it was newest. Those are estimates, and the owner's rule is that without real data nothing is shown. So on both sites the page shows only the real figures: the hero total and the per-version table. The `+N in the last 7 / 30 days` line, the weekly chart, the "measured since" note, and the home pill's weekly delta and sparkline are removed there, along with the rebuild code and anything it leaves unused. The home pill keeps the total and the link to the stats page.

## Non-goals

- Changing how Nada or Oh My DJ publish releases to separate installs from updates. The owner decided those two just show downloads.
- New data sources, new tracking, telemetry, or new storage.
- Redesigning anything other than the stats page and the home stats pill label.

## Anti-goals (a failure even if it works)

- Any word that promises more than the data: "users", "people", "new" on Nada or Oh My DJ; "installs" where it is downloads.
- An invented or extrapolated number.
- Removing any existing feature, section, animation or state from a site that keeps stats (the owner's hard rule), except what this spec removes from Tracklist.
- A stats page that drifts from the family structure (Geist Mono only for versions/figures in tables, light/dark, page column `max-w-3xl`). Colours: each site keeps its own tokens and themes (Nada's `ink`/`dim`, Surco's `fg`/`muted` and its themes, Welist's `fg`/`dim`); the shared part is the layout, not literal grays. *(Builder's call, approved by default.)*

## Calls made while writing this (owner can override)

- **Platform split (Cuts, Surco, Oh My DJ):** the Mac/Windows(/Linux) tiles under the total become one quiet line under the hero figure (`721 Mac · 309 Windows`), and the weekly bars stay stacked by platform with their legend. Nothing is lost, and the hero stays one figure.
- **Gotwifi chart:** switch the daily bars to weekly bars built from the same real per-day Redis counts, so every page reads the same way.

## Tracklist removal

Remove from `~/code/tracklist-public/web`: the home `HeroStats` pill, the `/stats` and `/es/estadisticas` pages, the "Stats" footer link in both languages, the sitemap entries, the stats fetching code and its tests, and anything those removals leave unused. Requests to the old stats URLs should not 500 (a 404 is fine). After deploy, the `GITHUB_TOKEN` env var in the Vercel project is no longer needed; removing it is an outward action, so ask the owner first.

## Approaches considered

1. **Pilot on Cuts, then port by hand to each repo** — chosen. Matches how the family was built and the owner's rule to pilot and get approval before rolling out. Each site keeps its own stack, copy and locales.
2. Shared npm package with the stats UI — rejected: the sites differ in stack (Next.js for Cuts, Nada, Oh My DJ, Gotwifi; Vite + vite-react-ssg for Surco; Vite + TanStack Router for Welist), in locales (Surco has 8, the rest 2) and in tokens; a package for one page costs more than it saves.
3. All six at once in parallel — rejected: no pilot, likely six slightly different results.

## Order

1. Cuts pilot. Screenshots (light/dark at 1000px, mobile 390px) go to the owner; nothing else starts until approved.
2. Then Surco, Nada, Oh My DJ, Gotwifi, Welist, and the Tracklist removal, each in its own repo.

## Constraints (owner's CLAUDE.md)

- Work in a fresh git worktree per repo; never touch the main checkout (it may have uncommitted work; Oh My DJ's checkout is on `rotation-profiles`, branch from `origin/main`).
- TDD red-green for each behaviour; tests say why. Selectors: data-testid > semantic > text, never CSS classes. No code comments, no TODOs.
- Before each commit: full tests, typecheck, lint where the repo has a working lint script, build. Commit titles only, one functionality per commit, never `--no-verify`.
- Do not push or deploy without the owner's approval.
- Copy in every locale the site ships (Surco: ca, de, en, es, fr, it, ja, pt-BR).

## Left to the builder

- Exact sizes and spacing within the family scale (hero number around `text-6xl sm:text-7xl`, secondary around `text-3xl`).
- Exact copy, as long as it follows the anti-goals; reuse existing strings where they already say the right thing.
- Whether a site's existing sections map 1:1 onto the layout or need light reordering; nothing is dropped.
