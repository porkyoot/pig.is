import { getCollection } from "astro:content";
import rawSyndication from "../data/syndication.json";
import { type PossePost, type SyndicationLedger, sortMicroblogPosts } from "../domain/microblog";

export function readSyndicationLedger(): SyndicationLedger {
  return rawSyndication as SyndicationLedger;
}

export async function loadPublishedMicroblogPosts(): Promise<readonly PossePost[]> {
  const entries = await getCollection("microblog");
  const mapped: PossePost[] = entries.map((entry) => ({
    slug: entry.id.replace(/\.md$/i, "").toLowerCase(),
    publishedAt: entry.data.publishedAt.toISOString(),
    ...(entry.data.title !== undefined ? { title: entry.data.title } : {}),
    lang: entry.data.lang,
    body: (entry.body ?? "").trim(),
    ...(entry.data.summaryFr !== undefined ? { summaryFr: entry.data.summaryFr } : {}),
    images: entry.data.images,
    tags: entry.data.tags,
    ...(entry.data.canonicalPath !== undefined ? { canonicalPath: entry.data.canonicalPath } : {}),
    draft: entry.data.draft,
  }));
  return sortMicroblogPosts(mapped);
}
