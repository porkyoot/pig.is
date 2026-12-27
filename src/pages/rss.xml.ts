import rss from "@astrojs/rss";
import type { APIRoute } from "astro";
import {
  buildAbsoluteAssetUrl,
  buildPostPermalink,
  resolveImageMimeType,
  SITE_ORIGIN,
} from "../domain/microblog";
import { loadPublishedMicroblogPosts } from "../runtime/microblogLoader";

export const prerender = true;

export const GET: APIRoute = async (context) => {
  const posts = await loadPublishedMicroblogPosts();
  return rss({
    title: "Étoile's Microblog — pig.is",
    description: "POSSE microblog notes, 3D/shader updates, and art by Étoile (@porkyoot).",
    site: context.site ?? SITE_ORIGIN,
    items: posts.map((post) => {
      const primaryImage = post.images[0];
      return {
        title: post.title ?? post.body.slice(0, 72),
        description: post.body,
        pubDate: new Date(post.publishedAt),
        link: buildPostPermalink(post.slug, post.canonicalPath),
        categories: [...post.tags],
        ...(primaryImage !== undefined
          ? {
              enclosure: {
                url: buildAbsoluteAssetUrl(primaryImage.src),
                length: 0,
                type: resolveImageMimeType(primaryImage.src),
              },
            }
          : {}),
      };
    }),
  });
};
