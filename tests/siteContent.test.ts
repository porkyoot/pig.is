import { describe, expect, test } from "vitest";
import { SITE_CONTENT, getLocalizedSiteMeta } from "../src/data/siteContent";
import {
  formatShortUrl,
  pickLocalized,
  pickLocalizedList,
} from "../src/domain/siteContent";

describe("siteContent single source of truth", () => {
  test("resolves localized identity, bios, and ask-me-about prompts in FR and EN", () => {
    const fr = getLocalizedSiteMeta("fr");
    const en = getLocalizedSiteMeta("en");

    expect(fr.name).toBe("Étoile");
    expect(fr.handle).toBe("@porkyute");
    expect(fr.domain).toBe("pig.is");
    expect(fr.timeZone).toBe("Europe/Paris");
    expect(fr.streamSchedule).toContain("Discord & Telegram");
    expect(en.streamSchedule).toContain("Discord & Telegram");

    expect(fr.shortBio).toContain("iel/il • Ace 🍋");
    expect(en.shortBio).toContain("they/he • Ace 🍋");
    expect(fr.mediumBio).toContain("Moi c'est Étoile !");
    expect(en.mediumBio).toContain("Hi, I'm Étoile!");

    expect(SITE_CONTENT.identity.badges).toHaveLength(6);
    expect(fr.askMeAboutTopics).toHaveLength(7);
    expect(en.askMeAboutTopics).toHaveLength(7);
  });

  test("exposes all short pig.is/<slug> links across onAir, community, and socials", () => {
    const { onAir, community, socials } = SITE_CONTENT.links;

    expect(onAir.formatTags).toEqual(["VRChat", "Minecraft", "Just Chatting VTuber"]);
    expect(onAir.links.map((link) => link.slug)).toEqual(["/twitch", "/youtube", "/tiktok"]);
    expect(community.links.map((link) => link.slug)).toEqual(["/discord", "/telegram"]);
    expect(community.secondaryAction.slug).toBe("/stickers");
    expect(socials.links.map((link) => link.slug)).toEqual([
      "/bsky",
      "/twitter",
      "/fa",
      "/vrchat",
    ]);

    const allLinks = [
      ...onAir.links,
      ...community.links,
      community.secondaryAction,
      ...socials.links,
    ];
    for (const link of allLinks) {
      expect(link.shortUrl).toBe(formatShortUrl("pig.is", link.slug));
      expect(pickLocalized(link.name, "fr").length).toBeGreaterThan(0);
      expect(pickLocalized(link.name, "en").length).toBeGreaterThan(0);
    }
  });

  test("provides all 5 bilingual Universe & Passions tabs", () => {
    expect(SITE_CONTENT.universeTabs.map((tab) => tab.id)).toEqual([
      "whatIDo",
      "scienceOmnivore",
      "playlist",
      "likes",
      "dislikes",
    ]);

    for (const tab of SITE_CONTENT.universeTabs) {
      expect(pickLocalized(tab.title, "fr").length).toBeGreaterThan(0);
      expect(pickLocalized(tab.title, "en").length).toBeGreaterThan(0);
      expect(pickLocalizedList(tab.items, "fr").length).toBeGreaterThan(0);
      expect(pickLocalizedList(tab.items, "en").length).toBeGreaterThan(0);
    }
  });

  test("includes exact 7-star Character Ref palette, poses, 6 constellations, rules, and credits", () => {
    const ref = SITE_CONTENT.characterRef;

    expect(ref.palette.map((swatch) => swatch.hex)).toEqual([
      "#F49EC3",
      "#C64976",
      "#3BB5E8",
      "#267FD4",
      "#75C968",
      "#FFC438",
      "#A8F4FF",
    ]);
    expect(ref.poses).toHaveLength(4);
    expect(ref.signatureExpression.name).toBe("Smirk");
    expect(ref.constellations).toHaveLength(6);
    expect(pickLocalizedList(ref.fanartRules, "fr")).toHaveLength(4);
    expect(pickLocalizedList(ref.fanartRules, "en")).toHaveLength(4);
    expect(ref.artistCredits.map((slot) => slot.id)).toEqual(["art2d", "model3d", "shaders"]);
  });

  test("provides both Setup & Matos sub-tabs with PC specs and editable VR/Audio/Workflow fields", () => {
    expect(SITE_CONTENT.setupTabs.map((tab) => tab.id)).toEqual([
      "pcAndDisplays",
      "vrAudioWorkflow",
    ]);

    const [pcTab, vrTab] = SITE_CONTENT.setupTabs;
    expect(pcTab?.hasGallerySlot).toBe(true);
    expect(pcTab?.specs.map((spec) => spec.id)).toEqual([
      "machine",
      "cpu",
      "gpu",
      "ram",
      "storage",
      "desk",
    ]);
    expect(vrTab?.specs).toHaveLength(4);
    expect(vrTab?.specs.every((spec) => spec.editable === true)).toBe(true);
  });
});
