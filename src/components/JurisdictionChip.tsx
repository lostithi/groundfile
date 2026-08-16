import type { Jurisdiction } from "../types";

export function JurisdictionChip({ value }: { value: Jurisdiction }) {
  if (value === "Both") {
    return (
      <>
        <span className="chip uk">UK</span>
        <span className="chip intl">International</span>
      </>
    );
  }
  return (
    <span className={`chip ${value === "UK" ? "uk" : "intl"}`}>{value}</span>
  );
}
