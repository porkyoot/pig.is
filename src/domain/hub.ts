export async function copyTextToClipboard(text: string): Promise<boolean> {
  if (typeof navigator === "undefined" || navigator.clipboard === undefined) {
    return false;
  }
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

export function formatParisTime(date: Date, timeZone: string, locale: "fr" | "en"): string {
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
  if (length <= 1) {
    return 0;
  }
  const safe = Math.min(Math.max(randomValue, 0), 0.999999);
  const candidate = Math.floor(safe * length);
  if (candidate === currentIndex) {
    return (candidate + 1) % length;
  }
  return candidate;
}
