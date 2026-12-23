import { describe, expect, test } from "vitest";
import enMessages from "../locales/en.json";
import frMessages from "../locales/fr.json";
import {
  SITE_NAME,
  createTranslator,
  getAlternateLocale,
  getSiteCopy,
  isLocale,
  switchLocalePath,
  translate,
} from "../src/i18n/translator";

function collectLeafKeys(record: Record<string, unknown>, prefix = ""): string[] {
  const keys: string[] = [];
  for (const [key, value] of Object.entries(record)) {
    const path = prefix.length > 0 ? `${prefix}.${key}` : key;
    if (typeof value === "object" && value !== null) {
      keys.push(...collectLeafKeys(value as Record<string, unknown>, path));
    } else {
      keys.push(path);
    }
  }
  return keys.sort();
}

describe("i18n translator", () => {
  test("translates keys for English and French", () => {
    expect(translate("en", "nav.home")).toBe("Home");
    expect(translate("fr", "nav.home")).toBe("Accueil");
    expect(createTranslator("fr")("nav.about")).toBe("À propos");
    expect(getSiteCopy("en").home).toBe("Home");
    expect(SITE_NAME).toBe("pig.is");
  });

  test("keeps en.json and fr.json strictly key-symmetric", () => {
    const enKeys = collectLeafKeys(enMessages);
    const frKeys = collectLeafKeys(frMessages);
    expect(enKeys).toEqual(frKeys);
    expect(enKeys.length).toBeGreaterThan(0);
  });

  test("switches locale prefixes in paths cleanly", () => {
    expect(switchLocalePath("/en/", "fr")).toBe("/fr/");
    expect(switchLocalePath("/fr/about/", "en")).toBe("/en/about/");
    expect(switchLocalePath("/about", "fr")).toBe("/fr/about/");
    expect(switchLocalePath("/", "en")).toBe("/en/");
  });

  test("validates supported locales and computes alternate locale", () => {
    expect(isLocale("en")).toBe(true);
    expect(isLocale("fr")).toBe(true);
    expect(isLocale("de")).toBe(false);
    expect(getAlternateLocale("en")).toBe("fr");
    expect(getAlternateLocale("fr")).toBe("en");
  });
});
