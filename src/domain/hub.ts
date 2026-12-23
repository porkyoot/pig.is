import type { Locale } from "../i18n/translator";

export function formatParisTime(date: Date, timeZone: string, locale: Locale): string {
  const formatter = new Intl.DateTimeFormat(locale === "fr" ? "fr-FR" : "en-GB", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
  return formatter.format(date);
}

export function pickRandomIndex(length: number, currentIndex: number, randomValue: number): number {
  const count = Math.trunc(length);
  if (!Number.isFinite(count) || count <= 1) {
    return 0;
  }
  const clampedUnit = Number.isFinite(randomValue)
    ? Math.min(Math.max(randomValue, 0), 1 - Number.EPSILON)
    : 0;
  const hasValidCurrent = Number.isInteger(currentIndex) && currentIndex >= 0 && currentIndex < count;
  if (!hasValidCurrent) {
    return Math.floor(clampedUnit * count);
  }
  const offset = Math.floor(clampedUnit * (count - 1));
  return offset >= currentIndex ? offset + 1 : offset;
}
