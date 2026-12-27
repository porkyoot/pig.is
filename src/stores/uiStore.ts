import { atom } from "nanostores";
import { negotiateLocale, PREFERENCE_KEYS, type ThemeMode } from "../domain/preferences";
import { isLocale, type Locale } from "../i18n/translator";

export type { Locale, ThemeMode };

export type LocalizedString = {
  readonly fr: string;
  readonly en: string;
};

export const $locale = atom<Locale>("fr");
export const $theme = atom<ThemeMode>("dark");
export const $auroraFx = atom<boolean>(true);

const AURORA_FX_STORAGE_KEY = "pig-is-aurora-fx";
const PREFS_EVENT = "pig:preferences-change";

function readStorage(key: string): string | null {
  if (typeof window === "undefined") {
    return null;
  }
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key: string, value: string): void {
  if (typeof window === "undefined") {
    return;
  }
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore private-mode or quota restrictions
  }
}

function applyLocaleToDom(locale: Locale): void {
  if (typeof document === "undefined") {
    return;
  }
  document.documentElement.lang = locale;
  document.documentElement.dataset.locale = locale;
}

function applyThemeToDom(theme: ThemeMode): void {
  if (typeof document === "undefined") {
    return;
  }
  document.documentElement.dataset.theme = theme;
}

function applyAuroraFxToDom(enabled: boolean): void {
  if (typeof document === "undefined") {
    return;
  }
  document.documentElement.dataset.auroraFx = enabled ? "on" : "off";
}

function emitPreferencesChange(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(PREFS_EVENT));
  }
}

function resolveThemeValue(stored: string | null, domTheme: string | undefined): ThemeMode {
  if (stored === "light" || stored === "dark") {
    return stored;
  }
  if (domTheme === "light" || domTheme === "dark") {
    return domTheme;
  }
  return "dark";
}

function resolveAuroraValue(stored: string | null, domAurora: string | undefined): boolean {
  if (stored !== null) {
    return stored !== "off";
  }
  return domAurora !== "off";
}

export function setLocale(locale: Locale): void {
  $locale.set(locale);
  writeStorage(PREFERENCE_KEYS.locale, locale);
  if (typeof window !== "undefined" && "cookieStore" in window) {
    void window.cookieStore.set({
      name: PREFERENCE_KEYS.locale,
      value: locale,
      path: "/",
      sameSite: "lax",
    });
  }
  applyLocaleToDom(locale);
  emitPreferencesChange();
}

export function setTheme(theme: ThemeMode): void {
  $theme.set(theme);
  writeStorage(PREFERENCE_KEYS.theme, theme);
  applyThemeToDom(theme);
  emitPreferencesChange();
}

export function setAuroraFx(enabled: boolean): void {
  $auroraFx.set(enabled);
  writeStorage(AURORA_FX_STORAGE_KEY, enabled ? "on" : "off");
  applyAuroraFxToDom(enabled);
}

export function initUiStore(): void {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return;
  }
  const root = document.documentElement;
  if (root.dataset.uiStoreReady === "true") {
    return;
  }
  root.dataset.uiStoreReady = "true";

  const htmlLang = root.dataset.locale ?? root.lang;
  const fallbackLocale: Locale = isLocale(htmlLang) ? htmlLang : "fr";
  const detectedLocale = negotiateLocale({
    storedLocale: readStorage(PREFERENCE_KEYS.locale),
    cookieHeader: document.cookie,
    browserLanguages: window.navigator.languages,
    fallback: fallbackLocale,
  });
  const resolvedTheme = resolveThemeValue(readStorage(PREFERENCE_KEYS.theme), root.dataset.theme);
  const resolvedAurora = resolveAuroraValue(readStorage(AURORA_FX_STORAGE_KEY), root.dataset.auroraFx);

  $locale.set(detectedLocale);
  $theme.set(resolvedTheme);
  $auroraFx.set(resolvedAurora);
  applyLocaleToDom(detectedLocale);
  applyThemeToDom(resolvedTheme);
  applyAuroraFxToDom(resolvedAurora);
}

export function t(localizedObj: LocalizedString, locale: Locale = $locale.get()): string {
  return localizedObj[locale];
}
