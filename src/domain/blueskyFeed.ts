import type { Locale } from "../i18n/translator";

export const BLUESKY_ACTOR = "porkyoot.bsky.social";
export const BLUESKY_PROFILE_URL = `https://bsky.app/profile/${BLUESKY_ACTOR}`;
export const BLUESKY_FEED_ENDPOINT = `https://public.api.bsky.app/xrpc/app.bsky.feed.getAuthorFeed?actor=${BLUESKY_ACTOR}&filter=posts_no_replies&limit=12`;

export type BlueskyImage = {
  readonly thumb: string;
  readonly fullsize: string;
  readonly alt: string;
  readonly width?: number | undefined;
  readonly height?: number | undefined;
};

export type BlueskyPost = {
  readonly id: string;
  readonly url: string;
  readonly authorHandle: string;
  readonly authorName: string;
  readonly text: string;
  readonly createdAt: string;
  readonly likeCount: number;
  readonly repostCount: number;
  readonly replyCount: number;
  readonly images?: readonly BlueskyImage[] | undefined;
};

export const FALLBACK_BLUESKY_POSTS: readonly BlueskyPost[] = [
  {
    id: "fallback-1",
    url: BLUESKY_PROFILE_URL,
    authorHandle: BLUESKY_ACTOR,
    authorName: "Étoile",
    text: "Polishing the cosmic constellation hub on pig.is ✨ Candy XP glass, Frutiger Aero orbs & WebGL stars!",
    createdAt: "2026-12-23T15:00:00.000Z",
    likeCount: 24,
    repostCount: 5,
    replyCount: 3,
  },
  {
    id: "fallback-2",
    url: BLUESKY_PROFILE_URL,
    authorHandle: BLUESKY_ACTOR,
    authorName: "Étoile",
    text: "Tinkering with MToon shaders & VRChat lighting setups — lemon candy fuel at 100% 🍋⭐",
    createdAt: "2026-12-22T20:30:00.000Z",
    likeCount: 31,
    repostCount: 7,
    replyCount: 4,
  },
  {
    id: "fallback-3",
    url: BLUESKY_PROFILE_URL,
    authorHandle: BLUESKY_ACTOR,
    authorName: "Étoile",
    text: "New JWST deep-field images just dropped and my pocket-gargoyle astrophysics brain is buzzing.",
    createdAt: "2026-12-21T17:10:00.000Z",
    likeCount: 19,
    repostCount: 4,
    replyCount: 2,
  },
  {
    id: "fallback-4",
    url: BLUESKY_PROFILE_URL,
    authorHandle: BLUESKY_ACTOR,
    authorName: "Étoile",
    text: "Catch the next cozy VRChat / Minecraft stream pings on Bluesky, Discord & Telegram!",
    createdAt: "2026-12-20T18:45:00.000Z",
    likeCount: 16,
    repostCount: 2,
    replyCount: 1,
  },
];

function asRecord(value: unknown): Record<string, unknown> | null {
  return typeof value === "object" && value !== null ? (value as Record<string, unknown>) : null;
}

function readString(record: Record<string, unknown> | null, key: string): string | null {
  const val = record?.[key];
  return typeof val === "string" && val.trim().length > 0 ? val.trim() : null;
}

function readCount(record: Record<string, unknown> | null, key: string): number {
  const val = record?.[key];
  return typeof val === "number" && Number.isFinite(val) && val >= 0 ? Math.trunc(val) : 0;
}

function readPositiveInt(record: Record<string, unknown> | null, key: string): number | undefined {
  const val = record?.[key];
  return typeof val === "number" && Number.isFinite(val) && val > 0 ? Math.trunc(val) : undefined;
}

function isSafeImageUrl(url: string | null): url is string {
  return url !== null && (url.startsWith("https://") || url.startsWith("/"));
}

