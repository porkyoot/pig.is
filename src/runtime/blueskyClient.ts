import {
  BLUESKY_FEED_ENDPOINT,
  type BlueskyPost,
  FALLBACK_BLUESKY_POSTS,
  parseBlueskyAuthorFeed,
} from "../domain/blueskyFeed";

const FETCH_TIMEOUT_MS = 4500;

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
    return posts.length > 0 ? posts : null;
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
