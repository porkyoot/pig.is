import type { Locale } from "../i18n/translator";

type ThemeMode = "light" | "dark";
type VibeMode = "cozy" | "gremlin";

export const PREFERENCE_KEYS = {
  locale: "pig-is-locale",
  theme: "pig-is-theme",
  vibe: "pig-is-vibe",
} as const;

export function resolveInitialTheme(
  stored: string | null,
  prefersDark: boolean,
): ThemeMode {
  if (stored === "dark" || stored === "light") {
    return stored;
  }
  return prefersDark ? "dark" : "light";
}

export function resolveInitialVibe(stored: string | null): VibeMode {
  return stored === "gremlin" ? "gremlin" : "cozy";
}

export function resolveInitialLocale(
  stored: string | null,
  fallback: Locale,
): Locale {
  if (stored === "fr" || stored === "en") {
    return stored;
  }
  return fallback;
}
