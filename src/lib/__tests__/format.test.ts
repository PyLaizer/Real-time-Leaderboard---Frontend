import { describe, expect, it } from "vitest";
import {
  decodePathSegment,
  formatDelta,
  formatDurationMs,
  formatRank,
  formatScore,
  getInitials,
  getSafeRedirectPath,
} from "@/lib/format";

describe("format utilities", () => {
  it("formats ranks with zero-padding for single digits", () => {
    expect(formatRank(1)).toBe("#01");
    expect(formatRank(9)).toBe("#09");
    expect(formatRank(10)).toBe("#10");
    expect(formatRank(142)).toBe("#142");
    expect(formatRank(0)).toBe("—");
    expect(formatRank(null)).toBe("—");
  });

  it("formats scores and deltas consistently", () => {
    expect(formatScore(1250)).toBe("1,250 pts");
    expect(formatScore(0)).toBe("0 pts");
    expect(formatScore(undefined)).toBe("—");

    expect(formatDelta(420)).toBe("+420 pts");
    expect(formatDelta(-50)).toBe("-50 pts");
    expect(formatDelta(0)).toBe("0 pts");
  });

  it("formats millisecond durations as MM:SS", () => {
    expect(formatDurationMs(0)).toBe("00:00");
    expect(formatDurationMs(65_000)).toBe("01:05");
    expect(formatDurationMs(300_400)).toBe("05:00");
    expect(formatDurationMs(-5000)).toBe("00:00");
  });

  it("computes initials from displayName or username", () => {
    expect(getInitials("Ada Lovelace", "ada_dev")).toBe("AL");
    expect(getInitials("Grace", "ghopper")).toBe("GR");
    expect(getInitials("", "mcruz")).toBe("MC");
  });

  it("safely decodes path segments without throwing on malformed input", () => {
    expect(decodePathSegment("ada_dev")).toBe("ada_dev");
    expect(decodePathSegment("hello%20world")).toBe("hello world");
    expect(decodePathSegment("%E0%A4%A")).toBe("%E0%A4%A");
  });

  it("validates safe relative redirect paths and blocks open redirects or auth loops", () => {
    expect(getSafeRedirectPath("/quizzes/dp-101")).toBe("/quizzes/dp-101");
    expect(getSafeRedirectPath("/reports?tab=me")).toBe("/reports?tab=me");
    expect(getSafeRedirectPath("https://evil.example.com")).toBe("/");
    expect(getSafeRedirectPath("//evil.example.com")).toBe("/");
    expect(getSafeRedirectPath("/\\evil.example.com")).toBe("/");
    expect(getSafeRedirectPath("/login")).toBe("/");
    expect(getSafeRedirectPath("/register?ref=1")).toBe("/");
    expect(getSafeRedirectPath(null, "/quizzes")).toBe("/quizzes");
  });
});
