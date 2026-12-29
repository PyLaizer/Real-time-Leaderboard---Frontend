import { describe, expect, it } from "vitest";
import {
  formatUtcRangeHeading,
  getUtcDateRangeDays,
  isValidUtcDateString,
  MAX_REPORT_RANGE_DAYS,
  shiftUtcDateString,
  validateReportDateRange,
} from "@/lib/date-range";

describe("UTC date range utilities", () => {
  it("validates real UTC YYYY-MM-DD calendar dates", () => {
    expect(isValidUtcDateString("2026-12-28")).toBe(true);
    expect(isValidUtcDateString("2024-02-29")).toBe(true); // leap year
    expect(isValidUtcDateString("2026-02-29")).toBe(false); // non-leap year
    expect(isValidUtcDateString("2026-13-01")).toBe(false);
    expect(isValidUtcDateString("12/28/2026")).toBe(false);
  });

  it("shifts UTC dates across month and year boundaries", () => {
    expect(shiftUtcDateString("2026-01-03", -6)).toBe("2025-12-28");
    expect(shiftUtcDateString("2026-12-28", 5)).toBe("2027-01-02");
  });

  it("computes inclusive day counts", () => {
    expect(getUtcDateRangeDays("2026-12-22", "2026-12-28")).toBe(7);
    expect(getUtcDateRangeDays("2026-12-28", "2026-12-28")).toBe(1);
    expect(getUtcDateRangeDays("bad", "2026-12-28")).toBeNull();
  });

  it("enforces from <= to and max 366-day range limit", () => {
    expect(validateReportDateRange("2026-12-22", "2026-12-28")).toBeNull();
    expect(validateReportDateRange("2026-01-01", "2027-01-01")).toBeNull(); // 366 days inclusive
    expect(validateReportDateRange("2026-01-01", "2027-01-02")).toContain(
      String(MAX_REPORT_RANGE_DAYS),
    );
    expect(validateReportDateRange("2026-12-29", "2026-12-28")).toBe(
      "Start date must be on or before the end date.",
    );
    expect(validateReportDateRange("2026-02-30", "2026-03-01")).toContain("Start date");
  });

  it("formats readable UTC range headings", () => {
    expect(formatUtcRangeHeading("2026-12-22", "2026-12-28")).toBe("Dec 22 – Dec 28, 2026 (UTC)");
    expect(formatUtcRangeHeading("2025-12-28", "2026-01-03")).toBe(
      "Dec 28, 2025 – Jan 3, 2026 (UTC)",
    );
  });
});
