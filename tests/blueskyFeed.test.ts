import { describe, expect, it } from "vitest";
import {
  BLUESKY_ACTOR,
  BLUESKY_FEED_ENDPOINT,
  BLUESKY_PROFILE_URL,
  buildBlueskyPostUrl,
  FALLBACK_BLUESKY_POSTS,
  formatRelativeTime,
  parseBlueskyAuthorFeed,
} from "../src/domain/blueskyFeed";

describe("blueskyFeed constants & URL builder", () => {
  it("exposes actor constants and builds post or fallback profile URLs", () => {
    expect(BLUESKY_ACTOR).toBe("porkyoot.bsky.social");
    expect(BLUESKY_PROFILE_URL).toBe("https://bsky.app/profile/porkyoot.bsky.social");
    expect(BLUESKY_FEED_ENDPOINT).toContain(`actor=${BLUESKY_ACTOR}`);
    expect(FALLBACK_BLUESKY_POSTS.map((p) => p.id)).toEqual([
      "fallback-1",
      "fallback-2",
      "fallback-3",
      "fallback-4",
    ]);
    for (const post of FALLBACK_BLUESKY_POSTS) {
      expect(post.url).toBe(BLUESKY_PROFILE_URL);
      expect(post.authorHandle).toBe(BLUESKY_ACTOR);
      expect(post.authorName).toBe("Étoile");
      expect(post.text.length).toBeGreaterThan(20);
      expect(post.createdAt).toMatch(/^2026-12-2\dT/);
      expect(post.likeCount).toBeGreaterThan(0);
    }
    expect(buildBlueskyPostUrl("alice.bsky.social", "at://did:plc:1/app.bsky.feed.post/3kxyz")).toBe(
      "https://bsky.app/profile/alice.bsky.social/post/3kxyz",
    );
    expect(buildBlueskyPostUrl("alice.bsky.social", "at://did:plc:1/")).toBe(
      "https://bsky.app/profile/alice.bsky.social",
    );
    expect(buildBlueskyPostUrl("alice.bsky.social", "")).toBe("https://bsky.app/profile/alice.bsky.social");
  });
});

describe("parseBlueskyAuthorFeed parsing, sanitization & ordering", () => {
  it("returns empty array for invalid payloads and skips malformed items", () => {
    expect(parseBlueskyAuthorFeed(null)).toEqual([]);
    expect(parseBlueskyAuthorFeed("bad")).toEqual([]);
    expect(parseBlueskyAuthorFeed({ feed: "not-array" })).toEqual([]);
    expect(
      parseBlueskyAuthorFeed({
        feed: [
          null,
          { post: null },
          { post: { uri: "   ", record: { text: "hi", createdAt: "2026-12-20T00:00:00Z" } } },
          { post: { uri: "at://u/1", record: { text: "   ", createdAt: "2026-12-20T00:00:00Z" } } },
          { post: { uri: "at://u/2", record: { text: "ok", createdAt: "" } } },
        ],
      }),
    ).toEqual([]);
  });

  it("prioritizes authored posts over reposts and sanitizes counts and fallbacks", () => {
    const payload = {
      feed: [
        {
          reason: { $type: "app.bsky.feed.defs#reasonRepost" },
          post: {
            uri: "at://did/post/repost1",
            author: { handle: BLUESKY_ACTOR, displayName: "Étoile" },
            record: { text: "Reposted", createdAt: "2026-12-22T00:00:00Z" },
            likeCount: -5,
            repostCount: Number.NaN,
            replyCount: 2.9,
          },
        },
        {
          post: {
            uri: "at://did/post/other1",
            author: { handle: "friend.bsky.social", displayName: "Friend" },
            record: { text: "Other author", createdAt: "2026-12-22T01:00:00Z" },
            likeCount: 0,
            repostCount: Number.POSITIVE_INFINITY,
            replyCount: "bad",
          },
        },
        {
          post: {
            uri: "at://did/post/own1",
            author: { handle: "   ", displayName: "" },
            record: { text: "  Hello cosmos  ", createdAt: "2026-12-23T00:00:00Z" },
            likeCount: 12.7,
            repostCount: 3,
            replyCount: 1,
          },
        },
        {
          post: {
            uri: "at://did/post/own2",
            author: { handle: BLUESKY_ACTOR, displayName: "Star" },
            record: { text: "Second own", createdAt: "2026-12-23T01:00:00Z" },
          },
        },
        {
          post: {
            uri: "at://did/post/own3",
            author: { handle: BLUESKY_ACTOR, displayName: "Star" },
            record: { text: "Third own", createdAt: "2026-12-23T02:00:00Z" },
          },
        },
      ],
    };

    const defaultFour = parseBlueskyAuthorFeed(payload);
    expect(defaultFour).toHaveLength(4);
    expect(defaultFour.map((p) => p.id)).toEqual([
      "at://did/post/own1",
      "at://did/post/own2",
      "at://did/post/own3",
      "at://did/post/repost1",
    ]);
    expect(defaultFour[0]).toEqual({
      id: "at://did/post/own1",
      url: `https://bsky.app/profile/${BLUESKY_ACTOR}/post/own1`,
      authorHandle: BLUESKY_ACTOR,
      authorName: "Étoile",
      text: "Hello cosmos",
      createdAt: "2026-12-23T00:00:00Z",
      likeCount: 12,
      repostCount: 3,
      replyCount: 1,
    });
    expect(defaultFour[3]?.likeCount).toBe(0);
    expect(defaultFour[3]?.repostCount).toBe(0);
    expect(defaultFour[3]?.replyCount).toBe(2);

    const limitedTwo = parseBlueskyAuthorFeed(payload, 2);
    expect(limitedTwo).toHaveLength(2);
  });
});

describe("formatRelativeTime unit boundaries in FR & EN", () => {
  const now = new Date("2026-12-24T12:00:00.000Z");

  it("handles invalid dates, future/sub-minute dates, and every threshold boundary", () => {
    expect(formatRelativeTime("invalid-date", now, "en")).toBe("");
    expect(formatRelativeTime("2026-12-24T12:05:00.000Z", now, "fr")).toBe("à l'instant");
    expect(formatRelativeTime("2026-12-24T11:59:30.000Z", now, "en")).toBe("just now");

    const minsAgo = (m: number): string => new Date(now.getTime() - m * 60_000).toISOString();
    expect(formatRelativeTime(minsAgo(1), now, "en")).toBe("1m ago");
    expect(formatRelativeTime(minsAgo(59), now, "fr")).toBe("il y a 59 min");
    expect(formatRelativeTime(minsAgo(60), now, "en")).toBe("1h ago");
    expect(formatRelativeTime(minsAgo(1439), now, "fr")).toBe("il y a 23 h");
    expect(formatRelativeTime(minsAgo(1440), now, "en")).toBe("1d ago");
    expect(formatRelativeTime(minsAgo(43_199), now, "fr")).toBe("il y a 29 j");
    expect(formatRelativeTime(minsAgo(43_200), now, "en")).toBe("1mo ago");
    expect(formatRelativeTime(minsAgo(100_000), now, "fr")).toBe("il y a 2 mois");
  });
});
