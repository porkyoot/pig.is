import { describe, expect, it } from "vitest";
import {
  buildFallbackFeedEntry,
  isExcludedRssSource,
  parseRssOrAtomXml,
  type RssFeedSourceConfig,
  sortRssEntriesNewestFirst,
} from "../src/domain/rssParser";

const SAMPLE_SOURCE: RssFeedSourceConfig = {
  id: "nasa",
  name: "NASA",
  feedUrl: "https://www.nasa.gov/feed/",
  siteUrl: "https://www.nasa.gov",
  category: "Space",
  iconName: "rocket_launch",
  tone: "tertiary",
  maxItems: 3,
  fallbackTitle: "NASA News",
};

describe("parseRssOrAtomXml entity decoding, tags & URL resolution", () => {
  it("decodes CDATA, HTML tags, whitespace, and all XML entities", () => {
    const xml = `<rss><channel><item>
      <title type="html"><![CDATA[ <b>Webb &amp; &lt;Stars&gt; &quot;A&quot; &#39;B&#39; &apos;C&apos; &unknown;</b> ]]></title>
      <link>http://example.com/news</link>
      <pubDate>Tue, 22 Dec 2026 18:30:00 GMT</pubDate>
      <description><![CDATA[<p>Hello   <strong>world</strong>!</p>]]></description>
    </item></channel></rss>`;

    const entries = parseRssOrAtomXml(xml, SAMPLE_SOURCE);
    expect(entries).toHaveLength(1);
    const first = entries[0];
    expect(first?.title).toBe(`Webb & <Stars> "A" 'B' 'C' &unknown;`);
    expect(first?.url).toBe("http://example.com/news");
    expect(first?.publishedAt).toBe("2026-12-22");
    expect(first?.summary).toBe("Hello world !");
    expect(first?.id).toBe("nasa-0-webb-stars-a-b-");
    expect(first?.sourceId).toBe("nasa");
    expect(first?.sourceName).toBe("NASA");
    expect(first?.category).toBe("Space");
    expect(first?.iconName).toBe("rocket_launch");
    expect(first?.tone).toBe("tertiary");
    expect("imageUrl" in (first ?? {})).toBe(false);
  });

  it("prefers Atom rel=alternate link, falls back to href, guid, and siteUrl", () => {
    const xml = `<feed>
      <entry>
        <title>Alt Link</title>
        <link rel="self" href="https://example.com/self" />
        <link rel="alternate" href="https://example.com/alt?a=1&amp;b=2" />
        <updated>2026-11-15T10:00:00Z</updated>
      </entry>
      <entry>
        <title>Plain Href</title>
        <link href="https://example.com/plain" />
        <dc:date>not-a-real-date-xyz</dc:date>
      </entry>
      <item>
        <title>Guid &amp; Relative Fallback</title>
        <guid>https://example.com/guid</guid>
      </item>
    </feed>`;

    const entries = parseRssOrAtomXml(xml, SAMPLE_SOURCE);
    expect(entries.map((e) => e.url)).toEqual([
      "https://example.com/alt?a=1&b=2",
      "https://example.com/plain",
      "https://example.com/guid",
    ]);
    expect(entries[0]?.publishedAt).toBe("2026-11-15");
    expect(entries[1]?.publishedAt).toBe("not-a-real");
    expect(entries[2]?.publishedAt).toBe("");

    const relXml = `<rss><item><title>Relative</title><link>/local-path</link></item></rss>`;
    expect(parseRssOrAtomXml(relXml, SAMPLE_SOURCE)[0]?.url).toBe("https://www.nasa.gov");
  });

  it("skips empty-title blocks, enforces maxItems, and truncates summaries over 150 chars", () => {
    const exact150 = "a".repeat(150);
    const over150 = `${"b".repeat(147)}XYZ9`;
    const xml = `<rss>
      <item><title>   </title><link>https://example.com/skip</link></item>
      <item><title>Item One</title><summary>${exact150}</summary></item>
      <item><title>Item Two</title><media:description>${over150}</media:description></item>
      <item><title>Item Three</title><published></published><updated>2026-12-01T00:00:00Z</updated></item>
      <item><title>Item Four Overflow</title></item>
    </rss>`;

    const entries = parseRssOrAtomXml(xml, SAMPLE_SOURCE);
    expect(entries).toHaveLength(3);
    expect(entries[0]?.id).toBe("nasa-1-item-one");
    expect(entries[0]?.summary).toBe(exact150);
    expect(entries[1]?.summary).toBe(`${"b".repeat(147)}…`);
    expect(entries[2]?.publishedAt).toBe("2026-12-01");
  });
});

