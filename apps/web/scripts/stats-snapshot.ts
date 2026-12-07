import { readFile, writeFile } from "node:fs/promises";
import { appleReport, appleToken, storeDays } from "../app-store.ts";
import { recordSnapshot, type Stats, type StatsRelease, type StoreDay } from "../stats.ts";

const path = process.argv[2];
if (!path) {
  console.error("Usage: node scripts/stats-snapshot.ts <stats.json>");
  process.exit(1);
}

async function readPrevious(): Promise<Stats | null> {
  try {
    return JSON.parse(await readFile(path, "utf8")) as Stats;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}

async function fetchReleases(): Promise<StatsRelease[]> {
  const token = process.env.GITHUB_TOKEN;
  const releases: StatsRelease[] = [];
  for (let page = 1; ; page++) {
    const response = await fetch(`https://api.github.com/repos/vigosan/cuts-releases/releases?per_page=100&page=${page}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!response.ok) throw new Error(`GitHub releases request failed: ${response.status} ${await response.text()}`);
    const batch = (await response.json()) as StatsRelease[];
    releases.push(...batch);
    if (batch.length < 100) return releases;
  }
}

async function fetchStore(previous: StoreDay[], today: string): Promise<StoreDay[]> {
  const names = ["ASC_KEY_ID", "ASC_ISSUER_ID", "ASC_PRIVATE_KEY", "ASC_VENDOR_NUMBER"];
  const missing = names.filter((name) => !process.env[name]);
  if (missing.length > 0) throw new Error(`Missing App Store Connect variables: ${missing.join(", ")}`);
  const [keyId, issuerId, privateKey, vendor] = names.map((name) => process.env[name] as string);
  const token = appleToken(keyId, issuerId, privateKey, Math.floor(Date.now() / 1000));
  return storeDays(previous, today, (date) => appleReport(date, vendor, token));
}

const now = new Date().toISOString();
const previous = await readPrevious();
const stored = previous?.store ?? [];
const store = await fetchStore(stored, now.slice(0, 10)).catch((error: unknown) => error);
await writeFile(path, `${JSON.stringify(recordSnapshot(previous, await fetchReleases(), now, Array.isArray(store) ? store : stored))}\n`);
if (!Array.isArray(store)) throw store;
