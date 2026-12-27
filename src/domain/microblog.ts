import type { Locale } from "../i18n/translator";
import type { BlueskyImage, BlueskyPost } from "./blueskyFeed";

export const SITE_ORIGIN = "https://pig.is";
export const POSSE_PLATFORMS = ["bluesky", "discord", "telegram"] as const;

export type PossePlatform = (typeof POSSE_PLATFORMS)[number];

type MicroblogImage = {
  readonly src: string;
  readonly alt: string;
  readonly width?: number | undefined;
  readonly height?: number | undefined;
};

type SyndicationReceipt = {
  readonly url?: string | undefined;
  readonly postedAt: string;
};

type SyndicationEntry = Partial<Record<PossePlatform, SyndicationReceipt>>;
export type SyndicationLedger = Readonly<Record<string, SyndicationEntry>>;

export type PossePost = {
  readonly slug: string;
  readonly publishedAt: string;
  readonly title?: string | undefined;
  readonly lang: "en" | "fr" | "bilingual";
  readonly body: string;
  readonly summaryFr?: string | undefined;
  readonly images: readonly MicroblogImage[];
  readonly tags: readonly string[];
  readonly canonicalPath?: string | undefined;
  readonly draft?: boolean | undefined;
};

export type MicroblogFeedItem = {
  readonly id: string;
  readonly slug?: string | undefined;
  readonly source: "posse" | "bluesky";
  readonly permalink: string;
  readonly canonicalUrl: string;
  readonly authorName: string;
  readonly title?: string | undefined;
  readonly textEn: string;
  readonly textFr?: string | undefined;
  readonly createdAt: string;
  readonly tags: readonly string[];
  readonly images: readonly BlueskyImage[];
  readonly syndication?: SyndicationEntry | undefined;
  readonly stats?: { readonly likes: number; readonly reposts: number; readonly replies: number } | undefined;
};

export function normalizeTag(raw: string): string {
  return raw.trim().replace(/^#+/, "");
}

export function buildPostPermalink(slug: string, canonicalPath?: string): string {
  if (canonicalPath !== undefined && canonicalPath.trim().length > 0) {
    const clean = canonicalPath.trim();
    return clean.startsWith("/") ? clean : `/${clean}`;
  }
  return `/posts/${slug}/`;
}

export function buildCanonicalPostUrl(slug: string, canonicalPath?: string): string {
  return `${SITE_ORIGIN}${buildPostPermalink(slug, canonicalPath)}`;
}

export function buildHashtagUrl(tag: string): string {
  const clean = normalizeTag(tag);
  return `https://bsky.app/hashtag/${encodeURIComponent(clean)}`;
}

export function resolvePostBody(
  post: { readonly textEn: string; readonly textFr?: string | undefined },
  locale: Locale,
): string {
  if (locale === "fr" && post.textFr !== undefined && post.textFr.trim().length > 0) {
    return post.textFr.trim();
  }
  return post.textEn.trim();
}

export function sortMicroblogPosts(posts: readonly PossePost[]): readonly PossePost[] {
  return posts
    .filter((post) => post.draft !== true)
    .sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));
}

export function resolveImageMimeType(src: string): string {
  const lower = src.toLowerCase().split("?")[0] ?? "";
  if (lower.endsWith(".webp")) return "image/webp";
  if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return "image/jpeg";
  if (lower.endsWith(".gif")) return "image/gif";
  if (lower.endsWith(".svg")) return "image/svg+xml";
  return "image/png";
}

function toFeedImages(images: readonly MicroblogImage[]): readonly BlueskyImage[] {
  return images.map((img) => ({
    thumb: img.src,
    fullsize: img.src,
    alt: img.alt,
    ...(img.width !== undefined ? { width: img.width } : {}),
    ...(img.height !== undefined ? { height: img.height } : {}),
  }));
}

