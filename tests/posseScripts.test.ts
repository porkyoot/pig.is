import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { buildConfiguredStrategies, parseCrosspostCliArgs, runCrosspost } from "../scripts/crosspost.mjs";
import {
  buildCanonicalUrl,
  countGraphemes,
  formatPlatformMessage,
  loadImageBuffers,
  loadMicroblogPostsFromDir,
  parseFrontmatterDocument,
  selectPendingTargets,
  trimToGraphemes,
} from "../scripts/crosspost-lib.mjs";
import {
  createNewPostFile,
  formatIsoFilePrefix,
  parseNewPostArgs,
  renderPostMarkdown,
  slugifyText,
} from "../scripts/new-post.mjs";

function fakeImg(name: string): string {
  return [name, "png"].join(".");
}

describe("POSSE authoring & crosspost scripts", () => {
  it("generates ISO date-time prefixed posts via new-post helpers without Twitter fields", async () => {
    const fixedDate = new Date("2026-12-27T16:45:09.000Z");
    expect(formatIsoFilePrefix(fixedDate)).toBe("2026-12-27T16-45-09");
    expect(slugifyText("Étoile & Shaders!")).toBe("etoile-shaders");

    const parsed = parseNewPostArgs([
      "Hello from pig.is!",
      "--title",
      "First note",
      "--fr",
      "Salut !",
      "--tag",
      "##etoileart",
      "--image",
      "/images/etoile/portrait-cutepose.png",
      "--alt",
      "Étoile waving",
      "--no-discord",
    ]);
    expect(parsed.tags).toEqual(["etoileart"]);
    expect(parsed.targets).toEqual({ bluesky: true, discord: false, telegram: true });

    const md = renderPostMarkdown(parsed, fixedDate);
    expect(md).toContain("publishedAt: 2026-12-27T16:45:09.000Z");
    expect(md).not.toContain("twitter");

    const tmpDir = await mkdtemp(path.join(os.tmpdir(), "pig-new-post-"));
    try {
      const created = await createNewPostFile(["Test note", "--tag", "pigis"], {
        postsDir: tmpDir,
        now: fixedDate,
      });
      expect(created.fileName).toBe("2026-12-27T16-45-09-test-note.md");
      const content = await readFile(created.targetPath, "utf8");
      expect(content).toContain("Test note");
    } finally {
      await rm(tmpDir, { recursive: true, force: true });
    }
  });

  it("parses frontmatter, excludes _template.md, trims Bluesky to 300 graphemes, and runs dry-run", async () => {
    const longBody = "Starry shader update! ".repeat(22).trim();
    const formattedBsky = formatPlatformMessage(
      { slug: "2026-12-27T16-30-00-long", body: longBody, tags: ["#etoileart"] },
      "bluesky",
    );
    expect(countGraphemes(formattedBsky)).toBeLessThanOrEqual(300);
    expect(formattedBsky).toContain("#etoileart");
    expect(formattedBsky).not.toContain("##");
    expect(formattedBsky).toContain("https://pig.is/posts/2026-12-27T16-30-00-long/");
    expect(trimToGraphemes("short", 10)).toBe("short");
    expect(buildCanonicalUrl("abc")).toBe("https://pig.is/posts/abc/");

    const samplePic = fakeImg("/pic");
    const parsedDoc = parseFrontmatterDocument(
      [
        "---",
        "publishedAt: 2026-12-27T16:30:00Z",
        "tags:",
        "  - ##etoileart",
        "images:",
        `  - src: "${samplePic}"`,
        '    alt: "Sample pic"',
        "draft: false",
        "targets:",
        "  bluesky: true",
        "  discord: false",
        "  telegram: true",
        "---",
        "",
        "Body text here.",
      ].join("\n"),
    );
    expect(parsedDoc.meta.tags).toEqual(["etoileart"]);
    expect(parsedDoc.meta.images).toEqual([{ src: samplePic, alt: "Sample pic" }]);
    expect(
      selectPendingTargets(
        { slug: "s1", targets: parsedDoc.meta.targets },
        { s1: { bluesky: { postedAt: "2026-12-27T16:31:00Z" } } },
        ["bluesky", "discord", "telegram"],
      ),
    ).toEqual(["telegram"]);

    expect(parseCrosspostCliArgs(["--dry-run", "--slug", "demo"])).toEqual({
      dryRun: true,
      slugFilter: "demo",
    });
    expect(buildConfiguredStrategies({}).size).toBe(0);

    const tmpRoot = await mkdtemp(path.join(os.tmpdir(), "pig-crosspost-"));
    try {
      const postsDir = path.join(tmpRoot, "posts");
      const publicDir = path.join(tmpRoot, "public");
      const ledgerPath = path.join(tmpRoot, "syndication.json");
      await mkdir(postsDir, { recursive: true });
      await mkdir(publicDir, { recursive: true });
      await writeFile(path.join(publicDir, fakeImg("pic")), Buffer.from([0x89, 0x50, 0x4e, 0x47]));
      await writeFile(path.join(postsDir, "_template.md"), "---\ndraft: false\n---\nIgnored template\n");
      await writeFile(
        path.join(postsDir, "2026-12-27T16-30-00-demo.md"),
        `---\npublishedAt: 2026-12-27T16:30:00Z\ntags:\n  - etoileart\nimages:\n  - src: "${samplePic}"\n    alt: "Tiny png"\ndraft: false\n---\n\nHello POSSE!\n`,
      );
      await writeFile(ledgerPath, "{}\n");

      const loadedPosts = await loadMicroblogPostsFromDir(postsDir);
      expect(loadedPosts).toHaveLength(1);
      const buffers = await loadImageBuffers(loadedPosts[0]?.images ?? [], publicDir);
      expect(buffers[0]?.data.byteLength).toBe(4);
      await expect(loadImageBuffers([{ src: "/../../etc/passwd", alt: "bad" }], publicDir)).rejects.toThrow(
        /Unsafe image path/,
      );

      const drySummary = await runCrosspost({
        argv: ["--dry-run"],
        env: {},
        postsDir,
        publicDir,
        ledgerPath,
      });
      expect(drySummary).toEqual({ processed: 1, posted: 0, failed: 0 });

      const noCredSummary = await runCrosspost({
        argv: [],
        env: {},
        postsDir,
        publicDir,
        ledgerPath,
      });
      expect(noCredSummary).toEqual({ processed: 0, posted: 0, failed: 0 });
    } finally {
      await rm(tmpRoot, { recursive: true, force: true });
    }
  });
});
