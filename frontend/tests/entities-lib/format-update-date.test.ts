import { describe, expect, it } from "vitest";
import { formatUpdateDate, resolveUpdateDatePattern } from "@/entities/docs/lib/format-update-date";

describe("formatUpdateDate", () => {
  it("formats numeric patterns per language", () => {
    expect(formatUpdateDate("2026-12-06", "dd/MM/yyyy", "pt")).toBe("06/12/2026");
    expect(formatUpdateDate("2026-12-06", "MM/dd/yyyy", "en")).toBe("12/06/2026");
    expect(formatUpdateDate("2026-03-05", "d/M/yy", "es")).toBe("5/3/26");
  });

  it("writes month names in the language and copies quoted text", () => {
    expect(formatUpdateDate("2026-12-06", "d 'de' MMMM 'de' yyyy", "pt")).toBe("6 de dezembro de 2026");
    expect(formatUpdateDate("2026-12-06", "MMMM d, yyyy", "en")).toBe("December 6, 2026");
    expect(formatUpdateDate("2026-12-06", "d 'de' MMMM 'de' yyyy", "es")).toBe("6 de diciembre de 2026");
    expect(formatUpdateDate("2026-12-06", "MMM yyyy", "en")).toBe("Dec 2026");
    expect(formatUpdateDate("2026-12-06", "MMMM", "x!")).toBe("December");
  });

  it("formats the time when the value carries one", () => {
    expect(formatUpdateDate("2026-12-06T09:05:07", "dd/MM/yyyy HH:mm:ss", "pt")).toBe("06/12/2026 09:05:07");
    expect(formatUpdateDate("2026-12-06 14:30", "H'h'mm", "pt")).toBe("14h30");
    expect(formatUpdateDate("2026-12-06", "HH:mm", "en")).toBe("00:00");
  });

  it("returns the value as written when it is not an ISO date or there is no pattern", () => {
    expect(formatUpdateDate("06/12/2026", "dd/MM/yyyy", "pt")).toBe("06/12/2026");
    expect(formatUpdateDate("December 2026", "dd/MM/yyyy", "en")).toBe("December 2026");
    expect(formatUpdateDate("2026-02-30", "dd/MM/yyyy", "pt")).toBe("2026-02-30");
    expect(formatUpdateDate("2026-12-06T25:00", "dd/MM/yyyy", "pt")).toBe("2026-12-06T25:00");
    expect(formatUpdateDate("2026-12-06", undefined, "pt")).toBe("2026-12-06");
    expect(formatUpdateDate("2026-12-06", "  ", "pt")).toBe("2026-12-06");
    expect(formatUpdateDate("", "dd/MM/yyyy", "pt")).toBe("");
  });

  it("keeps characters that are not tokens", () => {
    expect(formatUpdateDate("2026-12-06", "yyyy.MM.dd - 'v'", "en")).toBe("2026.12.06 - v");
    expect(formatUpdateDate("2026-12-06", "yyyyy", "en")).toBe("yyyyy");
  });
});

describe("resolveUpdateDatePattern", () => {
  it("picks the language, then English, or a single pattern for every language", () => {
    const format = { pt: "dd/MM/yyyy", en: "MM/dd/yyyy" };
    expect(resolveUpdateDatePattern(format, "pt")).toBe("dd/MM/yyyy");
    expect(resolveUpdateDatePattern(format, "es")).toBe("MM/dd/yyyy");
    expect(resolveUpdateDatePattern("yyyy-MM-dd", "es")).toBe("yyyy-MM-dd");
    expect(resolveUpdateDatePattern(undefined, "pt")).toBeUndefined();
    expect(resolveUpdateDatePattern({ fr: "dd.MM.yyyy" }, "pt")).toBeUndefined();
  });
});
