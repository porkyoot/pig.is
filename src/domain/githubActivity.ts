import type { GithubRepoApiItem } from "./tech";

type GithubContributionDay = {
  readonly date: string;
  readonly level: 0 | 1 | 2 | 3 | 4;
};

export type GithubActivitySummary = {
  readonly username: string;
  readonly totalContributions: number;
  readonly days: readonly GithubContributionDay[];
};

export type GithubLatestProject = {
  readonly id: string;
  readonly repoName: string;
  readonly url: string;
  readonly language: string;
  readonly stars: number;
  readonly updatedAt: string;
  readonly description: string;
};

type RawGithubRepo = GithubRepoApiItem & {
  readonly description?: unknown;
  readonly language?: unknown;
  readonly fork?: unknown;
};

const LEVEL_MAP: Readonly<Record<string, 0 | 1 | 2 | 3 | 4>> = {
  "0": 0,
  "1": 1,
  "2": 2,
  "3": 3,
  "4": 4,
};

export function parseGithubContributionsHtml(html: string, username: string): GithubActivitySummary {
  const days: GithubContributionDay[] = [];
  const cellRegex = /data-date="(\d{4}-\d{2}-\d{2})"[^>]*data-level="([0-4])"/g;
  for (const match of html.matchAll(cellRegex)) {
    const date = match[1];
    const level = match[2];
    if (date !== undefined && level !== undefined) {
      days.push({ date, level: LEVEL_MAP[level] ?? 0 });
    }
  }
  days.sort((a, b) => a.date.localeCompare(b.date));

  const totalMatch = /(\d[\d,]*)\s+contributions?\s+in\s+the\s+last\s+year/i.exec(html);
  const parsedTotal = totalMatch?.[1] !== undefined ? Number(totalMatch[1].replace(/,/g, "")) : 0;

  return {
    username,
    totalContributions: Number.isFinite(parsedTotal) ? parsedTotal : 0,
    days: days.slice(-140),
  };
}

export function buildFallbackGithubActivity(username: string): GithubActivitySummary {
  const pattern: readonly (0 | 1 | 2 | 3 | 4)[] = [0, 1, 2, 1, 3, 2, 0, 1, 4, 2, 1, 0, 2, 3];
  const days: GithubContributionDay[] = Array.from({ length: 140 }, (_, i) => ({
    date: `day-${String(i).padStart(3, "0")}`,
    level: pattern[i % pattern.length] ?? 0,
  }));
  return { username, totalContributions: 500, days };
}

function readNonEmptyString(val: unknown, fallback: string): string {
  return typeof val === "string" && val.trim().length > 0 ? val.trim() : fallback;
}

function normalizeRepoItem(repo: RawGithubRepo): GithubLatestProject | null {
  if (repo.fork === true || typeof repo.name !== "string" || repo.name.length === 0) {
    return null;
  }
  const rawUrl = typeof repo.html_url === "string" ? repo.html_url : "";
  const url = rawUrl.startsWith("https://") ? rawUrl : `https://github.com/porkyoot/${repo.name}`;
  const stars =
    typeof repo.stargazers_count === "number" && Number.isFinite(repo.stargazers_count)
      ? repo.stargazers_count
      : 0;
  const updatedAt = typeof repo.updated_at === "string" ? repo.updated_at.slice(0, 10) : "";

  return {
    id: `gh-${repo.name.toLowerCase()}`,
    repoName: repo.name,
    url,
    language: readNonEmptyString(repo.language, "Code"),
    stars,
    updatedAt,
    description: readNonEmptyString(repo.description, ""),
  };
}

export function mapLatestGithubRepos(
  apiRepos: readonly RawGithubRepo[],
  limit = 6,
): readonly GithubLatestProject[] {
  const out: GithubLatestProject[] = [];
  for (const repo of apiRepos) {
    const normalized = normalizeRepoItem(repo);
    if (normalized !== null) {
      out.push(normalized);
    }
    if (out.length >= limit) {
      break;
    }
  }
  return out;
}