function collectSyndicatedBlueskyUrls(ledger: SyndicationLedger): ReadonlySet<string> {
  const urls = new Set<string>();
  for (const entry of Object.values(ledger)) {
    const bskyUrl = entry.bluesky?.url?.trim();
    if (bskyUrl !== undefined && bskyUrl.length > 0) {
      urls.add(bskyUrl);
    }
  }
  return urls;
}

export function toPosseFeedItem(post: PossePost, ledger: SyndicationLedger): MicroblogFeedItem {
  const permalink = buildPostPermalink(post.slug, post.canonicalPath);
  const receipt = ledger[post.slug];
  return {
    id: `posse-${post.slug}`,
    slug: post.slug,
    source: "posse",
    permalink,
    canonicalUrl: `${SITE_ORIGIN}${permalink}`,
    authorName: "Étoile",
    ...(post.title !== undefined ? { title: post.title } : {}),
    textEn: post.body.trim(),
    ...(post.summaryFr !== undefined ? { textFr: post.summaryFr.trim() } : {}),
    createdAt: post.publishedAt,
    tags: post.tags.map(normalizeTag).filter((tag) => tag.length > 0),
    images: toFeedImages(post.images),
    ...(receipt !== undefined ? { syndication: receipt } : {}),
  };
}

export function toBlueskyFeedItem(post: BlueskyPost): MicroblogFeedItem {
  return {
    id: post.id,
    source: "bluesky",
    permalink: post.url,
    canonicalUrl: post.url,
    authorName: post.authorName,
    textEn: post.text,
    createdAt: post.createdAt,
    tags: [],
    images: post.images ?? [],
    syndication: { bluesky: { url: post.url, postedAt: post.createdAt } },
    stats: { likes: post.likeCount, reposts: post.repostCount, replies: post.replyCount },
  };
}

export function mergePosseAndBluesky(
  possePosts: readonly PossePost[],
  blueskyPosts: readonly BlueskyPost[],
  ledger: SyndicationLedger,
  limit = 6,
): readonly MicroblogFeedItem[] {
  const syndicatedUrls = collectSyndicatedBlueskyUrls(ledger);
  const posseItems = sortMicroblogPosts(possePosts).map((post) => toPosseFeedItem(post, ledger));
  const externalItems = blueskyPosts.filter((post) => !syndicatedUrls.has(post.url)).map(toBlueskyFeedItem);
  return [...posseItems, ...externalItems]
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
    .slice(0, limit);
}

export function buildAbsoluteAssetUrl(src: string): string {
  if (src.startsWith("https://") || src.startsWith("http://")) {
    return src;
  }
  const normalized = src.startsWith("/") ? src : `/${src}`;
  return `${SITE_ORIGIN}${normalized}`;
}

export function buildJsonFeedDocument(
  posts: readonly PossePost[],
  ledger: SyndicationLedger,
): Record<string, unknown> {
  const published = sortMicroblogPosts(posts);
  return {
    version: "https://jsonfeed.org/version/1.1",
    title: "Étoile's Microblog — pig.is",
    home_page_url: `${SITE_ORIGIN}/`,
    feed_url: `${SITE_ORIGIN}/feed.json`,
    description: "POSSE microblog notes, 3D/shader updates, and art by Étoile (@porkyoot).",
    authors: [{ name: "Étoile", url: `${SITE_ORIGIN}/` }],
    items: published.map((post) => {
      const url = buildCanonicalPostUrl(post.slug, post.canonicalPath);
      const tags = post.tags.map(normalizeTag).filter((tag) => tag.length > 0);
      const receipt = ledger[post.slug];
      return {
        id: url,
        url,
        ...(post.title !== undefined ? { title: post.title } : {}),
        content_text: post.body.trim(),
        date_published: post.publishedAt,
        ...(tags.length > 0 ? { tags } : {}),
        ...(post.images.length > 0
          ? {
              attachments: post.images.map((img) => ({
                url: buildAbsoluteAssetUrl(img.src),
                mime_type: resolveImageMimeType(img.src),
                title: img.alt,
              })),
            }
          : {}),
        ...(receipt !== undefined ? { _posse: { syndication: receipt } } : {}),
      };
    }),
  };
}
