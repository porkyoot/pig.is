import {
  buildFallbackGithubActivity,
  extractReadmeFeaturedImage,
  type GithubActivitySummary,
  type GithubLatestProject,
  mapLatestGithubRepos,
  parseGithubContributionsHtml,
} from "../domain/githubActivity";
import {
  buildFallbackFeedEntry,
  isExcludedRssSource,
  parseRssOrAtomXml,
  type RssFeedEntry,
  type RssFeedSourceConfig,
  sortRssEntriesNewestFirst,
} from "../domain/rssParser";

const FETCH_TIMEOUT_MS = 4500;
const GITHUB_USER = "porkyoot";
const GITHUB_REPOS_URL = `https://api.github.com/users/${GITHUB_USER}/repos?sort=updated&per_page=10`;
const GITHUB_CONTRIB_URL = `https://github.com/users/${GITHUB_USER}/contributions`;

async function fetchTextWithTimeout(url: string, accept: string): Promise<string | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: accept, "User-Agent": "pig-is-astro-build" },
    });
    if (!response.ok) {
      return null;
    }
    return await response.text();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchRssFeedsAtBuild(
  sources: readonly RssFeedSourceConfig[],
): Promise<readonly RssFeedEntry[]> {
  const allowedSources = sources.filter((source) => !isExcludedRssSource(source));
  const batches = await Promise.all(
    allowedSources.map(async (source) => {
      const xml = await fetchTextWithTimeout(
        source.feedUrl,
        "application/atom+xml, application/rss+xml, text/xml",
      );
      if (xml === null) {
        return [buildFallbackFeedEntry(source)];
      }
      const parsed = parseRssOrAtomXml(xml, source);
      return parsed.length > 0 ? parsed : [buildFallbackFeedEntry(source)];
    }),
  );
  return sortRssEntriesNewestFirst(batches.flat());
}

export async function fetchGithubActivityAtBuild(): Promise<GithubActivitySummary> {
  const html = await fetchTextWithTimeout(GITHUB_CONTRIB_URL, "text/html");
  if (html === null) {
    return buildFallbackGithubActivity(GITHUB_USER);
  }
  const parsed = parseGithubContributionsHtml(html, GITHUB_USER);
  return parsed.days.length > 0 ? parsed : buildFallbackGithubActivity(GITHUB_USER);
}

async function attachReadmeFeaturedImage(project: GithubLatestProject): Promise<GithubLatestProject> {
  const branch = project.defaultBranch ?? "main";
  const repoPath = `${GITHUB_USER}/${project.repoName}`;
  const readmeUrl = `https://raw.githubusercontent.com/${repoPath}/${encodeURIComponent(branch)}/README.md`;
  const markdown = await fetchTextWithTimeout(readmeUrl, "text/plain");
  if (markdown === null) {
    return project;
  }
  const featuredImageUrl = extractReadmeFeaturedImage(markdown, repoPath, branch);
  return featuredImageUrl !== undefined ? { ...project, featuredImageUrl } : project;
}

export async function fetchLatestGithubProjectsAtBuild(
  fallback: readonly GithubLatestProject[],
): Promise<readonly GithubLatestProject[]> {
  const raw = await fetchTextWithTimeout(GITHUB_REPOS_URL, "application/json");
  if (raw === null) {
    return fallback;
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return fallback;
    }
    const mapped = mapLatestGithubRepos(parsed, 6);
    if (mapped.length === 0) {
      return fallback;
    }
    return await Promise.all(mapped.map(attachReadmeFeaturedImage));
  } catch {
    return fallback;
  }
}
