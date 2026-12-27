import { describe, expect, it } from "vitest";
import {
  type ArtworkItem,
  extractArtworkVersions,
  filterArtworks,
  filterGumroadAssets,
  type GumroadAssetItem,
  getAvailableGumroadFilters,
  STOREFRONT_PORTALS,
  sortArtworks,
} from "../src/domain/creative";
import {
  buildYoutubeNoCookieEmbedUrl,
  mergeGithubRepoStats,
  mergeYoutubeOEmbed,
  type TechProjectYaml,
  type TechYoutubeYaml,
} from "../src/domain/tech";

const GUMROAD_FIXTURES: readonly GumroadAssetItem[] = [
  {
    id: "g-shader",
    category: "shader",
    isFree: true,
    priceLabel: "Free",
    previewImage: "/images/etoile/profile-avatar.webp",
    gumroadUrl: "https://porky00t.gumroad.com/l/1",
    title: { fr: "Shader", en: "Shader" },
    summary: { fr: "S", en: "S" },
    techTags: ["HLSL"],
  },
  {
    id: "g-vfx",
    category: "animation-vfx",
    isFree: false,
    priceLabel: "€5",
    previewImage: "/images/etoile/profile-avatar.webp",
    gumroadUrl: "https://porky00t.gumroad.com/l/2",
    title: { fr: "VFX", en: "VFX" },
    summary: { fr: "V", en: "V" },
    techTags: ["VFX"],
  },
  {
    id: "g-prop",
    category: "props-3d",
    isFree: false,
    priceLabel: "€10",
    previewImage: "/images/etoile/profile-avatar.webp",
    gumroadUrl: "https://porky00t.gumroad.com/l/3",
    title: { fr: "Prop", en: "Prop" },
    summary: { fr: "P", en: "P" },
    techTags: ["3D"],
  },
];

const ARTWORK_FIXTURES: readonly ArtworkItem[] = [
  {
    id: "a1",
    category: "character-art",
    version: "v3",
    platform: "gallery",
    imageSrc: "/images/etoile/profile-avatar.webp",
    artist: "@FairyRolls",
    title: { fr: "A1", en: "A1" },
    caption: { fr: "C1", en: "C1" },
  },
  {
    id: "a2",
    category: "character-art",
    version: "v1",
    platform: "furaffinity",
    imageSrc: "/images/etoile/profile-avatar.webp",
    artist: "@GhostBellies",
    title: { fr: "A2", en: "A2" },
    caption: { fr: "C2", en: "C2" },
  },
  {
    id: "a3",
    category: "vrchat-screenshots",
    version: "v3",
    platform: "vrchat",
    imageSrc: "/images/etoile/profile-avatar.webp",
    artist: "@porkyoot",
    title: { fr: "A3", en: "A3" },
    caption: { fr: "C3", en: "C3" },
  },
  {
    id: "a4",
    category: "logos-badges",
    platform: "deviantart",
    imageSrc: "/images/etoile/profile-avatar.webp",
    artist: "@porkyoot",
    title: { fr: "A4", en: "A4" },
    caption: { fr: "C4", en: "C4" },
  },
];

describe("creative domain portals, filters & version extraction", () => {
  it("exposes all four storefront portals without SoundCloud and with localized copy", () => {
    expect(STOREFRONT_PORTALS.map((p) => [p.id, p.brandKey, p.handle, p.url])).toEqual([
      ["portal-gumroad", "gumroad", "@porky00t", "https://porky00t.gumroad.com"],
      ["portal-furaffinity", "furaffinity", "@porkyoot", "https://www.furaffinity.net/user/porkyoot"],
      ["portal-deviantart", "deviantart", "@porkyoot", "https://www.deviantart.com/porkyoot"],
      ["portal-github", "github", "@porkyoot", "https://github.com/porkyoot"],
    ]);
    for (const portal of STOREFRONT_PORTALS) {
      expect(portal.title.fr.length).toBeGreaterThan(3);
      expect(portal.title.en.length).toBeGreaterThan(3);
      expect(portal.note.fr.length).toBeGreaterThan(10);
      expect(portal.note.en.length).toBeGreaterThan(10);
    }
  });

  it("filters Gumroad assets and hides empty or single-category filter chips", () => {
    expect(filterGumroadAssets(GUMROAD_FIXTURES, "all").map((i) => i.id)).toEqual([
      "g-shader",
      "g-vfx",
      "g-prop",
    ]);
    expect(filterGumroadAssets(GUMROAD_FIXTURES, "free").map((i) => i.id)).toEqual(["g-shader"]);
    expect(filterGumroadAssets(GUMROAD_FIXTURES, "shader").map((i) => i.id)).toEqual(["g-shader"]);
    expect(filterGumroadAssets(GUMROAD_FIXTURES, "animation-vfx").map((i) => i.id)).toEqual(["g-vfx"]);
    expect(filterGumroadAssets(GUMROAD_FIXTURES, "props-3d").map((i) => i.id)).toEqual(["g-prop"]);
    expect(getAvailableGumroadFilters(GUMROAD_FIXTURES)).toEqual([
      "all",
      "shader",
      "animation-vfx",
      "props-3d",
      "free",
    ]);
    expect(getAvailableGumroadFilters(GUMROAD_FIXTURES.slice(1, 2))).toEqual([]);
  });

  it("filters artworks by category, version, and combined criteria, sorts, and extracts versions", () => {
    expect(filterArtworks(ARTWORK_FIXTURES, "all").map((a) => a.id)).toEqual(["a1", "a2", "a3", "a4"]);
    expect(filterArtworks(ARTWORK_FIXTURES, "character-art").map((a) => a.id)).toEqual(["a1", "a2"]);
    expect(filterArtworks(ARTWORK_FIXTURES, "all", "v3").map((a) => a.id)).toEqual(["a1", "a3"]);
    expect(filterArtworks(ARTWORK_FIXTURES, "character-art", "v1").map((a) => a.id)).toEqual(["a2"]);
    expect(filterArtworks(ARTWORK_FIXTURES, "logos-badges", "v2")).toEqual([]);
    expect(extractArtworkVersions(ARTWORK_FIXTURES)).toEqual(["v1", "v3"]);
    expect(sortArtworks(ARTWORK_FIXTURES).map((a) => a.id)).toEqual(["a1", "a2", "a3", "a4"]);
  });
});

