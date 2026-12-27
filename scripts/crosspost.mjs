import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { BlueskyStrategy, Client, DiscordWebhookStrategy, TelegramStrategy } from "@humanwhocodes/crosspost";
import {
  countGraphemes,
  formatPlatformMessage,
  loadImageBuffers,
  loadMicroblogPostsFromDir,
  PLATFORMS,
  selectPendingTargets,
} from "./crosspost-lib.mjs";

const DEFAULT_POSTS_DIR = path.resolve("src/content/microblog");
const DEFAULT_PUBLIC_DIR = path.resolve("public");
const DEFAULT_LEDGER_PATH = path.resolve("src/data/syndication.json");

export function parseCrosspostCliArgs(argv) {
  let dryRun = false;
  let slugFilter;
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--dry-run") dryRun = true;
    else if (arg === "--slug" && argv[i + 1] !== undefined) {
      slugFilter = argv[i + 1];
      i += 1;
    }
  }
  return { dryRun, slugFilter };
}

export function buildConfiguredStrategies(env) {
  const map = new Map();
  if (env.BLUESKY_IDENTIFIER && env.BLUESKY_APP_PASSWORD) {
    map.set(
      "bluesky",
      new BlueskyStrategy({
        identifier: env.BLUESKY_IDENTIFIER,
        password: env.BLUESKY_APP_PASSWORD,
        host: env.BLUESKY_HOST || "bsky.social",
      }),
    );
  }
  if (env.DISCORD_WEBHOOK_URL) {
    map.set("discord", new DiscordWebhookStrategy({ webhookUrl: env.DISCORD_WEBHOOK_URL }));
  }
  if (env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_CHAT_ID) {
    map.set(
      "telegram",
      new TelegramStrategy({
        botToken: env.TELEGRAM_BOT_TOKEN,
        chatId: env.TELEGRAM_CHAT_ID,
      }),
    );
  }
  return map;
}

async function readLedger(ledgerPath) {
  try {
    return JSON.parse(await readFile(ledgerPath, "utf8"));
  } catch {
    return {};
  }
}

async function writeLedger(ledgerPath, ledger) {
  await writeFile(ledgerPath, `${JSON.stringify(ledger, null, 2)}\n`, "utf8");
}

function logDryRunPost(post, pending, images) {
  process.stdout.write(`[crosspost:dry] ${post.slug} -> [${pending.join(", ")}]\n`);
  for (const img of images) {
    process.stdout.write(`  image: ${img.data.byteLength} bytes (alt="${img.alt}")\n`);
  }
  for (const platform of pending) {
    const msg = formatPlatformMessage(post, platform);
    process.stdout.write(
      `  [${platform}] (${countGraphemes(msg)} graphemes): ${msg.replace(/\n+/g, " | ")}\n`,
    );
  }
}

async function recordSingleResult(ctx, platform, res) {
  if (!res.ok) {
    process.stderr.write(`[crosspost] FAIL ${ctx.slug} -> ${platform}: ${String(res.reason)}\n`);
    return false;
  }
  const prev = ctx.ledger[ctx.slug] ?? {};
  const hasUrl = typeof res.url === "string" && res.url.length > 0;
  ctx.ledger[ctx.slug] = {
    ...prev,
    [platform]: {
      ...(hasUrl ? { url: res.url } : {}),
      postedAt: new Date().toISOString(),
    },
  };
  await writeLedger(ctx.ledgerPath, ctx.ledger);
  process.stdout.write(`[crosspost] OK ${ctx.slug} -> ${platform} ${res.url ?? ""}\n`);
  return true;
}

async function postSingleEntry(args) {
  const { post, pending, strategies, images, ledger, ledgerPath } = args;
  const activePlatforms = pending.filter((p) => strategies.has(p));
  if (activePlatforms.length === 0) return { posted: 0, failed: 0 };

  const client = new Client({ strategies: activePlatforms.map((p) => strategies.get(p)) });
  const entries = activePlatforms.map((platform) => ({
    message: formatPlatformMessage(post, platform),
    strategyId: strategies.get(platform).id,
    ...(images.length > 0 ? { images } : {}),
  }));

  const results = await client.postTo(entries);
  let posted = 0;
  let failed = 0;
  for (let i = 0; i < activePlatforms.length; i += 1) {
    const ok = await recordSingleResult(
      { slug: post.slug, ledger, ledgerPath },
      activePlatforms[i],
      results[i] ?? { ok: false, reason: "Missing strategy result" },
    );
    if (ok) posted += 1;
    else failed += 1;
  }
  return { posted, failed };
}

async function handlePost(post, ctx) {
  const pending = selectPendingTargets(post, ctx.ledger, ctx.available);
  if (pending.length === 0) return { processed: 0, posted: 0, failed: 0 };
  const images = await loadImageBuffers(post.images, ctx.publicDir);
  if (ctx.dryRun) {
    logDryRunPost(post, pending, images);
    return { processed: 1, posted: 0, failed: 0 };
  }
  const outcome = await postSingleEntry({
    post,
    pending,
    strategies: ctx.strategies,
    images,
    ledger: ctx.ledger,
    ledgerPath: ctx.ledgerPath,
  });
  return { processed: 1, posted: outcome.posted, failed: outcome.failed };
}

async function buildRunContext(options, cli, strategies) {
  const ledgerPath = options.ledgerPath ?? DEFAULT_LEDGER_PATH;
  return {
    dryRun: cli.dryRun,
    available: cli.dryRun ? [...PLATFORMS] : [...strategies.keys()],
    strategies,
    ledger: await readLedger(ledgerPath),
    ledgerPath,
    publicDir: options.publicDir ?? DEFAULT_PUBLIC_DIR,
  };
}

export async function runCrosspost(options = {}) {
  const cli = parseCrosspostCliArgs(options.argv ?? []);
  const strategies = buildConfiguredStrategies(options.env ?? process.env);
  if (!cli.dryRun && strategies.size === 0) {
    process.stdout.write("[crosspost] No credentials configured (Bluesky/Discord/Telegram); skipping.\n");
    return { processed: 0, posted: 0, failed: 0 };
  }

  const ctx = await buildRunContext(options, cli, strategies);
  const allPosts = await loadMicroblogPostsFromDir(options.postsDir ?? DEFAULT_POSTS_DIR);
  const targets = cli.slugFilter ? allPosts.filter((p) => p.slug === cli.slugFilter) : allPosts;

  const summary = { processed: 0, posted: 0, failed: 0 };
  for (const post of targets) {
    const step = await handlePost(post, ctx);
    summary.processed += step.processed;
    summary.posted += step.posted;
    summary.failed += step.failed;
  }
  return summary;
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const summary = await runCrosspost({ argv: process.argv.slice(2) });
  process.stdout.write(
    `[crosspost] Done: processed=${summary.processed} posted=${summary.posted} failed=${summary.failed}\n`,
  );
  if (summary.failed > 0) {
    process.exitCode = 1;
  }
}
