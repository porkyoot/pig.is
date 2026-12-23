import { describe, expect, test } from "vitest";
import {
  negotiateLocale,
  PREFERENCE_KEYS,
  parseAcceptLanguage,
  parseCookieLocale,
  resolveInitialLocale,
  resolveInitialTheme,
  resolveInitialVibe,
  serializeLocaleCookie,
} from "../src/domain/preferences";
import { getFooterCopy } from "../src/i18n/footerCopy";

describe("preferences and RFC 9110 language negotiation", () => {
  test("resolves stored theme, vibe, and locale with safe fallbacks", () => {
    expect(resolveInitialTheme("dark", false)).toBe("dark");
    expect(resolveInitialTheme("light", true)).toBe("light");
    expect(resolveInitialTheme(null, true)).toBe("dark");
    expect(resolveInitialTheme("invalid", false)).toBe("light");

    expect(resolveInitialVibe("gremlin")).toBe("gremlin");
    expect(resolveInitialVibe("cozy")).toBe("cozy");
    expect(resolveInitialVibe(null)).toBe("cozy");
    expect(resolveInitialVibe("unknown")).toBe("cozy");

    expect(resolveInitialLocale("en", "fr")).toBe("en");
    expect(resolveInitialLocale("fr", "en")).toBe("fr");
    expect(resolveInitialLocale("de", "fr")).toBe("fr");
    expect(resolveInitialLocale(null, "en")).toBe("en");
  });

  test("parses and serializes pig-is-locale cookies reliably", () => {
    expect(parseCookieLocale(null)).toBeNull();
    expect(parseCookieLocale("malformed-cookie-without-equals")).toBeNull();
    expect(parseCookieLocale("other=1; theme=dark")).toBeNull();
    expect(parseCookieLocale("  foo=bar ;  pig-is-locale = fr ; theme=dark")).toBe("fr");
    expect(parseCookieLocale("pig-is-locale=EN")).toBe("en");
    expect(parseCookieLocale("pig-is-locale=es")).toBeNull();
    expect(parseCookieLocale(serializeLocaleCookie("fr"))).toBe("fr");
    expect(serializeLocaleCookie("en")).toBe("pig-is-locale=en; Path=/; Max-Age=31536000; SameSite=Lax");
  });

  test("parses quality-weighted Accept-Language headers per RFC 9110", () => {
    expect(parseAcceptLanguage(null, "en")).toBe("en");
    expect(parseAcceptLanguage("", "fr")).toBe("fr");
    expect(parseAcceptLanguage("fr-FR,fr;q=0.9,en-US;q=0.8,en;q=0.7")).toBe("fr");
    expect(parseAcceptLanguage("fr;q=0.4, en-GB;q=0.9")).toBe("en");
    expect(parseAcceptLanguage("fr;q=0.8, en;q=0.8")).toBe("fr");
    expect(parseAcceptLanguage("en;q=0.8, fr;q=0.8")).toBe("en");
    expect(parseAcceptLanguage("de-DE, ja;q=0.9, fr-CA;q=0.5")).toBe("fr");
    expect(parseAcceptLanguage("fr;q=0, en;q=0.2")).toBe("en");
    expect(parseAcceptLanguage("fr;q=-0.5, en;q=0.2")).toBe("en");
    expect(parseAcceptLanguage("fr;q=invalid, en;q=0.2")).toBe("en");
    expect(parseAcceptLanguage("fr;q=5.0, en;q=0.9")).toBe("fr");
    expect(parseAcceptLanguage("de-DE, es-ES", "fr")).toBe("fr");
  });

  test("negotiates locale in strict priority: stored > cookie > Accept-Language > browser > fallback", () => {
    expect(negotiateLocale({})).toBe("en");
    expect(negotiateLocale({ fallback: "fr" })).toBe("fr");
    expect(negotiateLocale({ storedLocale: "invalid", fallback: "fr" })).toBe("fr");
    expect(
      negotiateLocale({
        storedLocale: "fr",
        cookieHeader: "pig-is-locale=en",
        acceptLanguageHeader: "en-US",
      }),
    ).toBe("fr");

    expect(
      negotiateLocale({
        cookieHeader: "pig-is-locale=fr",
        acceptLanguageHeader: "en-US,en;q=0.9",
      }),
    ).toBe("fr");

    expect(
      negotiateLocale({
        cookieHeader: "other=1",
        acceptLanguageHeader: "fr-CH, en;q=0.8",
      }),
    ).toBe("fr");

    expect(
      negotiateLocale({
        browserLanguages: ["de-DE", "fr-FR", "en-US"],
        fallback: "en",
      }),
    ).toBe("fr");
  });

  test("keeps preference keys and bilingual footer copy stable", () => {
    expect(PREFERENCE_KEYS.locale).toBe("pig-is-locale");
    expect(getFooterCopy("fr").badgeCopied).toContain("88x31");
    expect(getFooterCopy("en").badgeCopied).toContain("88x31");
  });
});
