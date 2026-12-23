import { DEFAULT_LOCALE, isLocale, type Locale } from "../i18n/translator";

export type ThemeMode = "light" | "dark";
export type VibeMode = "cozy" | "gremlin";

export const PREFERENCE_KEYS = {
  locale: "pig-is-locale",
  theme: "pig-is-theme",
  vibe: "pig-is-vibe",
} as const;

export function resolveInitialTheme(stored: string | null, prefersDark: boolean): ThemeMode {
  if (stored === "dark" || stored === "light") {
    return stored;
  }
  return prefersDark ? "dark" : "light";
}

export function resolveInitialVibe(stored: string | null): VibeMode {
  return stored === "gremlin" ? "gremlin" : "cozy";
}

export function resolveInitialLocale(stored: string | null, fallback: Locale): Locale {
  return isLocale(stored) ? stored : fallback;
}

export function parseCookieLocale(cookieHeader: string | null | undefined): Locale | null {
  if (!cookieHeader) {
    return null;
  }
  for (const pair of cookieHeader.split(";")) {
    const eqIdx = pair.indexOf("=");
    if (eqIdx < 0) {
      continue;
    }
    const name = pair.slice(0, eqIdx).trim();
    const rawVal = pair
      .slice(eqIdx + 1)
      .trim()
      .toLowerCase();
    if (name === PREFERENCE_KEYS.locale && isLocale(rawVal)) {
      return rawVal;
    }
  }
  return null;
}

type WeightedTag = {
  readonly locale: Locale;
  readonly weight: number;
};

function parseLanguageTag(part: string): WeightedTag | null {
  const segments = part.trim().split(";");
  const primary = (segments[0] ?? "").trim().toLowerCase().split("-")[0];
  if (!isLocale(primary)) {
    return null;
  }
  let weight = 1;
  for (const param of segments.slice(1)) {
    const trimmed = param.trim().toLowerCase();
    if (trimmed.startsWith("q=")) {
      const parsed = Number.parseFloat(trimmed.slice(2));
      if (!Number.isFinite(parsed) || parsed <= 0) {
        return null;
      }
      weight = Math.min(parsed, 1);
    }
  }
  return { locale: primary, weight };
}

export function parseAcceptLanguage(
  header: string | null | undefined,
  fallback: Locale = DEFAULT_LOCALE,
): Locale {
  if (!header) {
    return fallback;
  }
  const candidates: WeightedTag[] = [];
  for (const part of header.split(",")) {
    const parsed = parseLanguageTag(part);
    if (parsed !== null) {
      candidates.push(parsed);
    }
  }
  candidates.sort((a, b) => b.weight - a.weight);
  return candidates[0]?.locale ?? fallback;
}

export function negotiateLocale(input: {
  readonly cookieHeader?: string | null;
  readonly storedLocale?: string | null;
  readonly acceptLanguageHeader?: string | null;
  readonly browserLanguages?: readonly string[];
  readonly fallback?: Locale;
}): Locale {
  const fallback = input.fallback ?? DEFAULT_LOCALE;
  if (isLocale(input.storedLocale)) {
    return input.storedLocale;
  }
  const cookieMatch = parseCookieLocale(input.cookieHeader);
  if (cookieMatch !== null) {
    return cookieMatch;
  }
  if (input.acceptLanguageHeader) {
    return parseAcceptLanguage(input.acceptLanguageHeader, fallback);
  }
  if (input.browserLanguages) {
    return parseAcceptLanguage(input.browserLanguages.join(","), fallback);
  }
  return fallback;
}

export function serializeLocaleCookie(locale: Locale): string {
  return `${PREFERENCE_KEYS.locale}=${locale}; Path=/; Max-Age=31536000; SameSite=Lax`;
}
