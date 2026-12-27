import type { APIRoute } from "astro";
import { buildJsonFeedDocument } from "../domain/microblog";
import { loadPublishedMicroblogPosts, readSyndicationLedger } from "../runtime/microblogLoader";

export const prerender = true;

export const GET: APIRoute = async () => {
  const posts = await loadPublishedMicroblogPosts();
  const ledger = readSyndicationLedger();
  const payload = buildJsonFeedDocument(posts, ledger);
  return new Response(`${JSON.stringify(payload, null, 2)}\n`, {
    status: 200,
    headers: {
      "Content-Type": "application/feed+json; charset=utf-8",
    },
  });
};
