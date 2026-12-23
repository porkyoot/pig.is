import { describe, expect, test } from "vitest";
import {
  PREFERENCE_KEYS,
  resolveInitialLocale,
  resolveInitialTheme,
  resolveInitialVibe,
} from "../src/domain/preferences";
import { getFooterCopy } from "../src/i18n/footerCopy";

describe("preferences domain helpers", () => {
  test("resolves theme using stored preference before prefers-color-scheme", () => {
    expect(resolveInitialTheme("dark", false)).toBe("dark");
    expect(resolveInitialTheme("light", true)).toBe("light");
    expect(resolveInitialTheme(null, true)).toBe("dark");
    expect(resolveInitialTheme("invalid", false)).toBe("light");
  });

  test("resolves vibe and locale safely with fallbacks", () => {
    expect(resolveInitialVibe("gremlin")).toBe("gremlin");
    expect(resolveInitialVibe("cozy")).toBe("cozy");
    expect(resolveInitialVibe(null)).toBe("cozy");
    expect(resolveInitialVibe("unknown")).toBe("cozy");

    expect(resolveInitialLocale("en", "fr")).toBe("en");
    expect(resolveInitialLocale("fr", "en")).toBe("fr");
    expect(resolveInitialLocale(null, "fr")).toBe("fr");
    expect(resolveInitialLocale("de", "en")).toBe("en");
  });

  test("exposes stable localStorage keys and bilingual footer copy", () => {
    expect(PREFERENCE_KEYS.locale).toBe("pig-is-locale");
    expect(PREFERENCE_KEYS.theme).toBe("pig-is-theme");
    expect(PREFERENCE_KEYS.vibe).toBe("pig-is-vibe");
    expect(getFooterCopy("fr").refLink).toBe("Planche Ref (/ref)");
    expect(getFooterCopy("en").refLink).toBe("Character Ref (/ref)");
  });
});
