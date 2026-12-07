import type { Content, Lang } from "@/content";
import { fetchStats, installDays, installsInLast, partialWeeks, type Stats as StatsData, totalInstalls, type Week, weeklyInstalls } from "@/stats";
import { Page } from "./Page";

const heading = "text-2xl font-semibold tracking-tight text-balance text-gray-900 dark:text-gray-50";
const axis = "fill-gray-400 font-mono text-[22px] sm:text-[11px] dark:fill-gray-500";
const grid = "stroke-gray-200 dark:stroke-gray-800";

const W = 720;
const LEFT = 52;
const RIGHT = 12;
const TOP = 12;
const BOTTOM = 36;

function niceMax(value: number): number {
  const step = 10 ** Math.floor(Math.log10(Math.max(value, 1)));
  const nice = [1, 2, 2.5, 5, 10].map((m) => m * step).find((n) => n * 4 >= value) ?? step * 10;
  return nice * 4;
}

const ticks = (max: number) => [0, 1, 2, 3, 4].map((i) => (max / 4) * i);

export function formatter(lang: Lang) {
  const number = new Intl.NumberFormat(lang, { useGrouping: "always" } as unknown as Intl.NumberFormatOptions);
  return {
    number: (n: number) => number.format(n),
    month: (date: string) => new Date(date).toLocaleDateString(lang, { month: "short", timeZone: "UTC" }),
    day: (date: string) => new Date(date).toLocaleDateString(lang, { day: "numeric", month: "long", timeZone: "UTC" }),
  };
}

type Format = ReturnType<typeof formatter>;

function Grid({ max, y, format }: { max: number; y: (v: number) => number; format: Format }) {
  return ticks(max).map((v) => (
    <g key={v}>
      <line x1={LEFT} x2={W - RIGHT} y1={y(v)} y2={y(v)} className={grid} />
      <text x={LEFT - 8} y={y(v) + 4} textAnchor="end" className={axis}>
        {format.number(v)}
      </text>
    </g>
  ));
}

