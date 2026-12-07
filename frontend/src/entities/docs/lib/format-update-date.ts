import type { LanguageCode } from "../model/types";

/** `2026-12-06`, optionally followed by `T14:30` or `T14:30:05` (a trailing zone is ignored: the date is shown as written). */
const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})/;
const ISO_TIME = /^[T ](\d{2}):(\d{2})(?::(\d{2}))?/;
/** Quoted literal text, or a run of one pattern letter. */
const PATTERN_PART = /'([^']*)'|(([yMdHms])\3*)/g;
const TWO_DIGITS = 2;

interface DateParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
}

function parseIsoDate(value: string): DateParts | undefined {
  const text = value.trim();
  const dateMatch = ISO_DATE.exec(text);
  if (!dateMatch) return undefined;
  const [year, month, day] = dateMatch.slice(1).map(Number);
  const timeMatch = ISO_TIME.exec(text.slice(dateMatch[0].length));
  const [hour, minute, second] = (timeMatch?.slice(1) ?? []).map((part) => Number(part ?? 0));
  return existingDate({ year, month, day, hour: hour ?? 0, minute: minute ?? 0, second: second ?? 0 });
}

/** The parts when they name a real moment (no 31st of February, no 25th hour). */
function existingDate({ year, month, day, hour, minute, second }: DateParts): DateParts | undefined {
  const date = new Date(Date.UTC(year, month - 1, day, hour, minute, second));
  const exists = date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
    && date.getUTCHours() === hour && date.getUTCMinutes() === minute && date.getUTCSeconds() === second;
  return exists ? { year, month, day, hour, minute, second } : undefined;
}

function monthName(parts: DateParts, language: LanguageCode, width: "long" | "short"): string {
  const date = new Date(Date.UTC(parts.year, parts.month - 1, 1));
  try {
    return new Intl.DateTimeFormat(language, { month: width, timeZone: "UTC" }).format(date);
  } catch (error) {
    if (!(error instanceof RangeError)) throw error;
    // An unknown language code falls back to English month names.
    return new Intl.DateTimeFormat("en", { month: width, timeZone: "UTC" }).format(date);
  }
}

const pad = (value: number): string => String(value).padStart(TWO_DIGITS, "0");

function formatToken(token: string, parts: DateParts, language: LanguageCode): string {
  switch (token) {
    case "yyyy": return String(parts.year);
    case "yy": return pad(parts.year % 100);
    case "MMMM": return monthName(parts, language, "long");
    case "MMM": return monthName(parts, language, "short");
    case "MM": return pad(parts.month);
    case "M": return String(parts.month);
    case "dd": return pad(parts.day);
    case "d": return String(parts.day);
    case "HH": return pad(parts.hour);
    case "H": return String(parts.hour);
    case "mm": return pad(parts.minute);
    case "ss": return pad(parts.second);
    default: return token;
  }
}

/**
 * Formats an ISO date with a pattern such as `dd/MM/yyyy` or
 * `d 'de' MMMM 'de' yyyy`. Tokens: `yyyy`, `yy`, `MMMM`, `MMM`, `MM`, `M`,
 * `dd`, `d`, `HH`, `H`, `mm`, `ss`; text between single quotes is copied.
 * A value that is not an ISO date, or an empty pattern, returns the value as written.
 */
export function formatUpdateDate(value: string, pattern: string | undefined, language: LanguageCode): string {
  const parts = parseIsoDate(value);
  if (!parts || !pattern?.trim()) return value;
  return pattern.replace(PATTERN_PART, (_match, literal: string | undefined, token: string | undefined) =>
    token === undefined ? literal ?? "" : formatToken(token, parts, language));
}

/** The pattern of `language`, then English, from a per-language record or a single pattern for every language. */
export function resolveUpdateDatePattern(
  format: string | Record<LanguageCode, string> | undefined,
  language: LanguageCode,
): string | undefined {
  if (typeof format === "string") return format;
  return format?.[language] ?? format?.en;
}
