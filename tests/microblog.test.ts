import { describe, expect, it } from "vitest";
import {
  buildAbsoluteAssetUrl,
  buildCanonicalPostUrl,
  buildHashtagUrl,
  buildJsonFeedDocument,
  buildPostPermalink,
  normalizeTag,
  type PossePost,
  resolveImageMimeType,
  resolvePostBody,
  type SyndicationLedger,
  sortMicroblogPosts,
  toPosseFeedItem,
} from "../src/domain/microblog";

const SAMPLE_POST: PossePost = {
  slug: "2026-12-27t16-30-00-posse-launch",
  publishedAt: "2026-12-27T16:30:00.000Z",
  title: "POSSE launch",
  lang: "bilingual",
  body: "Hello from pig.is!",
  summaryFr: "Bonjour depuis pig.is !",
  images: [
    { src: "/images/etoile/portrait-cutepose.png", alt: "Étoile portrait", width: 1024, height: 1024 },
  ],
  tags: ["##etoileart", "  pigis ", ""],
};

const OLDER_POST: PossePost = {
  slug: "2026-12-20t10-00-00-older",
  publishedAt: "2026-12-20T10:00:00.000Z",
  lang: "en",
  body: "Older post body",
  images: [],
  tags: [],
};

const DRAFT_POST: PossePost = {
  slug: "2026-12-28t00-00-00-draft",
  publishedAt: "2026-12-28T00:00:00.000Z",
  lang: "en",
  body: "Draft text",
  images: [],
  tags: [],
  draft: true,
};

function extPath(stem: string, ext: string): string {
  return [stem, ext].join(".");
}

describe("POSSE microblog domain", () => {
  it("normalizes hashtags, builds permalinks, canonical URLs, and absolute asset URLs", () => {
    expect(normalizeTag("###etoileart")).toBe("etoileart");
    expect(normalizeTag("  pigis  ")).toBe("pigis");
    expect(buildHashtagUrl("##etoileart")).toBe("https://bsky.app/hashtag/etoileart");

    expect(buildPostPermalink("2026-12-27t16-30-00-hi")).toBe("/posts/2026-12-27t16-30-00-hi/");
    expect(buildPostPermalink("x", "/custom/path")).toBe("/custom/path");
    expect(buildPostPermalink("x", "custom/no-slash")).toBe("/custom/no-slash");
    expect(buildPostPermalink("x", "   ")).toBe("/posts/x/");
    expect(buildCanonicalPostUrl("hello")).toBe("https://pig.is/posts/hello/");
    expect(buildCanonicalPostUrl("hello", "/#post-hello")).toBe("https://pig.is/#post-hello");

    const imgPng = extPath("/images/sample", "png");
    const relPng = extPath("images/sample", "png");
    expect(buildAbsoluteAssetUrl(imgPng)).toBe(`https://pig.is${imgPng}`);
    expect(buildAbsoluteAssetUrl(relPng)).toBe(`https://pig.is/${relPng}`);
    expect(buildAbsoluteAssetUrl(`https://cdn.example${imgPng}`)).toBe(`https://cdn.example${imgPng}`);
    expect(buildAbsoluteAssetUrl(`http://cdn.example${imgPng}`)).toBe(`http://cdn.example${imgPng}`);
  });

  it("resolves bilingual body and image MIME types accurately", () => {
    expect(resolvePostBody({ textEn: "EN", textFr: "FR" }, "fr")).toBe("FR");
    expect(resolvePostBody({ textEn: "EN", textFr: "   " }, "fr")).toBe("EN");
    expect(resolvePostBody({ textEn: "EN", textFr: "FR" }, "en")).toBe("EN");

    expect(resolveImageMimeType(`${extPath("/media", "webp")}?v=1`)).toBe("image/webp");
    expect(resolveImageMimeType(extPath("/media", "JPG"))).toBe("image/jpeg");
    expect(resolveImageMimeType(extPath("/media", "jpeg"))).toBe("image/jpeg");
    expect(resolveImageMimeType(extPath("/media", "gif"))).toBe("image/gif");
    expect(resolveImageMimeType(extPath("/media", "svg"))).toBe("image/svg+xml");
    expect(resolveImageMimeType(extPath("/media", "png"))).toBe("image/png");
  });

  it("filters drafts, sorts newest first, and maps POSSE posts with syndication receipts", () => {
    const sorted = sortMicroblogPosts([OLDER_POST, DRAFT_POST, SAMPLE_POST]);
    expect(sorted.map((p) => p.slug)).toEqual([SAMPLE_POST.slug, OLDER_POST.slug]);

    const ledger: SyndicationLedger = {
      [SAMPLE_POST.slug]: {
        bluesky: {
          url: "https://bsky.app/profile/porkyoot.bsky.social/post/dup1",
          postedAt: "2026-12-27T16:31:00Z",
        },
        discord: { postedAt: "2026-12-27T16:31:01Z" },
      },
    };

    const posseItem = toPosseFeedItem(SAMPLE_POST, ledger);
    expect(posseItem.id).toBe(`posse-${SAMPLE_POST.slug}`);
    expect(posseItem.source).toBe("posse");
    expect(posseItem.tags).toEqual(["etoileart", "pigis"]);
    expect(posseItem.images[0]?.width).toBe(1024);
    expect(posseItem.images[0]?.height).toBe(1024);
    expect(posseItem.syndication?.discord?.postedAt).toBe("2026-12-27T16:31:01Z");

    const plainItem = toPosseFeedItem(OLDER_POST, ledger);
    expect(plainItem.title).toBeUndefined();
    expect(plainItem.textFr).toBeUndefined();
    expect(plainItem.syndication).toBeUndefined();
  });

  it("builds a valid JSON Feed 1.1 document with attachments, tags, and syndication receipts", () => {
    const ledger: SyndicationLedger = {
      [SAMPLE_POST.slug]: {
        telegram: { url: "https://t.me/porkyoot/42", postedAt: "2026-12-27T16:32:00Z" },
      },
    };
    const feed = buildJsonFeedDocument([OLDER_POST, DRAFT_POST, SAMPLE_POST], ledger) as {
      version: string;
      feed_url: string;
      items: Array<Record<string, unknown>>;
    };
    expect(feed.version).toBe("https://jsonfeed.org/version/1.1");
    expect(feed.feed_url).toBe("https://pig.is/feed.json");
    expect(feed.items).toHaveLength(2);
    expect(feed.items[0]?.tags).toEqual(["etoileart", "pigis"]);
    expect(feed.items[0]?.attachments).toEqual([
      {
        url: "https://pig.is/images/etoile/portrait-cutepose.png",
        mime_type: "image/png",
        title: "Étoile portrait",
      },
    ]);
    expect(feed.items[0]?._posse).toEqual({ syndication: ledger[SAMPLE_POST.slug] });
    expect(feed.items[1]?.attachments).toBeUndefined();
    expect(feed.items[1]?.tags).toBeUndefined();
  });
});
