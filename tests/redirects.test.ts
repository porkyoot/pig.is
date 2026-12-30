import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, test } from "vitest";
import { getAllShortLinks } from "../src/config/siteCatalog";
import { getRefCopy } from "../src/i18n/refCopy";

describe("short redirects and /ref copy", () => {
  test("exposes all 12 short slugs with https destination URLs", () => {
    const links = getAllShortLinks();
    expect(links.map((link) => link.slug)).toEqual([
      "/twitch",
      "/youtube",
      "/tiktok",
      "/discord",
      "/telegram",
      "/stickers",
      "/bsky",
      "/twitter",
      "/fa",
      "/vrchat",
      "/steam",
      "/soundcloud",
    ]);
    for (const link of links) {
      expect(link.targetUrl.startsWith("https://")).toBe(true);
    }
  });

  test("keeps public/_redirects strictly synchronized with content/data/identity.json", () => {
    const raw = readFileSync(path.resolve("public/_redirects"), "utf8");
    const entries = raw
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => line.length > 0 && !line.startsWith("#"))
      .map((line) => line.split(/\s+/));

    const legacyLocaleRedirects = entries.filter((parts) => parts[2] === "301");
    expect(legacyLocaleRedirects).toEqual([
      ["/fr", "/", "301"],
      ["/fr/*", "/:splat", "301"],
      ["/en", "/", "301"],
      ["/en/*", "/:splat", "301"],
    ]);

    const shortLinkEntries = entries.filter((parts) => parts[2] !== "301");
    const links = getAllShortLinks();
    expect(shortLinkEntries).toHaveLength(links.length);
    for (const link of links) {
      expect(shortLinkEntries).toContainEqual([link.slug, link.targetUrl, "302"]);
    }
  });

  test("resolves localized /ref copy in French and English", () => {
    expect(getRefCopy("fr").backHub).toContain("pig.is");
    expect(getRefCopy("en").backHub).toContain("pig.is");
    expect(getRefCopy("fr").constellationsTitle).toContain("6");
    expect(getRefCopy("en").constellationsTitle).toContain("6");
  });
});
