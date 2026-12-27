import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

const DEFAULT_POSTS_DIR = path.resolve("src/content/microblog");

export function formatIsoFilePrefix(date) {
  return date.toISOString().slice(0, 19).replaceAll(":", "-");
}

export function slugifyText(raw) {
  const normalized = raw
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return normalized.slice(0, 48) || "note";
}

const VALUE_FLAG_HANDLERS = {
  "--title": (state, val) => {
    state.title = val;
  },
  "--fr": (state, val) => {
    state.summaryFr = val;
  },
  "--tag": (state, val) => {
    const clean = val.trim().replace(/^#+/, "");
    if (clean.length > 0) state.tags.push(clean);
  },
  "--image": (state, val) => {
    state.images.push({ src: val, alt: "" });
  },
  "--alt": (state, val) => {
    const latest = state.images[state.images.length - 1];
    if (latest !== undefined) latest.alt = val;
  },
};

const BOOL_FLAG_HANDLERS = {
  "--draft": (state) => {
    state.draft = true;
  },
  "--no-bluesky": (state) => {
    state.targets.bluesky = false;
  },
  "--no-discord": (state) => {
    state.targets.discord = false;
  },
  "--no-telegram": (state) => {
    state.targets.telegram = false;
  },
};

export function parseNewPostArgs(argv) {
  const state = {
    bodyParts: [],
    title: undefined,
    summaryFr: undefined,
    tags: [],
    images: [],
    draft: false,
    targets: { bluesky: true, discord: true, telegram: true },
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i] ?? "";
    const valHandler = VALUE_FLAG_HANDLERS[arg];
    if (valHandler !== undefined && argv[i + 1] !== undefined) {
      valHandler(state, argv[i + 1]);
      i += 1;
      continue;
    }
    const boolHandler = BOOL_FLAG_HANDLERS[arg];
    if (boolHandler !== undefined) {
      boolHandler(state);
      continue;
    }
    if (!arg.startsWith("--")) state.bodyParts.push(arg);
  }
  return {
    body: state.bodyParts.join(" ").trim(),
    title: state.title,
    summaryFr: state.summaryFr,
    tags: state.tags,
    images: state.images.map((img) => ({
      src: img.src,
      alt: img.alt.length > 0 ? img.alt : "Attached image",
    })),
    draft: state.draft,
    targets: state.targets,
  };
}

function appendCollectionYaml(lines, parsed) {
  if (parsed.tags.length > 0) {
    lines.push("tags:", ...parsed.tags.map((tag) => `  - ${tag}`));
  }
  if (parsed.images.length > 0) {
    lines.push(
      "images:",
      ...parsed.images.flatMap((img) => [
        `  - src: ${JSON.stringify(img.src)}`,
        `    alt: ${JSON.stringify(img.alt)}`,
      ]),
    );
  }
}

export function renderPostMarkdown(parsed, now = new Date()) {
  const lines = ["---", `publishedAt: ${now.toISOString()}`];
  if (parsed.title !== undefined) lines.push(`title: ${JSON.stringify(parsed.title)}`);
  lines.push(`lang: ${parsed.summaryFr !== undefined ? "bilingual" : "en"}`);
  if (parsed.summaryFr !== undefined) lines.push(`summaryFr: ${JSON.stringify(parsed.summaryFr)}`);
  appendCollectionYaml(lines, parsed);
  lines.push(
    `draft: ${String(parsed.draft)}`,
    "targets:",
    `  bluesky: ${String(parsed.targets.bluesky)}`,
    `  discord: ${String(parsed.targets.discord)}`,
    `  telegram: ${String(parsed.targets.telegram)}`,
    "---",
    "",
    parsed.body,
    "",
  );
  return lines.join("\n");
}

export async function createNewPostFile(argv, options = {}) {
  const parsed = parseNewPostArgs(argv);
  if (parsed.body.length === 0) {
    throw new Error(
      'Usage: pnpm post:new "Your post text" [--tag etoileart] [--image /images/...] [--alt "..."]',
    );
  }
  const now = options.now ?? new Date();
  const dir = options.postsDir ?? DEFAULT_POSTS_DIR;
  const slugBase = slugifyText(parsed.title ?? parsed.body);
  const fileName = `${formatIsoFilePrefix(now)}-${slugBase}.md`;
  const targetPath = path.join(dir, fileName);
  await mkdir(dir, { recursive: true });
  await writeFile(targetPath, renderPostMarkdown(parsed, now), "utf8");
  return { fileName, targetPath, slug: fileName.replace(/\.md$/, "").toLowerCase() };
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const created = await createNewPostFile(process.argv.slice(2));
  process.stdout.write(`[post:new] Created ${created.targetPath}\n`);
}
