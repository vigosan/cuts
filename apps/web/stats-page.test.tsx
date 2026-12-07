import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Page } from "./components/Page";
import { StatsView } from "./components/Stats";
import { content, LANGS } from "./content";
import type { Stats } from "./stats";

const stats: Stats = {
  days: [
    { date: "2026-10-25", mac: 5, windows: 4, estimated: true },
    { date: "2026-10-31", mac: 21, windows: 11, estimated: true },
    { date: "2026-11-01", mac: 22, windows: 12 },
  ],
  versions: [
    { version: "v1.6.0", mac: 1, windows: 2, installs: 4 },
    { version: "v1.5.0", mac: 3, windows: 0, installs: 7 },
  ],
  usage: [{ week: "2026-10-26", mac: 3, windows: 2 }],
};

const text = (html: string, testid: string) => {
  const match = html.match(new RegExp(`data-testid="${testid}"[^>]*>([^<]*)<`));
  expect(match, `${testid} not found`).not.toBeNull();
  return match?.[1];
};

const view = (s: Stats, lang: "en" | "es" = "es") => renderToStaticMarkup(<StatsView c={content[lang]} stats={s} />);

describe("stats page", () => {
  it("heads with the new installs of Mac and Windows on the latest day, the one figure that means new people", () => {
    expect(text(view(stats), "stats-total")).toBe("34");
  });

  it("names what the big number counts right above it, so nobody reads it as every download", () => {
    for (const lang of LANGS) {
      const html = view(stats, lang);
      expect(html.indexOf('data-testid="stats-total-label"'), lang).toBeGreaterThan(-1);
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
    const line = html.slice(html.indexOf('data-testid="stats-mac"'), html.indexOf('data-testid="stats-windows"'));
    expect(line).not.toContain("<div");
  });

  it("shows the last 7 and 30 days as plus figures, and +0 on a quiet week rather than hiding it", () => {
    const flat = { ...stats, days: [{ date: "2026-10-31", mac: 21, windows: 11 }, { date: "2026-11-01", mac: 21, windows: 11 }] };
    expect(text(view(flat), "stats-week")).toBe("+0");
    expect(text(view(stats), "stats-month")).toBe("+25");
  });

  it("states how many computers updated to the newest version that has updates, naming it, as a smaller second figure under the new installs", () => {
    const busy = { ...stats, versions: [{ version: "v1.7.0", mac: 0, windows: 0, installs: 2 }, { version: "v1.6.0", mac: 1100, windows: 200, installs: 4 }, { version: "v1.5.0", mac: 3000, windows: 0, installs: 7 }] };
    const html = view(busy);
    expect(text(html, "stats-usage-latest")).toBe("1.300");
    expect(html).toContain("equipos se actualizaron a la v1.6.0");
    expect(view(busy, "en")).toContain("computers updated to v1.6.0");
    expect(html.indexOf('data-testid="stats-total"')).toBeLessThan(html.indexOf('data-testid="stats-usage-latest"'));
  });

  it("reads singular when a single computer updated, so the figure never says 1 computers", () => {
    const one = { ...stats, versions: [{ version: "v1.6.0", mac: 1, windows: 0, installs: 4 }] };
    expect(view(one)).toContain("equipo se actualizó a la v1.6.0");
    expect(view(one, "en")).toContain("computer updated to v1.6.0");
  });

  it("leaves the second figure out before any version has been updated to, instead of showing zero computers", () => {
    const fresh = { ...stats, usage: [], versions: [{ version: "v1.6.0", mac: 0, windows: 0, installs: 4 }] };
    const html = view(fresh);
    expect(html).not.toContain("stats-usage-latest");
    expect(html).not.toContain("NaN");
    expect(html).toContain('data-testid="stats-usage"');
    const usage = html.slice(html.indexOf('data-testid="stats-usage"'), html.indexOf('data-testid="stats-versions"'));
    expect(usage).not.toContain("<svg");
  });

  it("shows no Linux figure, which was mostly automatic fetches", () => {
    expect(view(stats)).not.toContain("stats-linux");
  });

  it("groups thousands in every figure, since Spanish leaves four-digit numbers ungrouped and they read as a year", () => {
    const big = { ...stats, days: [{ date: "2026-11-01", mac: 1200, windows: 0 }] };
    expect(text(view(big), "stats-mac")).toBe("1.200");
  });

  it("says from which day the history stops being a reconstruction, so nobody reads the estimate as measured", () => {
    expect(text(view(stats), "stats-measured-since")).toContain("1 de noviembre");
    expect(text(view(stats, "en"), "stats-measured-since")).toContain("November 1");
  });

  it("lists each version with the computers that updated and the new installs, newest first", () => {
    const html = view(stats);
    expect(html.indexOf("v1.6.0")).toBeLessThan(html.indexOf("v1.5.0"));
    expect(text(html, "stats-version-mac-v1.5.0")).toBe("3");
    expect(text(html, "stats-version-windows-v1.6.0")).toBe("2");
    expect(text(html, "stats-version-installs-v1.6.0")).toBe("+4");
  });

  it("puts each version's new installs right after it and its updates after that, under one row of headings, so the figure that means new people is read first", () => {
    const labels = { es: ["Versión", "Instalaciones nuevas", "Actualizaciones"], en: ["Version", "New installs", "Updates"] } as const;
    for (const lang of LANGS) {
      const html = view(stats, lang);
      const head = html.slice(html.indexOf("<thead"), html.indexOf("</thead>"));
      expect(head.match(/<tr/g), lang).toHaveLength(1);
      expect([...head.matchAll(/<th[^>]*>([^<]*)<\/th>/g)].map((m) => m[1]), lang).toEqual(labels[lang]);
      const row = html.slice(html.indexOf('data-testid="stats-version-installs-v1.6.0"') - 400, html.indexOf("</tr>", html.indexOf('data-testid="stats-version-installs-v1.6.0"')));
      expect(row.indexOf("stats-version-installs-v1.6.0"), lang).toBeLessThan(row.indexOf("stats-version-mac-v1.6.0"));
    }
  });

  it("leaves out how many hours each version was the newest, a figure that told a visitor nothing", () => {
    for (const lang of LANGS) {
      const html = view(stats, lang);
      expect(html, lang).not.toContain("stats-version-hours");
      expect(html.toLowerCase(), lang).not.toMatch(lang === "es" ? /horas/ : /hours/);
    }
  });

  it("draws the computers that use Cuts each week apart from the new installs, so the two are never read as one", () => {
    const html = view(stats);
    expect(html).toContain('data-testid="stats-usage"');
    expect(html).toContain('data-testid="stats-weekly"');
  });

  it("dims the weeks that hold fewer days and says so in their tooltip, so a short first or current week is not read as a drop", () => {
    const html = view(stats);
    const weekly = html.slice(html.indexOf('data-testid="stats-weekly"'), html.indexOf('data-testid="stats-usage"'));
    const bars = [...weekly.matchAll(/<g[^>]*data-partial="true"[^>]*>(.*?)<\/g>/g)];
    expect(bars).toHaveLength(1);
    expect(bars[0][0]).toContain("opacity-40");
    expect(bars[0][1]).toContain("19 de octubre: 5 · semana incompleta");
    expect(weekly.match(/semana incompleta/g)).toHaveLength(2);
    expect(view(stats, "en")).toContain("October 19: 5 · partial week");
  });

  it("explains the dimmed bars in the legend only when there is one, in every language", () => {
    for (const lang of LANGS) {
      const html = view(stats, lang);
      expect(text(html, "stats-weekly-partial"), lang).toBe(content[lang].stats.partialWeek);
    }
    expect(content.es.stats.partialWeek).toBe("Semana incompleta");
    expect(content.en.stats.partialWeek).toBe("Partial week");
    const full = { ...stats, days: [{ date: "2026-10-19", mac: 1, windows: 0 }, { date: "2026-10-25", mac: 3, windows: 1 }] };
    expect(view(full)).not.toContain("stats-weekly-partial");
    expect(view(full)).not.toContain("data-partial");
  });

  it("leaves the usage chart undimmed, since it is counted by release week and not by day", () => {
    const html = view(stats);
    const usage = html.slice(html.indexOf('data-testid="stats-usage"'), html.indexOf('data-testid="stats-versions"'));
    expect(usage).not.toContain("data-partial");
    expect(usage).not.toContain("semana incompleta");
  });

  it("links the stats page from the footer of every page in both languages", () => {
    for (const lang of LANGS) {
      const html = renderToStaticMarkup(
        <Page c={content[lang]} current="home">
          {null}
        </Page>,
      );
      expect(html, lang).toContain(`href="${content[lang].routes.stats}"`);
    }
  });

  describe("with the App Store days", () => {
    const withStore: Stats = {
      ...stats,
      store: [
        { date: "2026-10-31", mac: 2, ios: 6 },
        { date: "2026-11-01", mac: 0, ios: 1 },
      ],
    };

    it("adds iPhone to the headline and the Mac App Store to Mac, since they are new people too", () => {
      const html = view(withStore);
      expect(text(html, "stats-total")).toBe("43");
      expect(text(html, "stats-mac")).toBe("24");
      expect(text(html, "stats-ios")).toBe("7");
      expect(html.indexOf('data-testid="stats-windows"')).toBeLessThan(html.indexOf('data-testid="stats-ios"'));
      expect(html.indexOf('data-testid="stats-ios"')).toBeLessThan(html.indexOf('data-testid="stats-weekly"'));
    });

    it("draws iPhone as its own segment of the weekly installs with its legend, so the chart adds up to the headline", () => {
      for (const lang of LANGS) {
        const weekly = view(withStore, lang).split('data-testid="stats-weekly"')[1].split('data-testid="stats-usage"')[0];
        expect(weekly, lang).toContain('data-testid="stats-bar-ios"');
        expect(weekly, lang).toContain('data-testid="stats-legend-ios"');
      }
    });

    it("keeps iPhone out of the computers using Cuts, which only GitHub updates can tell", () => {
      const usage = view(withStore).split('data-testid="stats-usage"')[1].split('data-testid="stats-versions"')[0];
      expect(usage).not.toContain("stats-bar-ios");
      expect(usage).not.toContain("stats-legend-ios");
    });

    it("shows no iPhone figure for a history stored before the App Store was counted, instead of a zero nobody measured", () => {
      const html = view(stats);
      expect(text(html, "stats-total")).toBe("34");
      expect(html).not.toContain("stats-ios");
      expect(html).not.toContain("stats-bar-ios");
      expect(html).not.toContain("stats-legend-ios");
    });

    it("still dates the measured history from GitHub's snapshots, which the App Store days do not change", () => {
      expect(text(view(withStore), "stats-measured-since")).toBe(text(view(stats), "stats-measured-since"));
    });
  });
});
