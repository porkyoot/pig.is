import { describe, expect, test } from "vitest";
import { getLocalizedSiteMeta, SITE_CONTENT } from "../src/config/siteCatalog";
import {
  buildIndieBadgeSnippet,
  formatShortUrl,
  pickLocalized,
  pickLocalizedList,
} from "../src/domain/siteContent";
import { CANDY_XP_STAR_SWATCHES } from "../src/tokens/candyShapes";

describe("Contenus site catalog integrity", () => {
  test("projects localized site metadata and indie web snippet cleanly", () => {
    const fr = getLocalizedSiteMeta("fr");
    const en = getLocalizedSiteMeta("en");

    expect(fr.shortBio).toContain("iel/il");
    expect(en.shortBio).toContain("they/he");
    expect(fr.askMeAboutTopics).toHaveLength(7);
    expect(en.askMeAboutTopics).toHaveLength(7);

    const snippet = buildIndieBadgeSnippet(fr.domain, fr.name);
    expect(snippet).toBe('<a href="https://pig.is" rel="noopener noreferrer">Étoile (pig.is)</a>');
  });

  test("keeps Character Ref 7-star hex codes aligned 1-to-1 with CANDY_XP_STAR_SWATCHES", () => {
    const refHexes = SITE_CONTENT.characterRef.palette.map((s) => s.hex);
    const starHexes = CANDY_XP_STAR_SWATCHES.map((s) => s.hexLabel);
    expect(refHexes).toEqual(starHexes);
    expect(refHexes).toHaveLength(7);
  });

  test("hydrates short URLs and bilingual lists across links, universe, and setup tabs", () => {
    for (const link of SITE_CONTENT.links.onAir.links) {
      expect(link.shortUrl).toBe(formatShortUrl("pig.is", link.slug));
    }
    for (const tab of SITE_CONTENT.universeTabs) {
      expect(pickLocalized(tab.title, "fr")).not.toBe(pickLocalized(tab.title, "en"));
      expect(pickLocalizedList(tab.items, "fr").length).toBe(pickLocalizedList(tab.items, "en").length);
    }
    expect(SITE_CONTENT.setupTabs.map((tab) => tab.id)).toEqual(["pc", "vrStack", "audioWorkflow"]);
  });
});
