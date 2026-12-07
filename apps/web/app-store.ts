export const CUTS_APPLE_ID = "6826686848";

const IOS = ["1", "1F"];
const MAC = ["F1"];

export function storeUnits(report: string): { mac: number; ios: number } {
  const [header, ...rows] = report
    .trim()
    .split("\n")
    .map((line) => line.split("\t").map((cell) => cell.trim()));
  const app = header.indexOf("Apple Identifier");
  const type = header.indexOf("Product Type Identifier");
  const units = header.indexOf("Units");
  const sum = (types: string[]) =>
    Math.max(
      0,
      rows.filter((r) => r[app] === CUTS_APPLE_ID && types.includes(r[type])).reduce((total, r) => total + Number(r[units]), 0),
    );
  return { mac: sum(MAC), ios: sum(IOS) };
}
