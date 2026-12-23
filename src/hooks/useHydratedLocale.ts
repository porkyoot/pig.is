import { useStore } from "@nanostores/react";
import { useEffect, useState } from "react";
import type { Locale } from "../i18n/translator";
import { $locale, $theme, initUiStore, type ThemeMode } from "../stores/uiStore";

export function useHydratedLocale(initialLocale: Locale): Locale {
  const storeLocale = useStore($locale);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    initUiStore();
    setHydrated(true);
  }, []);

  return hydrated ? storeLocale : initialLocale;
}

export function useHydratedTheme(initialTheme: ThemeMode = "dark"): ThemeMode {
  const storeTheme = useStore($theme);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    initUiStore();
    setHydrated(true);
  }, []);

  return hydrated ? storeTheme : initialTheme;
}
