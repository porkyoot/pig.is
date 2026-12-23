import { useEffect, useSyncExternalStore } from "react";
import {
  negotiateLocale,
  PREFERENCE_KEYS,
  resolveInitialTheme,
  resolveInitialVibe,
  type ThemeMode,
  type VibeMode,
} from "../domain/preferences";
import { DEFAULT_LOCALE, isLocale, type Locale } from "../i18n/translator";

type PreferencesSnapshot = {
  readonly locale: Locale;
  readonly theme: ThemeMode;
  readonly vibe: VibeMode;
};

type SnapshotKey = `${Locale}:${ThemeMode}:${VibeMode}`;

const SNAPSHOT_TABLE: Readonly<Record<SnapshotKey, PreferencesSnapshot>> = {
  "en:light:cozy": { locale: "en", theme: "light", vibe: "cozy" },
  "en:light:gremlin": { locale: "en", theme: "light", vibe: "gremlin" },
  "en:dark:cozy": { locale: "en", theme: "dark", vibe: "cozy" },
  "en:dark:gremlin": { locale: "en", theme: "dark", vibe: "gremlin" },
  "fr:light:cozy": { locale: "fr", theme: "light", vibe: "cozy" },
  "fr:light:gremlin": { locale: "fr", theme: "light", vibe: "gremlin" },
  "fr:dark:cozy": { locale: "fr", theme: "dark", vibe: "cozy" },
  "fr:dark:gremlin": { locale: "fr", theme: "dark", vibe: "gremlin" },
};

const PREFS_EVENT = "pig:preferences-change";

function readStorage(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}

function lookupSnapshot(locale: Locale, theme: ThemeMode, vibe: VibeMode): PreferencesSnapshot {
  const key: SnapshotKey = `${locale}:${theme}:${vibe}`;
  return SNAPSHOT_TABLE[key];
}

function applyDomPreferences(next: PreferencesSnapshot): void {
  if (typeof document === "undefined") {
    return;
  }
  const root = document.documentElement;
  root.lang = next.locale;
  root.dataset.locale = next.locale;
  root.dataset.theme = next.theme;
  root.dataset.vibe = next.vibe;
  root.dataset.prefsReady = "true";
}

function readHydratedDomSnapshot(root: HTMLElement): PreferencesSnapshot {
  const domLocale = isLocale(root.dataset.locale ?? "") ? (root.dataset.locale as Locale) : DEFAULT_LOCALE;
  const domTheme: ThemeMode = root.dataset.theme === "dark" ? "dark" : "light";
  const domVibe: VibeMode = root.dataset.vibe === "gremlin" ? "gremlin" : "cozy";
  return lookupSnapshot(domLocale, domTheme, domVibe);
}

function negotiateClientDomSnapshot(root: HTMLElement): PreferencesSnapshot {
  const htmlLang = root.dataset.locale ?? root.lang;
  const serverHint = isLocale(htmlLang) ? htmlLang : DEFAULT_LOCALE;
  const locale = negotiateLocale({
    storedLocale: readStorage(PREFERENCE_KEYS.locale),
    cookieHeader: document.cookie,
    browserLanguages: window.navigator.languages,
    fallback: serverHint,
  });
  const storedTheme = readStorage(PREFERENCE_KEYS.theme);
  const domTheme =
    root.dataset.theme === "dark" || root.dataset.theme === "light" ? root.dataset.theme : null;
  const prefersDark =
    typeof window.matchMedia === "function" && window.matchMedia("(prefers-color-scheme: dark)").matches;
  const theme = resolveInitialTheme(storedTheme ?? domTheme, prefersDark);
  const vibe = resolveInitialVibe(readStorage(PREFERENCE_KEYS.vibe));
  return lookupSnapshot(locale, theme, vibe);
}

function readClientSnapshot(): PreferencesSnapshot {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return SNAPSHOT_TABLE["en:light:cozy"];
  }
  const root = document.documentElement;
  if (root.dataset.prefsReady === "true") {
    return readHydratedDomSnapshot(root);
  }
  return negotiateClientDomSnapshot(root);
}

function emitPreferences(next: PreferencesSnapshot): void {
  applyDomPreferences(next);
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(PREFS_EVENT));
  }
}

function subscribePreferences(listener: () => void): () => void {
  if (typeof window === "undefined") {
    return () => undefined;
  }
  window.addEventListener(PREFS_EVENT, listener);
  return () => window.removeEventListener(PREFS_EVENT, listener);
}

export function usePreferences(ssrLocale: Locale = DEFAULT_LOCALE): PreferencesSnapshot {
  const snapshot = useSyncExternalStore(subscribePreferences, readClientSnapshot, () =>
    lookupSnapshot(ssrLocale, "dark", "cozy"),
  );
  useEffect(() => {
    if (typeof document === "undefined") {
      return;
    }
    const root = document.documentElement;
    if (root.dataset.prefsReady !== "true") {
      emitPreferences(negotiateClientDomSnapshot(root));
    }
  }, []);
  return snapshot;
}

export function setLocalePreference(locale: Locale): void {
  const current = readClientSnapshot();
  writeStorage(PREFERENCE_KEYS.locale, locale);
  if (typeof window !== "undefined" && "cookieStore" in window) {
    void window.cookieStore.set({
      name: PREFERENCE_KEYS.locale,
      value: locale,
      path: "/",
      sameSite: "lax",
    });
  }
  emitPreferences(lookupSnapshot(locale, current.theme, current.vibe));
}

export function setThemePreference(theme: ThemeMode): void {
  const current = readClientSnapshot();
  writeStorage(PREFERENCE_KEYS.theme, theme);
  emitPreferences(lookupSnapshot(current.locale, theme, current.vibe));
}

export function setVibePreference(vibe: VibeMode): void {
  const current = readClientSnapshot();
  writeStorage(PREFERENCE_KEYS.vibe, vibe);
  emitPreferences(lookupSnapshot(current.locale, current.theme, vibe));
}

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