describe("parseRssOrAtomXml featured image extraction", () => {
  it("extracts media:thumbnail, media:content, enclosure (both orders), img, escaped img, and yt:videoId", () => {
    const cases: readonly [string, string][] = [
      [
        `<media:thumbnail width="480" url="http://img.test/a.jpg?w=1&amp;h=2" />`,
        "http://img.test/a.jpg?w=1&h=2",
      ],
      [`<media:content medium="image" url="http://img.test/b.webp?q=80" />`, "http://img.test/b.webp?q=80"],
      [
        `<enclosure length="1024" url="http://img.test/c.png" extra="1" type="image/png" />`,
        "http://img.test/c.png",
      ],
      [
        `<enclosure length="1024" type="image/jpeg" extra="1" url="http://img.test/d.jpg" />`,
        "http://img.test/d.jpg",
      ],
      [
        `<description><![CDATA[<img alt="x" src="http://img.test/e.png" />]]></description>`,
        "http://img.test/e.png",
      ],
      [`<description>&lt;img alt=1 src='http://img.test/f.jpg'&gt;</description>`, "http://img.test/f.jpg"],
      [`<yt:videoId> abc/123 </yt:videoId>`, "https://i.ytimg.com/vi/abc%2F123/hqdefault.jpg"],
    ];

    for (const [snippet, expected] of cases) {
      const xml = `<item xml:lang="en"><title>Pic</title>${snippet}</item>`;
      const parsed = parseRssOrAtomXml(xml, SAMPLE_SOURCE);
      expect(parsed[0]?.imageUrl).toBe(expected);
    }

    const emptyYt = parseRssOrAtomXml(
      `<item><title>NoPic</title><yt:videoId>   </yt:videoId></item>`,
      SAMPLE_SOURCE,
    );
    expect(emptyYt[0]?.imageUrl).toBeUndefined();
  });
});

describe("buildFallbackFeedEntry & sortRssEntriesNewestFirst", () => {
  it("builds fallback entry and sorts entries newest first without mutating input", () => {
    const fallback = buildFallbackFeedEntry(SAMPLE_SOURCE);
    expect(fallback).toEqual({
      id: "nasa-fallback",
      sourceId: "nasa",
      sourceName: "NASA",
      lang: "en",
      category: "Space",
      iconName: "rocket_launch",
      tone: "tertiary",
      title: "NASA News",
      url: "https://www.nasa.gov",
      publishedAt: "",
      summary: "https://www.nasa.gov",
    });

    const older = { ...fallback, id: "a", publishedAt: "2026-01-01" };
    const newer = { ...fallback, id: "b", publishedAt: "2026-12-20" };
    const input = [older, newer];
    const sorted = sortRssEntriesNewestFirst(input);
    expect(sorted.map((e) => e.id)).toEqual(["b", "a"]);
    expect(input.map((e) => e.id)).toEqual(["a", "b"]);
  });

  it("excludes Linus Tech Tips and Hacker News while keeping allowed science & French feeds", () => {
    expect(isExcludedRssSource({ ...SAMPLE_SOURCE, id: "hacker-news", name: "Hacker News" })).toBe(true);
    expect(isExcludedRssSource({ ...SAMPLE_SOURCE, feedUrl: "https://news.ycombinator.com/rss" })).toBe(true);
    expect(isExcludedRssSource({ ...SAMPLE_SOURCE, id: "ltt", name: "Linus Tech Tips" })).toBe(true);
    expect(isExcludedRssSource({ ...SAMPLE_SOURCE, id: "computerphile", name: "Computerphile" })).toBe(false);
    expect(
      isExcludedRssSource({
        ...SAMPLE_SOURCE,
        id: "journal-du-hacker-blog",
        name: "Journal du hacker (Blog)",
      }),
    ).toBe(false);
  });
});
