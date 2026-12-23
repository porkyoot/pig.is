import { useStore } from "@nanostores/react";
import { useEffect, useState } from "react";
import type { Locale } from "../i18n/translator";
import { $locale, initUiStore } from "../stores/uiStore";

export function useHydratedLocale(initialLocale: Locale): Locale {
  const storeLocale = useStore($locale);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    initUiStore();
    setHydrated(true);
  }, []);

  return hydrated ? storeLocale : initialLocale;
}
