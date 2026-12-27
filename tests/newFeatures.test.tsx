import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, test } from "vitest";
import { SharePageFab } from "../src/components/molecules/SharePageFab";
import { PawpadsAccessoriesCard } from "../src/components/organisms/PawpadsAccessoriesCard";
import { SoftwareStackCard } from "../src/components/organisms/SoftwareStackCard";
import { TechRssFeedCard } from "../src/components/organisms/TechRssFeedCard";
import {
  clampSphereFov,
  clampSpherePitch,
  DEFAULT_SPHERE_CAMERA,
  projectSpherePoint,
  SKY_SPHERE_PLACEMENTS,
} from "../src/domain/celestialSphere";
import {
  buildFallbackGithubActivity,
  mapLatestGithubRepos,
  parseGithubContributionsHtml,
} from "../src/domain/githubActivity";
import {
  buildFallbackFeedEntry,
  parseRssOrAtomXml,
  type RssFeedSourceConfig,
  sortRssEntriesNewestFirst,
} from "../src/domain/rssParser";
import { ConstellationSparklePool } from "../src/runtime/constellationSparkles";
import { parseCuteEmojiText } from "../src/tokens/emojiPack";
import { resolveSoftwareIconAsset } from "../src/tokens/softwareIcons";

const SAMPLE_SOURCE: RssFeedSourceConfig = {
  id: "nasa-news",
  name: "NASA",
  feedUrl: "https://www.nasa.gov/rss/dyn/breaking_news.rss",
  siteUrl: "https://www.nasa.gov/news/",
  category: "NASA",
  iconName: "satellite_alt",
  tone: "secondary",
  maxItems: 3,
  fallbackTitle: "NASA Fallback",
};

beforeAll(() => {
  const originalAttach = HTMLElement.prototype.attachInternals;
  HTMLElement.prototype.attachInternals = function attachInternalsWithStates() {
    const base = typeof originalAttach === "function" ? originalAttach.call(this) : ({} as ElementInternals);
    if (!("states" in base) || base.states === undefined) {
      Object.defineProperty(base, "states", { value: new Set<string>(), configurable: true });
    }
    return base;
  };
});

afterEach(() => {
  cleanup();
});

