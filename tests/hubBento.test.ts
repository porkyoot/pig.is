import { describe, expect, test } from "vitest";
import { HUB_PROFILE_DATA } from "../src/config/hubProfile";
import rawLinks from "../src/content/constellation/links.json";
import {
  buildBlueskyPostUrl,
  FALLBACK_BLUESKY_POSTS,
  formatRelativeTime,
  parseBlueskyAuthorFeed,
} from "../src/domain/blueskyFeed";
import {
  buildConstellationGraph,
  type ConstellationEntry,
  groupConstellationByHub,
  resolveSatelliteAction,
} from "../src/domain/constellationGraph";
import { getBrandIcon } from "../src/lib/brandIcons";
import { getConstellationTheme, resolveBrandBubbleColors } from "../src/tokens/constellationPalette";

const ENTRIES = rawLinks as readonly ConstellationEntry[];

describe("constellation graph pure builder and actions", () => {
  test("centers 4 interconnected hubs around origin with 14 outer satellites and dashed bridges", () => {
    const graph = buildConstellationGraph(ENTRIES);
    const hubs = graph.nodes.filter((n) => n.kind === "hub");
    const satellites = graph.nodes.filter((n) => n.kind === "satellite");
    const dashed = graph.links.filter((l) => l.dashed);
    const backbone = graph.links.filter((l) => l.kind === "backbone");

    expect(hubs).toHaveLength(4);
    expect(satellites).toHaveLength(14);
    expect(backbone).toHaveLength(6);
    expect(dashed.length).toBeGreaterThanOrEqual(3);

    const avgHubX = hubs.reduce((sum, n) => sum + (n.x ?? 0), 0) / hubs.length;
    const avgHubY = hubs.reduce((sum, n) => sum + (n.y ?? 0), 0) / hubs.length;
    expect(avgHubX).toBe(0);
    expect(avgHubY).toBe(0);

    for (const sat of satellites) {
      const dist = Math.hypot(sat.x ?? 0, sat.y ?? 0);
      expect(dist).toBeGreaterThan(80);
      if (sat.brandKey !== undefined) {
        const brand = getBrandIcon(sat.brandKey);
        expect(brand.path.length).toBeGreaterThan(10);
      }
    }
  });

  test("groups satellites under their parent hubs and resolves copy/external/internal actions", () => {
    const groups = groupConstellationByHub(ENTRIES);
    expect(groups.map((g) => g.hub.id)).toEqual(["hub-streaming", "hub-perso", "hub-gaming", "hub-creative"]);

    expect(resolveSatelliteAction({ copyText: "porkyoot" })).toEqual({ kind: "copy", text: "porkyoot" });
    expect(resolveSatelliteAction({ url: "https://twitch.tv/porkyoot" })).toEqual({
      kind: "external",
      url: "https://twitch.tv/porkyoot",
    });
    expect(resolveSatelliteAction({ url: "/gaming/#vrchat" })).toEqual({
      kind: "internal",
      url: "/gaming/#vrchat",
    });
    expect(resolveSatelliteAction({ url: "javascript:alert(1)" })).toEqual({ kind: "none" });
    expect(resolveSatelliteAction({})).toEqual({ kind: "none" });
  });
});

describe("Bluesky ATProto feed parser and relative timestamps", () => {
  test("parses valid author feed responses, caps to limit, and ignores malformed items", () => {
    const payload = {
      feed: [
        {
          post: {
            uri: "at://did:plc:abc/app.bsky.feed.post/3kxyz",
            author: { handle: "porkyoot.bsky.social", displayName: "Étoile" },
            record: { text: "Hello Snorklinverse!", createdAt: "2026-12-23T17:00:00.000Z" },
            likeCount: 12,
            repostCount: 3,
            replyCount: 1,
          },
        },
        { post: { uri: "bad-no-text" } },
        null,
      ],
    };

    const parsed = parseBlueskyAuthorFeed(payload, 4);
    expect(parsed).toHaveLength(1);
    expect(parsed[0]?.url).toBe("https://bsky.app/profile/porkyoot.bsky.social/post/3kxyz");
    expect(parsed[0]?.likeCount).toBe(12);
    expect(parseBlueskyAuthorFeed(null)).toEqual([]);
    expect(buildBlueskyPostUrl("porkyoot.bsky.social", "")).toBe(
      "https://bsky.app/profile/porkyoot.bsky.social",
    );
    expect(FALLBACK_BLUESKY_POSTS).toHaveLength(4);
  });

  test("formats relative dates in French and English across units", () => {
    const now = new Date("2026-12-23T18:00:00.000Z");
    expect(formatRelativeTime("2026-12-23T17:59:45.000Z", now, "fr")).toBe("à l'instant");
    expect(formatRelativeTime("2026-12-23T17:59:45.000Z", now, "en")).toBe("just now");
    expect(formatRelativeTime("2026-12-23T17:30:00.000Z", now, "fr")).toBe("il y a 30 min");
    expect(formatRelativeTime("2026-12-23T17:30:00.000Z", now, "en")).toBe("30m ago");
    expect(formatRelativeTime("2026-12-23T15:00:00.000Z", now, "fr")).toBe("il y a 3 h");
    expect(formatRelativeTime("2026-12-23T15:00:00.000Z", now, "en")).toBe("3h ago");
    expect(formatRelativeTime("2026-12-20T18:00:00.000Z", now, "fr")).toBe("il y a 3 j");
    expect(formatRelativeTime("2026-12-20T18:00:00.000Z", now, "en")).toBe("3d ago");
    expect(formatRelativeTime("2026-10-01T18:00:00.000Z", now, "fr")).toBe("il y a 2 mois");
    expect(formatRelativeTime("2026-10-01T18:00:00.000Z", now, "en")).toBe("2mo ago");
    expect(formatRelativeTime("not-a-date", now, "en")).toBe("");
  });
});

describe("Profile config and constellation palette tokens", () => {
  test("exposes bilingual hub profile copy and high-contrast brand bubble colors", () => {
    expect(HUB_PROFILE_DATA.bio.fr).toContain("Snorklin");
    expect(HUB_PROFILE_DATA.bio.en).toContain("pocket gargoyle");

    const dark = getConstellationTheme("dark");
    const light = getConstellationTheme("light");

    expect(dark.hubs.streaming.base).toBe("#F49EC5");
    expect(light.hubs.perso.base).toBe("#58D5E8");
    expect(resolveBrandBubbleColors("000000", dark).fill).toBe("#2D3250");
    expect(resolveBrandBubbleColors("FF90E8", dark).glyph).toBe(dark.iconGlyphDark);
    expect(resolveBrandBubbleColors("9146FF", light)).toEqual({
      fill: "#9146FF",
      glyph: light.iconGlyphLight,
    });
  });
});