function normalizeBlueskyText(raw: string): string {
  return raw.replace(/#{2,}/g, "#");
}

function parseSingleImage(raw: unknown): BlueskyImage | null {
  const rec = asRecord(raw);
  const thumb = readString(rec, "thumb");
  const fullsize = readString(rec, "fullsize") ?? thumb;
  if (!isSafeImageUrl(thumb) || !isSafeImageUrl(fullsize)) {
    return null;
  }
  const aspect = asRecord(rec?.aspectRatio);
  const width = readPositiveInt(aspect, "width");
  const height = readPositiveInt(aspect, "height");
  const altRaw = rec?.alt;
  const alt = typeof altRaw === "string" ? altRaw.trim() : "";
  return {
    thumb,
    fullsize,
    alt,
    ...(width !== undefined ? { width } : {}),
    ...(height !== undefined ? { height } : {}),
  };
}

function parseEmbedImages(embed: unknown): readonly BlueskyImage[] {
  const rec = asRecord(embed);
  if (rec === null) {
    return [];
  }
  const mediaRec = asRecord(rec.media);
  let rawList: readonly unknown[] | null = null;
  if (Array.isArray(rec.images)) {
    rawList = rec.images;
  } else if (Array.isArray(mediaRec?.images)) {
    rawList = mediaRec.images;
  }

  if (rawList !== null) {
    return rawList
      .map(parseSingleImage)
      .filter((img): img is BlueskyImage => img !== null)
      .slice(0, 4);
  }

  const videoThumb = readString(rec, "thumbnail") ?? readString(mediaRec, "thumbnail");
  if (isSafeImageUrl(videoThumb)) {
    const alt = readString(rec, "alt") ?? readString(mediaRec, "alt") ?? "";
    return [{ thumb: videoThumb, fullsize: videoThumb, alt }];
  }
  return [];
}

export function buildBlueskyPostUrl(handle: string, atUri: string): string {
  const cleanHandle = handle.trim().replace(/^@+/, "").split("#")[0] ?? BLUESKY_ACTOR;
  const safeHandle = cleanHandle.length > 0 ? cleanHandle : BLUESKY_ACTOR;
  const parts = atUri.split("/");
  const rawRkey = parts[parts.length - 1];
  const rkey = rawRkey !== undefined ? (rawRkey.split("#")[0]?.trim() ?? "") : "";
  if (rkey.length === 0) {
    return `https://bsky.app/profile/${safeHandle}`;
  }
  return `https://bsky.app/profile/${safeHandle}/post/${rkey}`;
}

function parseFeedItem(item: unknown): BlueskyPost | null {
  const wrapper = asRecord(item);
  const post = asRecord(wrapper?.post);
  if (post === null) {
    return null;
  }
  const uri = readString(post, "uri");
  const author = asRecord(post.author);
  const record = asRecord(post.record);
  const rawText = readString(record, "text");
  const createdAt = readString(record, "createdAt");
  const images = parseEmbedImages(post.embed);
  if (uri === null || createdAt === null || (rawText === null && images.length === 0)) {
    return null;
  }
  const authorHandle = readString(author, "handle") ?? BLUESKY_ACTOR;
  const authorName = readString(author, "displayName") ?? "Étoile";
  return {
    id: uri,
    url: buildBlueskyPostUrl(authorHandle, uri),
    authorHandle,
    authorName,
    text: rawText !== null ? normalizeBlueskyText(rawText) : "",
    createdAt,
    likeCount: readCount(post, "likeCount"),
    repostCount: readCount(post, "repostCount"),
    replyCount: readCount(post, "replyCount"),
    ...(images.length > 0 ? { images } : {}),
  };
}

export function parseBlueskyAuthorFeed(payload: unknown, limit = 4): readonly BlueskyPost[] {
  const root = asRecord(payload);
  const rawFeed = root?.feed;
  if (!Array.isArray(rawFeed)) {
    return [];
  }
  const authored: BlueskyPost[] = [];
  const reposts: BlueskyPost[] = [];
  for (const item of rawFeed) {
    const wrapper = asRecord(item);
    const parsed = parseFeedItem(item);
    if (parsed === null) {
      continue;
    }
    const isRepost = wrapper?.reason !== undefined;
    if (!isRepost && parsed.authorHandle === BLUESKY_ACTOR) {
      authored.push(parsed);
    } else {
      reposts.push(parsed);
    }
  }
  return [...authored, ...reposts].slice(0, limit);
}

const RELATIVE_TIME_UNITS: readonly {
  readonly limit: number;
  readonly divisor: number;
  readonly frUnit: string;
  readonly enUnit: string;
}[] = [
  { limit: 60, divisor: 1, frUnit: " min", enUnit: "m ago" },
  { limit: 1440, divisor: 60, frUnit: " h", enUnit: "h ago" },
  { limit: 43_200, divisor: 1440, frUnit: " j", enUnit: "d ago" },
  { limit: Number.POSITIVE_INFINITY, divisor: 43_200, frUnit: " mois", enUnit: "mo ago" },
];

export function formatRelativeTime(isoDate: string, now: Date, locale: Locale): string {
  const timestamp = Date.parse(isoDate);
  if (!Number.isFinite(timestamp)) {
    return "";
  }
  const diffMinutes = Math.max(0, Math.floor((now.getTime() - timestamp) / 60_000));
  if (diffMinutes < 1) {
    return locale === "fr" ? "à l'instant" : "just now";
  }
  const unit = RELATIVE_TIME_UNITS.find((u) => diffMinutes < u.limit) ?? RELATIVE_TIME_UNITS[3];
  if (unit === undefined) {
    return "";
  }
  const value = Math.floor(diffMinutes / unit.divisor);
  return locale === "fr" ? `il y a ${value}${unit.frUnit}` : `${value}${unit.enUnit}`;
}
