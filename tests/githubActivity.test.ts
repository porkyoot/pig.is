import { describe, expect, it } from "vitest";
import {
  buildFallbackGithubActivity,
  extractReadmeFeaturedImage,
  mapLatestGithubRepos,
  parseGithubContributionsHtml,
} from "../src/domain/githubActivity";

describe("parseGithubContributionsHtml & fallback activity", () => {
  it("parses unsorted contribution cells, all 5 levels, comma totals, and slices last 140 days", () => {
    const cells: string[] = [];
    for (let i = 145; i >= 1; i -= 1) {
      const month = String(Math.floor((i - 1) / 28) + 1).padStart(2, "0");
      const day = String(((i - 1) % 28) + 1).padStart(2, "0");
      const level = i % 5;
      cells.push(`<td data-date="2026-${month}-${day}" class="cell" data-level="${level}"></td>`);
    }
    const html = `<h2>1,245 contributions in the last year</h2><table>${cells.join("")}</table>`;

    const summary = parseGithubContributionsHtml(html, "porkyoot");
    expect(summary.username).toBe("porkyoot");
    expect(summary.totalContributions).toBe(1245);
    expect(summary.days).toHaveLength(140);
    expect(summary.days[0]?.date).toBe("2026-01-06");
    expect(summary.days[139]?.date).toBe("2026-06-05");
    expect(new Set(summary.days.map((d) => d.level))).toEqual(new Set([0, 1, 2, 3, 4]));
  });

  it("handles singular contribution text and missing totals safely", () => {
    const single = parseGithubContributionsHtml(
      `<span>1 contribution in the last year</span><td data-date="2026-12-20" data-level="3"></td>`,
      "etoile",
    );
    expect(single.totalContributions).toBe(1);
    expect(single.days).toEqual([{ date: "2026-12-20", level: 3 }]);

    const empty = parseGithubContributionsHtml("<div>empty</div>", "etoile");
    expect(empty).toEqual({ username: "etoile", totalContributions: 0, days: [] });
  });

  it("builds deterministic 140-day fallback activity with exact pattern", () => {
    const fb = buildFallbackGithubActivity("porkyoot");
    expect(fb.username).toBe("porkyoot");
    expect(fb.totalContributions).toBe(500);
    expect(fb.days).toHaveLength(140);
    expect(fb.days[0]).toEqual({ date: "day-000", level: 0 });
    expect(fb.days[8]).toEqual({ date: "day-008", level: 4 });
    expect(fb.days[14]).toEqual({ date: "day-014", level: 0 });
    expect(fb.days[139]).toEqual({ date: "day-139", level: 3 });
  });
});

describe("mapLatestGithubRepos normalization & limits", () => {
  it("filters forks and invalid names, normalizes fields, and enforces default and custom limits", () => {
    const raw = [
      { name: "forked-repo", fork: true, html_url: "https://github.com/porkyoot/forked" },
      { name: "", fork: false },
      { name: 42, fork: false },
      {
        name: "Pig.Is",
        fork: false,
        html_url: "https://github.com/porkyoot/pig.is",
        language: "  Astro  ",
        stargazers_count: 17,
        updated_at: "2026-12-24T12:00:00Z",
        description: "  Cosmic site  ",
      },
      {
        name: "NoHttps",
        fork: false,
        html_url: "http://insecure.example/repo",
        language: "   ",
        stargazers_count: Number.NaN,
        updated_at: 12345,
        description: null,
      },
      { name: "r3", stargazers_count: Number.POSITIVE_INFINITY },
      { name: "r4" },
      { name: "r5" },
      { name: "r6" },
      { name: "r7" },
    ];

    const defaultSix = mapLatestGithubRepos(raw);
    expect(defaultSix).toHaveLength(6);
    expect(defaultSix[0]).toEqual({
      id: "gh-pig.is",
      repoName: "Pig.Is",
      url: "https://github.com/porkyoot/pig.is",
      language: "Astro",
      stars: 17,
      updatedAt: "2026-12-24",
      description: "Cosmic site",
      defaultBranch: "main",
    });
    expect(defaultSix[1]).toEqual({
      id: "gh-nohttps",
      repoName: "NoHttps",
      url: "https://github.com/porkyoot/NoHttps",
      language: "Code",
      stars: 0,
      updatedAt: "",
      description: "",
      defaultBranch: "main",
    });
    expect(defaultSix[2]?.stars).toBe(0);

    expect(mapLatestGithubRepos(raw, 2).map((r) => r.repoName)).toEqual(["Pig.Is", "NoHttps"]);
  });
});

describe("extractReadmeFeaturedImage", () => {
  it("skips badges and resolves relative markdown or HTML image URLs", () => {
    const md = [
      "![CI](https://github.com/porkyoot/demo/actions/workflows/ci.yml/badge.svg)",
      "![License](https://img.shields.io/badge/license-MIT-blue)",
      "![Preview](./docs/preview.webp)",
    ].join("\n");
    expect(extractReadmeFeaturedImage(md, "porkyoot/demo", "main")).toBe(
      "https://raw.githubusercontent.com/porkyoot/demo/main/docs/preview.webp",
    );

    const html = '<p><img src="https://example.com/hero.png" alt="Hero" /></p>';
    expect(extractReadmeFeaturedImage(html, "porkyoot/demo", "master")).toBe("https://example.com/hero.png");
  });

  it("rejects insecure schemes, path traversal, and badge-only READMEs", () => {
    expect(
      extractReadmeFeaturedImage(
        "![Bad](http://insecure.example/a.png)\n![Data](data:image/png;base64,abc)",
        "p/r",
      ),
    ).toBeUndefined();
    expect(extractReadmeFeaturedImage("![Traversal](../secret.png)", "p/r")).toBeUndefined();
    expect(extractReadmeFeaturedImage("![Badge](https://badgen.net/npm/v/x)", "p/r")).toBeUndefined();
    expect(extractReadmeFeaturedImage("# Plain README", "p/r")).toBeUndefined();
  });
});
