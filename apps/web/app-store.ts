import { createPrivateKey, sign } from "node:crypto";
import { gunzipSync } from "node:zlib";
import type { StoreDay } from "./stats.ts";

export const CUTS_APPLE_ID = "6826686848";

export const STORE_SINCE = "2026-11-01";

export type Report = { status: "ok"; text: string } | { status: "none" } | { status: "pending" };

const DAY_MS = 86_400_000;

const IOS = ["1", "1F"];
const MAC = ["F1"];

export function storeUnits(report: string): { mac: number; ios: number } {
  const [header, ...rows] = report
    .trim()
    .split("\n")
    .map((line) => line.split("\t").map((cell) => cell.trim()));
  const column = (name: string) => {
    const index = header.indexOf(name);
    if (index < 0) throw new Error(`Apple sales report has no ${name} column`);
    return index;
  };
  const app = column("Apple Identifier");
  const type = column("Product Type Identifier");
  const units = column("Units");
  const sum = (types: string[]) =>
    Math.max(
      0,
      rows.filter((r) => r[app] === CUTS_APPLE_ID && types.includes(r[type])).reduce((total, r) => total + Number(r[units]), 0),
    );
  return { mac: sum(MAC), ios: sum(IOS) };
}

export async function storeDays(previous: StoreDay[], today: string, report: (date: string) => Promise<Report>): Promise<StoreDay[]> {
  const days = new Map(previous.map((day) => [day.date, day]));
  const last = previous.at(-1);
  const since = Date.parse(STORE_SINCE);
  const end = Date.parse(today);
  for (let ms = last ? Math.max(since, Date.parse(last.date) - DAY_MS) : since; ms < end; ms += DAY_MS) {
    const date = new Date(ms).toISOString().slice(0, 10);
    const answer = await report(date);
    if (answer.status === "pending") {
      if (end - ms > 3 * DAY_MS) throw new Error(`Apple sales report for ${date} is still not published`);
      break;
    }
    days.set(date, { date, ...(answer.status === "ok" ? storeUnits(answer.text) : { mac: 0, ios: 0 }) });
  }
  return [...days.values()];
}

export function appleToken(keyId: string, issuerId: string, privateKey: string, now: number): string {
  const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString("base64url");
  const unsigned = `${encode({ alg: "ES256", kid: keyId, typ: "JWT" })}.${encode({ iss: issuerId, iat: now, exp: now + 600, aud: "appstoreconnect-v1" })}`;
  const signature = sign("sha256", Buffer.from(unsigned), { key: createPrivateKey(privateKey), dsaEncoding: "ieee-p1363" });
  return `${unsigned}.${signature.toString("base64url")}`;
}

export async function appleReport(date: string, vendor: string, token: string): Promise<Report> {
  const query = new URLSearchParams({
    "filter[frequency]": "DAILY",
    "filter[reportType]": "SALES",
    "filter[reportSubType]": "SUMMARY",
    "filter[vendorNumber]": vendor,
    "filter[reportDate]": date,
  });
  const response = await fetch(`https://api.appstoreconnect.apple.com/v1/salesReports?${query}`, {
    headers: { Authorization: `Bearer ${token}`, Accept: "application/a-gzip" },
  });
  if (response.ok) return { status: "ok", text: gunzipSync(Buffer.from(await response.arrayBuffer())).toString() };
  const body = await response.text();
  if (response.status === 404 && /no sales/i.test(body)) return { status: "none" };
  if (response.status === 404 && /not available yet/i.test(body)) return { status: "pending" };
  throw new Error(`Apple sales report for ${date} failed: ${response.status} ${body}`);
}
