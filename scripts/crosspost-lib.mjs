import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

export const SITE_ORIGIN = "https://pig.is";
export const PLATFORMS = Object.freeze(["bluesky", "discord", "telegram"]);
export const BLUESKY_MAX_GRAPHEMES = 300;

const GRAPHEME_SEGMENTER = new Intl.Segmenter("en", { granularity: "grapheme" });

export function countGraphemes(text) {
  let count = 0;
  for (const _ of GRAPHEME_SEGMENTER.segment(text)) {
    count += 1;
  }
  return count;
}

export function trimToGraphemes(text, maxGraphemes) {
  if (countGraphemes(text) <= maxGraphemes) {
    return text;
  }
  const budget = Math.max(1, maxGraphemes - 1);
  let out = "";
  let seen = 0;
  for (const seg of GRAPHEME_SEGMENTER.segment(text)) {
    if (seen >= budget) break;
    out += seg.segment;
    seen += 1;
  }
  return `${out.trimEnd()}…`;
}

function unquoteScalar(raw) {
  const trimmed = raw.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

const SCALAR_SETTERS = {
  publishedAt: (meta, val) => {
    meta.publishedAt = val;
  },
  title: (meta, val) => {
    meta.title = val;
  },
  summaryFr: (meta, val) => {
    meta.summaryFr = val;
  },
  canonicalPath: (meta, val) => {
    meta.canonicalPath = val;
  },
  draft: (meta, val) => {
    meta.draft = val === "true";
  },
};

function parseTagLine(trimmed, meta) {
  if (!trimmed.startsWith("- ")) return;
  const clean = unquoteScalar(trimmed.slice(2)).replace(/^#+/, "");
  if (clean.length > 0) meta.tags.push(clean);
}

function parseImageLine(trimmed, meta) {
  if (trimmed.startsWith("- src:")) {
    meta.images.push({ src: unquoteScalar(trimmed.slice(6)), alt: "" });
    return;
  }
  if (!trimmed.startsWith("alt:")) return;
  const latest = meta.images[meta.images.length - 1];
  if (latest !== undefined) latest.alt = unquoteScalar(trimmed.slice(4));
}

function parseTargetLine(trimmed, meta) {
  const colon = trimmed.indexOf(":");
  if (colon < 0) return;
  const key = trimmed.slice(0, colon).trim();
  if (PLATFORMS.includes(key)) {
    meta.targets[key] = unquoteScalar(trimmed.slice(colon + 1)) !== "false";
  }
}

const SECTION_PARSERS = {
  tags: parseTagLine,
  images: parseImageLine,
  targets: parseTargetLine,
};

function parseFrontmatterLine(line, section, meta) {
  const trimmed = line.trim();
  if (trimmed.length === 0 || trimmed.startsWith("#")) return section;
  if (/^\s+/.test(line)) {
    SECTION_PARSERS[section]?.(trimmed, meta);
    return section;
  }
  const colon = line.indexOf(":");
  if (colon < 0) return section;
  const key = line.slice(0, colon).trim();
  const rest = line.slice(colon + 1).trim();
  if (rest.length === 0) return key;
  SCALAR_SETTERS[key]?.(meta, unquoteScalar(rest));
  return "";
}

export function parseFrontmatterDocument(markdown) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(markdown);
  const meta = {
    publishedAt: "",
    title: undefined,
    summaryFr: undefined,
    canonicalPath: undefined,
    draft: false,
    tags: [],
    images: [],
    targets: { bluesky: true, discord: true, telegram: true },
  };
  if (match === null) {
    return { meta, body: markdown.trim() };
  }
  let section = "";
  for (const line of (match[1] ?? "").split(/\r?\n/)) {
    section = parseFrontmatterLine(line, section, meta);
  }
  return { meta, body: (match[2] ?? "").trim() };
}

export function buildCanonicalUrl(slug, canonicalPath) {
  if (canonicalPath !== undefined && canonicalPath.trim().length > 0) {
    const clean = canonicalPath.trim();
    return `${SITE_ORIGIN}${clean.startsWith("/") ? clean : `/${clean}`}`;
  }
  return `${SITE_ORIGIN}/posts/${slug}/`;
}

export function formatPlatformMessage(post, platform) {
  const url = buildCanonicalUrl(post.slug, post.canonicalPath);
  const hashtagLine = post.tags
    .map((tag) => `#${tag.replace(/^#+/, "")}`)
    .filter((tag) => tag.length > 1)
    .join(" ");
  const suffix = hashtagLine.length > 0 ? `\n\n${hashtagLine}\n${url}` : `\n\n${url}`;
  const full = `${post.body}${suffix}`;
  if (platform !== "bluesky") {
    return full;
  }
  const suffixLen = countGraphemes(suffix);
  const maxBody = Math.max(20, BLUESKY_MAX_GRAPHEMES - suffixLen);
  return `${trimToGraphemes(post.body, maxBody)}${suffix}`;
}

export function selectPendingTargets(post, ledger, availablePlatforms) {
  const existing = ledger[post.slug] ?? {};
  return availablePlatforms.filter(
    (platform) => post.targets[platform] !== false && existing[platform] === undefined,
  );
}

export async function loadMicroblogPostsFromDir(postsDir) {
  const files = (await readdir(postsDir))
    .filter((name) => name.endsWith(".md") && !name.startsWith("_"))
    .sort();
  const posts = [];
  for (const name of files) {
    const raw = await readFile(path.join(postsDir, name), "utf8");
    const { meta, body } = parseFrontmatterDocument(raw);
    if (meta.draft || body.length === 0) continue;
    posts.push({
      slug: name.replace(/\.md$/i, "").toLowerCase(),
      publishedAt: meta.publishedAt,
      title: meta.title,
      canonicalPath: meta.canonicalPath,
      tags: meta.tags,
      images: meta.images,
      targets: meta.targets,
      body,
    });
  }
  return posts;
}

export async function loadImageBuffers(images, publicDir) {
  const loaded = [];
  for (const img of images.slice(0, 4)) {
    const rel = img.src.replace(/^\/+/, "");
    const resolved = path.resolve(publicDir, rel);
    const rootWithSep = publicDir.endsWith(path.sep) ? publicDir : `${publicDir}${path.sep}`;
    if (!resolved.startsWith(rootWithSep)) {
      throw new Error(`Unsafe image path outside public/: ${img.src}`);
    }
    const buf = await readFile(resolved);
    loaded.push({ data: new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength), alt: img.alt });
  }
  return loaded;
}
