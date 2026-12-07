import { describe, expect, it } from "vitest";
import { CUTS_APPLE_ID, storeUnits } from "./app-store";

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

  it("reads a report with no rows as a day with no installs", () => {
    expect(storeUnits(report([]))).toEqual({ mac: 0, ios: 0 });
  });
});