describe("tech domain GitHub stats, YouTube oEmbed & embed URLs", () => {
  it("merges GitHub stats case-insensitively and guards against invalid API fields", () => {
    const projects: readonly TechProjectYaml[] = [
      {
        id: "p1",
        repoName: "Pig.Is",
        url: "https://github.com/porkyoot/pig.is",
        languages: ["TypeScript"],
        fallbackStars: 5,
        fallbackUpdated: "2026-10-01",
        summary: { fr: "Site", en: "Site" },
      },
      {
        id: "p2",
        repoName: "FallbackOnly",
        url: "https://github.com/porkyoot/fallback",
        languages: ["Rust"],
        fallbackStars: 9,
        fallbackUpdated: "2026-09-15",
        summary: { fr: "F", en: "F" },
      },
    ];

    const merged = mergeGithubRepoStats(projects, [
      { name: "", stargazers_count: 99 },
      { name: 123, stargazers_count: 99 },
      {
        name: "pig.is",
        stargazers_count: 42,
        updated_at: "2026-12-24T10:00:00Z",
        html_url: "https://github.com/porkyoot/pig.is",
      },
      {
        name: "fallbackonly",
        stargazers_count: Number.POSITIVE_INFINITY,
        updated_at: "2026-12",
        html_url: "http://insecure.test/fallback",
      },
    ]);

    expect(merged[0]).toMatchObject({
      id: "p1",
      stars: 42,
      updatedAt: "2026-12-24",
      url: "https://github.com/porkyoot/pig.is",
    });
    expect(merged[1]).toMatchObject({
      id: "p2",
      stars: 9,
      updatedAt: "2026-09-15",
      url: "https://github.com/porkyoot/fallback",
    });
  });

  it("merges YouTube oEmbed with trim/https validation and builds nocookie embed URLs", () => {
    const entry: TechYoutubeYaml = {
      id: "yt1",
      url: "https://youtu.be/abc",
      videoId: "abc",
      tag: "space",
      fallbackChannel: "NASA",
      fallbackTitle: "Fallback Title",
      fallbackThumbnail: "https://i.ytimg.com/vi/abc/hqdefault.jpg",
      note: { fr: "Note", en: "Note" },
    };

    expect(mergeYoutubeOEmbed(entry, null)).toEqual({
      id: "yt1",
      url: "https://youtu.be/abc",
      videoId: "abc",
      tag: "space",
      channel: "NASA",
      title: "Fallback Title",
      thumbnailUrl: "https://i.ytimg.com/vi/abc/hqdefault.jpg",
      note: { fr: "Note", en: "Note" },
    });

    const trimmed = mergeYoutubeOEmbed(entry, {
      title: "  Live Title  ",
      author_name: "  PBS Space Time  ",
      thumbnail_url: "https://i.ytimg.com/vi/abc/maxresdefault.jpg",
    });
    expect(trimmed.title).toBe("Live Title");
    expect(trimmed.channel).toBe("PBS Space Time");
    expect(trimmed.thumbnailUrl).toBe("https://i.ytimg.com/vi/abc/maxresdefault.jpg");

    const invalid = mergeYoutubeOEmbed(entry, {
      title: "   ",
      author_name: "   ",
      thumbnail_url: "http://insecure.example/thumb.jpg",
    });
    expect(invalid.title).toBe("Fallback Title");
    expect(invalid.channel).toBe("NASA");
    expect(invalid.thumbnailUrl).toBe("https://i.ytimg.com/vi/abc/hqdefault.jpg");

    expect(buildYoutubeNoCookieEmbedUrl("  ab/c?1  ")).toBe(
      "https://www.youtube-nocookie.com/embed/ab%2Fc%3F1?autoplay=1&rel=0",
    );
  });
});
