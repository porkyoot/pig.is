import { describe, expect, it } from "vitest";
import { BLUESKY_ACTOR, buildBlueskyPostUrl, parseBlueskyAuthorFeed } from "../src/domain/blueskyFeed";

describe("Bluesky embed images, video thumbnails & hashtag normalization", () => {
  it("normalizes @handles and #fragments in buildBlueskyPostUrl", () => {
    expect(buildBlueskyPostUrl("  @@alice.bsky.social#frag  ", "at://did:plc:1/post/3kxyz#top")).toBe(
      "https://bsky.app/profile/alice.bsky.social/post/3kxyz",
    );
    expect(buildBlueskyPostUrl("  @@@#onlyfrag  ", "at://did:plc:1/post/3kxyz")).toBe(
      `https://bsky.app/profile/${BLUESKY_ACTOR}/post/3kxyz`,
    );
  });

  it("extracts direct images, nested media images, video thumbnails, dimensions, and normalizes ## hashtags", () => {
    const payload = {
      feed: [
        {
          post: {
            uri: "at://did/post/img-direct",
            author: { handle: BLUESKY_ACTOR, displayName: "Étoile" },
            record: { text: "Look ###EtoileArt ##VRChat", createdAt: "2026-12-24T01:00:00Z" },
            embed: {
              images: [
                {
                  thumb: "https://cdn.bsky.app/img/t1",
                  fullsize: "https://cdn.bsky.app/img/f1",
                  alt: "  Starry wing  ",
                  aspectRatio: { width: 1280.9, height: 720.2 },
                },
                {
                  thumb: "/favicon.svg",
                  aspectRatio: { width: 0, height: -10 },
                },
                {
                  thumb: "http://insecure.example/bad",
                  fullsize: "https://cdn.bsky.app/img/f2",
                },
                {
                  thumb: "https://cdn.bsky.app/img/t3",
                  fullsize: "ftp://bad.example/f3",
                },
                { thumb: "https://cdn.bsky.app/img/t4" },
                { thumb: "https://cdn.bsky.app/img/t5" },
                { thumb: "https://cdn.bsky.app/img/t6" },
              ],
            },
          },
        },
        {
          post: {
            uri: "at://did/post/img-only-media",
            author: { handle: BLUESKY_ACTOR, displayName: "Étoile" },
            record: { text: "   ", createdAt: "2026-12-24T02:00:00Z" },
            embed: {
              media: {
                images: [{ thumb: "https://cdn.bsky.app/img/media1", alt: 42 }],
              },
            },
          },
        },
        {
          post: {
            uri: "at://did/post/video-thumb",
            author: { handle: BLUESKY_ACTOR, displayName: "Étoile" },
            record: { text: "Clip", createdAt: "2026-12-24T03:00:00Z" },
            embed: {
              media: {
                thumbnail: "https://video.bsky.app/thumb1",
                alt: "Video alt",
              },
            },
          },
        },
        {
          post: {
            uri: "at://did/post/bad-video",
            author: { handle: BLUESKY_ACTOR, displayName: "Étoile" },
            record: { text: "Clip 2", createdAt: "2026-12-24T04:00:00Z" },
            embed: {
              thumbnail: "http://insecure.video/thumb",
            },
          },
        },
      ],
    };

    const posts = parseBlueskyAuthorFeed(payload, 10);
    expect(posts).toHaveLength(4);
    expect(posts[0]?.text).toBe("Look #EtoileArt #VRChat");
    expect(posts[0]?.images).toHaveLength(4);
    expect(posts[0]?.images?.[0]).toEqual({
      thumb: "https://cdn.bsky.app/img/t1",
      fullsize: "https://cdn.bsky.app/img/f1",
      alt: "Starry wing",
      width: 1280,
      height: 720,
    });
    expect(posts[0]?.images?.[1]).toEqual({
      thumb: "/favicon.svg",
      fullsize: "/favicon.svg",
      alt: "",
    });
    expect(posts[1]?.text).toBe("");
    expect(posts[1]?.images).toEqual([
      {
        thumb: "https://cdn.bsky.app/img/media1",
        fullsize: "https://cdn.bsky.app/img/media1",
        alt: "",
      },
    ]);
    expect(posts[2]?.images).toEqual([
      {
        thumb: "https://video.bsky.app/thumb1",
        fullsize: "https://video.bsky.app/thumb1",
        alt: "Video alt",
      },
    ]);
    expect(posts[3]?.images).toBeUndefined();
  });
});