describe("RSS, GitHub activity, celestial sphere, and emoji pack domain modules", () => {
  test("parses RSS and Atom feeds and sorts newest entries first", () => {
    const rssXml = `<rss><channel>
      <item><title><![CDATA[Hubble &amp; JWST]]></title><link>https://www.nasa.gov/p1</link><pubDate>Tue, 15 Dec 2026 10:00:00 GMT</pubDate><enclosure url="https://www.nasa.gov/img1.jpg" type="image/jpeg" /><description>Exoplanet news</description></item>
      <item><title>Mars Rover</title><link>https://www.nasa.gov/p2</link><pubDate>Mon, 21 Dec 2026 12:00:00 GMT</pubDate><yt:videoId>abc123XYZ</yt:videoId><description>Dust storm study</description></item>
    </channel></rss>`;
    const parsed = sortRssEntriesNewestFirst(parseRssOrAtomXml(rssXml, SAMPLE_SOURCE));
    expect(parsed).toHaveLength(2);
    expect(parsed[0]?.title).toBe("Mars Rover");
    expect(parsed[0]?.imageUrl).toBe("https://i.ytimg.com/vi/abc123XYZ/hqdefault.jpg");
    expect(parsed[1]?.title).toBe("Hubble & JWST");
    expect(parsed[1]?.imageUrl).toBe("https://www.nasa.gov/img1.jpg");
    expect(buildFallbackFeedEntry(SAMPLE_SOURCE).title).toBe("NASA Fallback");
    expect(resolveSoftwareIconAsset("blender")).toBe("/icons/software/blender.svg");
    expect(resolveSoftwareIconAsset("unknown-tool")).toBeUndefined();
  });

  test("parses GitHub contribution HTML and maps latest non-fork repositories", () => {
    const html = `
      <h2>503 contributions in the last year</h2>
      <td data-date="2026-12-18" data-level="3"></td>
      <td data-date="2026-12-19" data-level="4"></td>
    `;
    const activity = parseGithubContributionsHtml(html, "porkyoot");
    expect(activity.totalContributions).toBe(503);
    expect(activity.days).toHaveLength(2);
    expect(activity.days[1]?.level).toBe(4);
    expect(buildFallbackGithubActivity("porkyoot").days).toHaveLength(140);

    const repos = mapLatestGithubRepos([
      { name: "forked", fork: true },
      {
        name: "globaltheme",
        html_url: "https://github.com/porkyoot/globaltheme",
        language: "Python",
        stargazers_count: 5,
        updated_at: "2026-12-13T10:00:00Z",
        description: "M3E theme sync",
      },
    ]);
    expect(repos).toHaveLength(1);
    expect(repos[0]?.repoName).toBe("globaltheme");
  });

  test("projects inner celestial sky sphere points and parses cute bio emojis", () => {
    expect(SKY_SPHERE_PLACEMENTS.some((p) => p.id === "belly-star" && p.inGalaxy)).toBe(true);
    expect(clampSphereFov(10)).toBe(38);
    expect(clampSphereFov(180)).toBe(96);
    expect(clampSpherePitch(3)).toBeLessThan(Math.PI * 0.5);

    const center = projectSpherePoint({
      raRad: 0,
      decRad: 0.08,
      camera: DEFAULT_SPHERE_CAMERA,
      width: 600,
      height: 400,
    });
    expect(center.visible).toBe(true);
    expect(Math.round(center.x)).toBe(300);

    const behind = projectSpherePoint({
      raRad: Math.PI,
      decRad: 0,
      camera: DEFAULT_SPHERE_CAMERA,
      width: 600,
      height: 400,
    });
    expect(behind.visible).toBe(false);

    const segments = parseCuteEmojiText("✨ Snorklin 🐷");
    expect(segments.filter((s) => s.kind === "emoji").map((s) => s.id)).toEqual(["sparkles", "pig"]);

    const pool = new ConstellationSparklePool();
    pool.detectCollisions(
      [
        { id: "a", radius: 20, x: 0, y: 0, vx: 2, vy: 0 },
        { id: "b", radius: 20, x: 35, y: 0, vx: -2, vy: 0 },
      ],
      1000,
      false,
    );
    expect(pool).toBeInstanceOf(ConstellationSparklePool);
  });

  test("renders SharePageFab, PawpadsAccessoriesCard, TechRssFeedCard, and SoftwareStackCard", () => {
    render(
      <>
        <SharePageFab initialLocale="en" />
        <PawpadsAccessoriesCard locale="en" />
        <TechRssFeedCard
          sources={[SAMPLE_SOURCE]}
          entries={[buildFallbackFeedEntry(SAMPLE_SOURCE)]}
          initialLocale="en"
        />
        <SoftwareStackCard
          groups={[
            {
              id: "g1",
              iconName: "vrpano",
              tone: "secondary",
              title: { fr: "VR", en: "VR Stack" },
              apps: [{ name: "WayVR", source: "pacman", note: { fr: "Overlay", en: "Overlay" } }],
            },
          ]}
          initialLocale="en"
        />
      </>,
    );

    expect(screen.getByRole("button", { name: "Share or copy page link" }).getAttribute("aria-label")).toBe(
      "Share or copy page link",
    );
    expect(screen.getByText("pawpads_items.txt").textContent).toBe("pawpads_items.txt");
    expect(screen.getByText("NASA Fallback").textContent).toBe("NASA Fallback");
    expect(screen.getByText("WayVR").textContent).toBe("WayVR");
    const nasaBtn = screen.getAllByText("NASA")[0];
    if (nasaBtn !== undefined) {
      fireEvent.click(nasaBtn);
    }
    expect(screen.getByText("NASA Fallback").textContent).toBe("NASA Fallback");
  });
});