function WeeklyBars({
  weeks,
  label,
  format,
  quiet = false,
  partial = [],
  partialNote = "",
}: {
  weeks: Week[];
  label: string;
  format: Format;
  quiet?: boolean;
  partial?: string[];
  partialNote?: string;
}) {
  const fills = quiet
    ? ["fill-gray-400 dark:fill-gray-500", "fill-gray-300 dark:fill-gray-600"]
    : ["fill-gray-800 dark:fill-gray-100", "fill-gray-800/45 dark:fill-gray-100/45", "fill-gray-800/20 dark:fill-gray-100/20"];
  const H = 180;
  const max = niceMax(Math.max(...weeks.map((w) => w.mac + w.windows + (w.ios ?? 0))));
  const band = (W - LEFT - RIGHT) / weeks.length;
  const y = (v: number) => TOP + (1 - v / max) * (H - TOP - BOTTOM);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full overflow-visible" role="img" aria-label={label}>
      <Grid max={max} y={y} format={format} />
      {weeks.map((w, i) => {
        const isPartial = partial.includes(w.week);
        const note = isPartial ? ` · ${partialNote}` : "";
        return (
          <g key={w.week}>
            <g data-partial={isPartial ? "true" : undefined} className={isPartial ? "opacity-40" : undefined}>
              <rect x={LEFT + i * band + band * 0.15} y={y(w.mac)} width={band * 0.7} height={y(0) - y(w.mac)} className={fills[0]}>
                <title>{`${format.day(w.week)}: ${format.number(w.mac)}${note}`}</title>
              </rect>
              <rect x={LEFT + i * band + band * 0.15} y={y(w.mac + w.windows)} width={band * 0.7} height={y(w.mac) - y(w.mac + w.windows)} className={fills[1]}>
                <title>{`${format.day(w.week)}: ${format.number(w.windows)}${note}`}</title>
              </rect>
              {w.ios !== undefined && (
                <rect
                  data-testid="stats-bar-ios"
                  x={LEFT + i * band + band * 0.15}
                  y={y(w.mac + w.windows + w.ios)}
                  width={band * 0.7}
                  height={y(w.mac + w.windows) - y(w.mac + w.windows + w.ios)}
                  className={fills[2]}
                >
                  <title>{`${format.day(w.week)}: ${format.number(w.ios)}${note}`}</title>
                </rect>
              )}
            </g>
            {(i === 0 || w.week.slice(0, 7) !== weeks[i - 1].week.slice(0, 7)) && (
              <text x={LEFT + i * band + band / 2} y={H - 6} textAnchor="middle" className={axis}>
                {format.month(w.week)}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

function Legend({ c, quiet = false, partial = false, ios = false }: { c: Content; quiet?: boolean; partial?: boolean; ios?: boolean }) {
  const dots = quiet ? ["bg-gray-400 dark:bg-gray-500", "bg-gray-300 dark:bg-gray-600"] : ["bg-gray-800 dark:bg-gray-100", "bg-gray-800/45 dark:bg-gray-100/45"];
  return (
    <p className="flex gap-5 text-xs text-gray-500">
      <span className="flex items-center gap-1.5">
        <span className={`size-2 rounded-full ${dots[0]}`} />
        {c.stats.mac}
      </span>
      <span className="flex items-center gap-1.5">
        <span className={`size-2 rounded-full ${dots[1]}`} />
        {c.stats.windows}
      </span>
      {ios && (
        <span data-testid="stats-legend-ios" className="flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-gray-800/20 dark:bg-gray-100/20" />
          {c.stats.ios}
        </span>
      )}
      {partial && (
        <span className="flex items-center gap-1.5">
          <span className={`size-2 rounded-full opacity-40 ${dots[0]}`} />
          <span data-testid="stats-weekly-partial">{c.stats.partialWeek}</span>
        </span>
      )}
    </p>
  );
}

export function StatsView({ c, stats }: { c: Content; stats: StatsData }) {
  const format = formatter(c.lang);
  const days = installDays(stats);
  const partial = partialWeeks(days);
  const latest = days[days.length - 1];
  const measuredSince = stats.days.find((d) => !d.estimated)?.date ?? latest.date;
  const updated = stats.versions.find((v) => v.mac + v.windows > 0);
  const updatedCount = updated ? updated.mac + updated.windows : 0;
  const usageFigure = new Intl.PluralRules(c.lang).select(updatedCount) === "one" ? c.stats.usageFigure.one : c.stats.usageFigure.other;
  return (
    <>
      <section className="flex flex-col gap-3">
        <p data-testid="stats-total-label" className="text-pretty">
          {c.stats.total.replace("{date}", format.day(days[0].date))}
        </p>
        <p data-testid="stats-total" className="text-6xl font-semibold tracking-tight tabular-nums text-gray-900 sm:text-7xl dark:text-gray-50">
          {format.number(totalInstalls({ ...stats, days }))}
        </p>
        <p className="text-sm text-gray-500">
          <span data-testid="stats-mac" className="tabular-nums text-gray-900 dark:text-gray-50">
            {format.number(latest.mac)}
          </span>{" "}
          {c.stats.mac}
          <span aria-hidden className="mx-1.5 text-gray-300 dark:text-gray-700">
            ·
          </span>
          <span data-testid="stats-windows" className="tabular-nums text-gray-900 dark:text-gray-50">
            {format.number(latest.windows)}
          </span>{" "}
          {c.stats.windows}
          {latest.ios !== undefined && (
            <>
              <span aria-hidden className="mx-1.5 text-gray-300 dark:text-gray-700">
                ·
              </span>
              <span data-testid="stats-ios" className="tabular-nums text-gray-900 dark:text-gray-50">
                {format.number(latest.ios)}
              </span>{" "}
              {c.stats.ios}
            </>
          )}
        </p>
        <div className="mt-5 flex flex-wrap gap-x-8 gap-y-2 text-sm">
          <span>
            <b data-testid="stats-week" className="font-mono text-xl font-semibold tabular-nums text-gray-900 dark:text-gray-50">
              +{format.number(installsInLast(days, 7))}
            </b>{" "}
            {c.stats.lastWeek}
          </span>
          <span>
            <b data-testid="stats-month" className="font-mono text-xl font-semibold tabular-nums text-gray-900 dark:text-gray-50">
              +{format.number(installsInLast(days, 30))}
            </b>{" "}
            {c.stats.lastMonth}
          </span>
        </div>
      </section>

      <article data-testid="stats-weekly" className="flex flex-col gap-6">
        <h2 className={heading}>{c.stats.weeklyTitle}</h2>
        <WeeklyBars weeks={weeklyInstalls(days)} label={c.stats.weeklyTitle} format={format} partial={partial} partialNote={c.stats.partialWeek.toLowerCase()} />
        <Legend c={c} partial={partial.length > 0} ios={latest.ios !== undefined} />
      </article>

      <article data-testid="stats-usage" className="flex flex-col gap-6">
        <h2 className={heading}>{c.stats.usageTitle}</h2>
        {updated && (
          <p className="flex flex-wrap items-baseline gap-x-2">
            <span data-testid="stats-usage-latest" className="text-3xl font-semibold tracking-tight tabular-nums text-gray-900 dark:text-gray-50">
              {format.number(updatedCount)}
            </span>
            <span className="text-sm">{usageFigure.replace("{version}", updated.version)}</span>
          </p>
        )}
        <p className="max-w-2xl text-pretty">{c.stats.usageText}</p>
        {stats.usage.length > 0 && (
          <>
            <WeeklyBars weeks={stats.usage} label={c.stats.usageTitle} format={format} quiet />
            <Legend c={c} quiet />
          </>
        )}
      </article>

      <article data-testid="stats-versions" className="flex flex-col gap-6">
        <h2 className={heading}>{c.stats.versionsTitle}</h2>
        <p className="max-w-2xl text-pretty">{c.stats.versionsText}</p>
        <table className="w-full max-w-lg text-sm tabular-nums">
          <thead>
            <tr className="text-xs text-gray-500">
              <th className="pb-2 text-left font-medium">{c.stats.versionsVersion}</th>
              <th className="pb-2 pl-6 text-right font-medium">{c.stats.versionsInstalls}</th>
              <th className="pb-2 pl-6 text-right font-medium">{c.stats.versionsUpdates}</th>
            </tr>
          </thead>
          <tbody>
            {stats.versions.map((v) => (
              <tr key={v.version} className="border-t border-gray-200 dark:border-gray-800">
                <th className="py-2.5 text-left font-mono text-xs font-normal text-gray-800 dark:text-gray-100">{v.version}</th>
                <td
                  data-testid={`stats-version-installs-${v.version}`}
                  className={`py-2.5 pl-6 text-right font-mono ${v.installs > 0 ? "font-semibold text-gray-900 dark:text-gray-50" : "text-gray-400 dark:text-gray-600"}`}
                >
                  +{format.number(v.installs)}
                </td>
                <td className="py-2.5 pl-6 text-right text-xs text-gray-500">
                  <span data-testid={`stats-version-mac-${v.version}`} className="font-mono text-gray-700 dark:text-gray-300">
                    {format.number(v.mac)}
                  </span>{" "}
                  {c.stats.mac}
                  <span aria-hidden className="mx-1.5 text-gray-300 dark:text-gray-700">
                    ·
                  </span>
                  <span data-testid={`stats-version-windows-${v.version}`} className="font-mono text-gray-700 dark:text-gray-300">
                    {format.number(v.windows)}
                  </span>{" "}
                  {c.stats.windows}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </article>

      <article className="flex flex-col gap-6">
        <h2 className={heading}>{c.stats.howTitle}</h2>
        <ul className="flex flex-col gap-3 leading-relaxed">
          {[...c.stats.how, c.stats.measuredSince.replace("{date}", format.day(measuredSince))].map((item, index) => (
            <li key={item} className="sm:grid sm:grid-cols-[2.5rem_1fr]">
              <span className="hidden font-mono text-xs leading-7 tabular-nums text-gray-400 sm:inline dark:text-gray-600">{String(index + 1).padStart(2, "0")}</span>
              <span data-testid={index === c.stats.how.length ? "stats-measured-since" : undefined}>{item}</span>
            </li>
          ))}
        </ul>
      </article>
    </>
  );
}

export async function Stats({ c }: { c: Content }) {
  const stats = await fetchStats();

  return (
    <Page c={c} current="stats">
      <section className="flex flex-col gap-5">
        <h1 className="max-w-2xl text-4xl font-semibold tracking-tight text-balance text-gray-900 sm:text-5xl dark:text-gray-50">{c.stats.title}</h1>
        <p className="max-w-xl text-lg text-pretty">{c.stats.lede}</p>
      </section>
      {stats ? <StatsView c={c} stats={stats} /> : <p data-testid="stats-error">{c.stats.error}</p>}
    </Page>
  );
}
