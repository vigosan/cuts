import { generateKeyPairSync, verify } from "node:crypto";
import { gzipSync } from "node:zlib";
import { afterEach, describe, expect, it, vi } from "vitest";
import { appleReport, appleToken, CUTS_APPLE_ID, type Report, storeDays, storeUnits } from "./app-store";

const HEADER = [
  "Provider",
  "Provider Country",
  "SKU",
  "Developer",
  "Title",
  "Version",
  "Product Type Identifier",
  "Units",
  "Developer Proceeds",
  "Begin Date",
  "End Date",
  "Customer Currency",
  "Country Code",
  "Currency of Proceeds",
  "Apple Identifier",
  "Customer Price",
];

type Row = [appleId: string, type: string, units: number];

const report = (rows: Row[]) =>
  [HEADER, ...rows.map(([appleId, type, units]) => ["APPLE", "US", "sku", "Dev", "App", "1.9", type, String(units), "0", "12/05/2026", "12/05/2026", "EUR", "ES", "EUR", appleId, "0"])]
    .map((cells) => cells.join("\t"))
    .join("\n");

describe("storeUnits", () => {
  it("adds up the first downloads of every country row, iPhone and Mac apart, since Apple lists one row per country", () => {
    const text = report([
      [CUTS_APPLE_ID, "1", 3],
      [CUTS_APPLE_ID, "1F", 1],
      [CUTS_APPLE_ID, "1F", 1],
      [CUTS_APPLE_ID, "F1", 1],
    ]);
    expect(storeUnits(text)).toEqual({ mac: 1, ios: 5 });
  });

  it("leaves out updates and re-downloads, since neither is a new person", () => {
    const text = report(["7", "7F", "F7", "3", "3F"].map((type): Row => [CUTS_APPLE_ID, type, 9]));
    expect(storeUnits(text)).toEqual({ mac: 0, ios: 0 });
  });

  it("leaves out the other apps of the same vendor, which share the report", () => {
    expect(storeUnits(report([["6773637633", "1F", 8]]))).toEqual({ mac: 0, ios: 0 });
  });

  it("takes a refund off the day and never lets it go below zero, since a negative install means nothing", () => {
    expect(
      storeUnits(
        report([
          [CUTS_APPLE_ID, "1F", 2],
          [CUTS_APPLE_ID, "1F", -1],
        ]),
      ),
    ).toEqual({ mac: 0, ios: 1 });
    expect(storeUnits(report([[CUTS_APPLE_ID, "1F", -1]]))).toEqual({ mac: 0, ios: 0 });
  });

  it("reads a report with no rows as a day with no installs, since Apple sends the header alone when only other products sold", () => {
    expect(storeUnits(report([]))).toEqual({ mac: 0, ios: 0 });
  });

  it("fails on a report without the columns it reads, since counting nothing would store a zero nobody measured", () => {
    expect(() => storeUnits("<html>Service unavailable</html>")).toThrow(/Apple Identifier/);
    expect(() => storeUnits(["Apple Identifier", "Units"].join("\t"))).toThrow(/Product Type Identifier/);
  });
});

describe("storeDays", () => {
  const ok = (ios: number): Report => ({ status: "ok", text: report([[CUTS_APPLE_ID, "1F", ios]]) });

  function asking(answers: Record<string, Report>) {
    const asked: string[] = [];
    const ask = async (date: string) => {
      asked.push(date);
      return answers[date] ?? ok(1);
    };
    return { asked, ask };
  }

  it("starts from the day the App Store began to count and stops at yesterday, since today's report does not exist yet", async () => {
    const { asked, ask } = asking({});
    const days = await storeDays([], "2026-11-04", ask);
    expect(asked).toEqual(["2026-11-01", "2026-11-02", "2026-11-03"]);
    expect(days).toEqual([
      { date: "2026-11-01", mac: 0, ios: 1 },
      { date: "2026-11-02", mac: 0, ios: 1 },
      { date: "2026-11-03", mac: 0, ios: 1 },
    ]);
  });

  it("asks again for the last two days stored and then for the new ones, since Apple can publish a day before every region is in", async () => {
    const previous = [
      { date: "2026-11-01", mac: 1, ios: 2 },
      { date: "2026-11-02", mac: 0, ios: 3 },
      { date: "2026-11-03", mac: 0, ios: 0 },
    ];
    const { asked, ask } = asking({ "2026-11-03": ok(6) });
    const days = await storeDays(previous, "2026-11-06", ask);
    expect(asked).toEqual(["2026-11-02", "2026-11-03", "2026-11-04", "2026-11-05"]);
    expect(days).toEqual([
      { date: "2026-11-01", mac: 1, ios: 2 },
      { date: "2026-11-02", mac: 0, ios: 1 },
      { date: "2026-11-03", mac: 0, ios: 6 },
      { date: "2026-11-04", mac: 0, ios: 1 },
      { date: "2026-11-05", mac: 0, ios: 1 },
    ]);
  });

  it("fails when a day older than three days is still not published, since a history stuck on one date would look healthy forever", async () => {
    const { ask } = asking({ "2026-11-02": { status: "pending" } });
    await expect(storeDays([], "2026-11-10", ask)).rejects.toThrow(/2026-11-02/);
  });

  it("stores a day Apple says had no sales as zero and keeps going, so one quiet day does not stall the history", async () => {
    const { asked, ask } = asking({ "2026-11-02": { status: "none" } });
    const days = await storeDays([], "2026-11-04", ask);
    expect(asked).toHaveLength(3);
    expect(days[1]).toEqual({ date: "2026-11-02", mac: 0, ios: 0 });
  });

  it("stops at a day Apple has not published yet, since storing it as zero would lose its installs for good", async () => {
    const { asked, ask } = asking({ "2026-11-02": { status: "pending" } });
    const days = await storeDays([], "2026-11-04", ask);
    expect(asked).toEqual(["2026-11-01", "2026-11-02"]);
    expect(days).toEqual([{ date: "2026-11-01", mac: 0, ios: 1 }]);
  });

  it("fails when Apple fails, so a broken key shows as a failed run instead of a flat line", async () => {
    await expect(storeDays([], "2026-11-04", () => Promise.reject(new Error("403")))).rejects.toThrow("403");
  });

  it("keeps what is stored when Apple has nothing newer, since the workflow runs every hour and most runs bring no new day", async () => {
    const previous = [
      { date: "2026-11-02", mac: 0, ios: 2 },
      { date: "2026-11-03", mac: 0, ios: 1 },
    ];
    const { ask } = asking({ "2026-11-02": ok(2), "2026-11-03": { status: "pending" } });
    expect(await storeDays(previous, "2026-11-04", ask)).toEqual(previous);
  });
});

