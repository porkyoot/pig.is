import {
  BLUESKY_FEED_ENDPOINT,
  type BlueskyPost,
  FALLBACK_BLUESKY_POSTS,
  parseBlueskyAuthorFeed,
} from "../domain/blueskyFeed";

const FETCH_TIMEOUT_MS = 4500;
const CACHE_STORAGE_KEY = "pig-is:bluesky-feed:v1";
const CACHE_TTL_MS = 5 * 60 * 1000;

type CachedFeedPayload = {
  readonly savedAt: number;
  readonly posts: readonly BlueskyPost[];
};

export function areFallbackBlueskyPosts(posts: readonly BlueskyPost[]): boolean {
  return posts.every((post) => post.id.startsWith("fallback-"));
}

export function readCachedBlueskyPosts(): readonly BlueskyPost[] | null {
  if (typeof window === "undefined") {
    return null;
  }
  try {
    const raw = window.sessionStorage.getItem(CACHE_STORAGE_KEY);
    if (raw === null) {
      return null;
    }
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) {
      return null;
    }
    const record = parsed as Partial<CachedFeedPayload>;
    if (
      typeof record.savedAt !== "number" ||
      !Array.isArray(record.posts) ||
      record.posts.length === 0 ||
      Date.now() - record.savedAt > CACHE_TTL_MS
    ) {
      return null;
    }
    return record.posts;
  } catch {
    return null;
  }
}

export function writeCachedBlueskyPosts(posts: readonly BlueskyPost[]): void {
  if (typeof window === "undefined" || posts.length === 0 || areFallbackBlueskyPosts(posts)) {
    return;
  }
  try {
    const payload: CachedFeedPayload = { savedAt: Date.now(), posts };
    window.sessionStorage.setItem(CACHE_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}

export async function fetchBlueskyPosts(signal?: AbortSignal): Promise<readonly BlueskyPost[] | null> {
  const timeoutController = new AbortController();
  const timer = setTimeout(() => timeoutController.abort(), FETCH_TIMEOUT_MS);
  const combinedSignal =
    signal !== undefined && typeof AbortSignal.any === "function"
      ? AbortSignal.any([signal, timeoutController.signal])
      : (signal ?? timeoutController.signal);

  try {
    const response = await fetch(BLUESKY_FEED_ENDPOINT, {
      headers: { Accept: "application/json" },
      signal: combinedSignal,
    });
    if (!response.ok) {
      return null;
    }
    const payload: unknown = await response.json();
    const posts = parseBlueskyAuthorFeed(payload, 4);
    if (posts.length > 0) {
      writeCachedBlueskyPosts(posts);
      return posts;
    }
    return null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchInitialBlueskyPosts(): Promise<readonly BlueskyPost[]> {
  const live = await fetchBlueskyPosts();
  return live ?? FALLBACK_BLUESKY_POSTS;
}
