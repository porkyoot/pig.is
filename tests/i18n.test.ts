import { describe, expect, test } from "vitest";
import enMessages from "../locales/en.json";
import frMessages from "../locales/fr.json";
import { getSetupCopy, getSiteCopy } from "../src/i18n/siteCopy";
import {
  createTranslator,
  DEFAULT_LOCALE,
  getAlternateLocale,
  isLocale,
  LOCALES,
  type MessageKey,
  SITE_NAME,
  stripLocalePrefix,
  translate,
} from "../src/i18n/translator";

function collectLeafKeys(record: Record<string, unknown>, prefix = ""): string[] {
  const keys: string[] = [];
  for (const [key, value] of Object.entries(record)) {
    const nextPath = prefix.length > 0 ? `${prefix}.${key}` : key;
    if (typeof value === "object" && value !== null) {
      keys.push(...collectLeafKeys(value as Record<string, unknown>, nextPath));
    } else {
      keys.push(nextPath);
    }
  }
  return keys.sort();
}

describe("i18n translator and locale symmetry", () => {
  test("translates keys and rejects Object.prototype pollution lookups", () => {
    expect(LOCALES).toEqual(["en", "fr"]);
    expect(DEFAULT_LOCALE).toBe("en");
    expect(translate("en", "nav.home")).toBe("Hub");
    expect(translate("fr", "nav.home")).toBe("Accueil");
    expect(translate("fr", "nav.about")).toBe("À propos");
    expect(createTranslator("fr")("setup.heading")).toBe("Setup Bureau");
    expect(getSiteCopy("en").about).toBe("About");
    expect(getSetupCopy("fr").viewMap).toBe("Carte interactive");
    expect(SITE_NAME).toBe("pig.is");
    expect(isLocale("constructor")).toBe(false);
    expect(isLocale("__proto__")).toBe(false);
    expect(isLocale(null)).toBe(false);
    expect(isLocale(undefined)).toBe(false);
    expect(translate("en", "nav" as MessageKey)).toBe("nav");
    expect(translate("en", "nav.home.missing" as MessageKey)).toBe("nav.home.missing");
    expect(translate("en", "nav.__proto__" as MessageKey)).toBe("nav.__proto__");
  });

  test("keeps en.json and fr.json 100% key-symmetric with non-empty plain strings", () => {
    const enKeys = collectLeafKeys(enMessages);
    const frKeys = collectLeafKeys(frMessages);
    expect(enKeys).toEqual(frKeys);
    for (const key of enKeys) {
      const enVal = translate("en", key as MessageKey);
      const frVal = translate("fr", key as MessageKey);
      expect(enVal.trim().length).toBeGreaterThan(0);
      expect(frVal.trim().length).toBeGreaterThan(0);
      expect(enVal).not.toMatch(/<[a-z][\s\S]*>/i);
      expect(frVal).not.toMatch(/<[a-z][\s\S]*>/i);
    }
  });

  test("strips legacy /en/ and /fr/ prefixes to canonical locale-free paths", () => {
    expect(stripLocalePrefix("/en/")).toBe("/");
    expect(stripLocalePrefix("/fr")).toBe("/");
    expect(stripLocalePrefix("/fr/about/")).toBe("/about/");
    expect(stripLocalePrefix("/en/ref")).toBe("/ref/");
    expect(stripLocalePrefix("/about/")).toBe("/about/");
    expect(stripLocalePrefix("ref")).toBe("/ref/");
    expect(stripLocalePrefix("ref/sheet")).toBe("/ref/sheet/");
  });

  test("validates supported locales and alternates cleanly", () => {
    expect(isLocale("en")).toBe(true);
    expect(isLocale("fr")).toBe(true);
    expect(isLocale("de")).toBe(false);
    expect(getAlternateLocale("en")).toBe("fr");
    expect(getAlternateLocale("fr")).toBe("en");
  });
});