describe("appleReport", () => {
  afterEach(() => vi.unstubAllGlobals());

  const answer = (status: number, body: BodyInit) => {
    const fetched = vi.fn(async (_url: string | URL, _init?: RequestInit) => new Response(body, { status }));
    vi.stubGlobal("fetch", fetched);
    return fetched;
  };
  const error = (detail: string) => JSON.stringify({ errors: [{ status: "404", code: "NOT_FOUND", detail }] });

  it("asks Apple for the daily sales summary of that vendor and date and unzips it, since that is the only report with first downloads per app", async () => {
    const fetched = answer(200, gzipSync("a\tb"));
    expect(await appleReport("2026-11-02", "81234567", "token")).toEqual({ status: "ok", text: "a\tb" });
    const url = new URL(String(fetched.mock.calls[0][0]));
    expect(url.origin + url.pathname).toBe("https://api.appstoreconnect.apple.com/v1/salesReports");
    expect(Object.fromEntries(url.searchParams)).toEqual({
      "filter[frequency]": "DAILY",
      "filter[reportType]": "SALES",
      "filter[reportSubType]": "SUMMARY",
      "filter[vendorNumber]": "81234567",
      "filter[reportDate]": "2026-11-02",
    });
    expect(new Headers(fetched.mock.calls[0][1]?.headers).get("authorization")).toBe("Bearer token");
  });

  it("tells a day without sales from a day not published yet, since only the first one is really zero", async () => {
    answer(404, error("There were no sales for the date specified."));
    expect(await appleReport("2026-11-02", "81234567", "token")).toEqual({ status: "none" });
    answer(404, error("Report is not available yet. Daily reports for the Americas are available by 5 am Pacific Time."));
    expect(await appleReport("2026-11-02", "81234567", "token")).toEqual({ status: "pending" });
  });

  it("fails with Apple's status and answer on anything else, so the run log says why", async () => {
    answer(403, JSON.stringify({ errors: [{ detail: "The API key in use does not allow this request" }] }));
    await expect(appleReport("2026-11-02", "81234567", "token")).rejects.toThrow(/403[\s\S]*does not allow/);
    answer(404, error("Something else"));
    await expect(appleReport("2026-11-02", "81234567", "token")).rejects.toThrow(/404/);
  });
});

describe("appleToken", () => {
  it("signs a short-lived token for that key and issuer, since Apple rejects any request without one", () => {
    const { privateKey, publicKey } = generateKeyPairSync("ec", { namedCurve: "P-256" });
    const pem = privateKey.export({ type: "pkcs8", format: "pem" }).toString();
    const [head, claims, signature] = appleToken("KEYID12345", "issuer-id", pem, 1_800_000_000).split(".");
    expect(JSON.parse(Buffer.from(head, "base64url").toString())).toEqual({ alg: "ES256", kid: "KEYID12345", typ: "JWT" });
    expect(JSON.parse(Buffer.from(claims, "base64url").toString())).toEqual({ iss: "issuer-id", iat: 1_800_000_000, exp: 1_800_000_600, aud: "appstoreconnect-v1" });
    expect(verify("sha256", Buffer.from(`${head}.${claims}`), { key: publicKey, dsaEncoding: "ieee-p1363" }, Buffer.from(signature, "base64url"))).toBe(true);
  });
});
