import type { GamingTone } from "./gaming";

export type RssFeedLang = "fr" | "en";

export type RssFeedSourceConfig = {
  readonly id: string;
  readonly name: string;
  readonly lang?: RssFeedLang | undefined;
  readonly feedUrl: string;
  readonly siteUrl: string;
  readonly category: string;
  readonly iconName: string;
  readonly tone: GamingTone;
  readonly maxItems: number;
  readonly fallbackTitle: string;
};

export type RssFeedEntry = {
  readonly id: string;
  readonly sourceId: string;
  readonly sourceName: string;
  readonly lang?: RssFeedLang | undefined;
  readonly category: string;
  readonly iconName: string;
  readonly tone: GamingTone;
  readonly title: string;
  readonly url: string;
  readonly publishedAt: string;
  readonly summary: string;
  readonly imageUrl?: string | undefined;
};

const XML_ENTITIES: Readonly<Record<string, string>> = {
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#39;": "'",
  "&apos;": "'",
};

function decodeXmlEntities(raw: string): string {
  return raw.replace(/&(amp|lt|gt|quot|apos|#39);/g, (m) => XML_ENTITIES[m] ?? m);
}

function decodeXmlText(raw: string): string {
  const withoutCdata = raw.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1");
  const stripped = withoutCdata.replace(/<[^>]+>/g, " ");
  return decodeXmlEntities(stripped).replace(/\s+/g, " ").trim();
}

function extractTagValue(block: string, tagNames: readonly string[]): string {
  for (const tag of tagNames) {
    const regex = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`, "i");
    const match = regex.exec(block);
    if (match?.[1] !== undefined) {
      const cleaned = decodeXmlText(match[1]);
      if (cleaned.length > 0) {
        return cleaned;
      }
    }
  }
  return "";
}

function extractLinkHref(block: string): string {
  const atomAlt = /<link\b[^>]*rel=["']alternate["'][^>]*href=["']([^"']+)["'][^>]*\/?>/i.exec(block);
  if (atomAlt?.[1] !== undefined) {
    return decodeXmlText(atomAlt[1]);
  }
  const atomHref = /<link\b[^>]*href=["']([^"']+)["'][^>]*\/?>/i.exec(block);
  if (atomHref?.[1] !== undefined) {
    return decodeXmlText(atomHref[1]);
  }
  return extractTagValue(block, ["link", "guid"]);
}

function extractFeaturedImageUrl(block: string): string | undefined {
  const patterns: readonly RegExp[] = [
    /<media:thumbnail\b[^>]*url=["'](https?:\/\/[^"']+)["']/i,
    /<media:content\b[^>]*url=["'](https?:\/\/[^"']+\.(?:jpg|jpeg|png|webp)[^"']*)["']/i,
    /<enclosure\b[^>]*url=["'](https?:\/\/[^"']+)["'][^>]*type=["']image\//i,
    /<enclosure\b[^>]*type=["']image\/[^"']*["'][^>]*url=["'](https?:\/\/[^"']+)["']/i,
    /<img\b[^>]*src=["'](https?:\/\/[^"']+)["']/i,
    /&lt;img\b[^&]*src=(?:&quot;|["'])(https?:\/\/[^"'&\s]+)/i,
  ];
  for (const regex of patterns) {
    const match = regex.exec(block);
    if (match?.[1] !== undefined) {
      return decodeXmlEntities(match[1]);
    }
  }
  const ytId = /<yt:videoId>([^<]+)<\/yt:videoId>/i.exec(block)?.[1]?.trim();
  if (ytId !== undefined && ytId.length > 0) {
    return `https://i.ytimg.com/vi/${encodeURIComponent(ytId)}/hqdefault.jpg`;
  }
  return undefined;
}

function normalizeIsoDate(raw: string): string {
  if (raw.length === 0) {
    return "";
  }
  const parsed = Date.parse(raw);
  if (!Number.isFinite(parsed)) {
    return raw.slice(0, 10);
  }
  return new Date(parsed).toISOString().slice(0, 10);
}

function buildEntryFromBlock(block: string, index: number, source: RssFeedSourceConfig): RssFeedEntry | null {
  const title = extractTagValue(block, ["title"]);
  const rawUrl = extractLinkHref(block);
  const url = rawUrl.startsWith("https://") || rawUrl.startsWith("http://") ? rawUrl : source.siteUrl;
  if (title.length === 0) {
    return null;
  }
  const rawDate = extractTagValue(block, ["published", "updated", "pubDate", "dc:date"]);
  const rawSummary = extractTagValue(block, ["media:description", "summary", "description"]);
  const summary = rawSummary.length > 150 ? `${rawSummary.slice(0, 147)}…` : rawSummary;
  const imageUrl = extractFeaturedImageUrl(block);

  return {
    id: `${source.id}-${String(index)}-${title
      .slice(0, 24)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")}`,
    sourceId: source.id,
    sourceName: source.name,
    lang: source.lang ?? "en",
    category: source.category,
    iconName: source.iconName,
    tone: source.tone,
    title,
    url,
    publishedAt: normalizeIsoDate(rawDate),
    summary,
    ...(imageUrl !== undefined ? { imageUrl } : {}),
  };
}

export function parseRssOrAtomXml(xml: string, source: RssFeedSourceConfig): readonly RssFeedEntry[] {
  const blocks = [...xml.matchAll(/<(?:item|entry)\b[^>]*>([\s\S]*?)<\/(?:item|entry)>/gi)].map(
    (m) => m[1] ?? "",
  );
  const entries: RssFeedEntry[] = [];
  for (let i = 0; i < blocks.length && entries.length < source.maxItems; i += 1) {
    const built = buildEntryFromBlock(blocks[i] ?? "", i, source);
    if (built !== null) {
      entries.push(built);
    }
  }
  return entries;
}

export function buildFallbackFeedEntry(source: RssFeedSourceConfig): RssFeedEntry {
  return {
    id: `${source.id}-fallback`,
    sourceId: source.id,
    sourceName: source.name,
    lang: source.lang ?? "en",
    category: source.category,
    iconName: source.iconName,
    tone: source.tone,
    title: source.fallbackTitle,
    url: source.siteUrl,
    publishedAt: "",
    summary: source.siteUrl,
  };
}

const EXCLUDED_SOURCE_PATTERNS: readonly RegExp[] = [
  /\blinus\s*tech\s*tips\b/i,
  /\bhacker\s*news\b/i,
  /\bhacker-news\b/i,
  /news\.ycombinator\.com/i,
  /hnrss\.org/i,
];

export function isExcludedRssSource(source: RssFeedSourceConfig): boolean {
  const haystack = `${source.id} ${source.name} ${source.feedUrl} ${source.siteUrl}`;
  return EXCLUDED_SOURCE_PATTERNS.some((pattern) => pattern.test(haystack));
}

export function sortRssEntriesNewestFirst(entries: readonly RssFeedEntry[]): readonly RssFeedEntry[] {
  return [...entries].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}
