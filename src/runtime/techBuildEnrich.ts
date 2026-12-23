import {
  type GithubRepoApiItem,
  mergeGithubRepoStats,
  mergeYoutubeOEmbed,
  type TechEnrichedProject,
  type TechEnrichedYoutube,
  type TechProjectYaml,
  type TechYoutubeYaml,
  type YoutubeOEmbedPayload,
} from "../domain/tech";

const GITHUB_REPOS_URL = "https://api.github.com/users/porkyoot/repos?sort=updated&per_page=15";
const FETCH_TIMEOUT_MS = 3200;

async function fetchJsonWithTimeout(url: string): Promise<unknown> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: "application/json", "User-Agent": "pig-is-astro-build" },
    });
    if (!response.ok) {
      return null;
    }
    return await response.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function enrichGithubProjectsAtBuild(
  projects: readonly TechProjectYaml[],
): Promise<readonly TechEnrichedProject[]> {
  const payload = await fetchJsonWithTimeout(GITHUB_REPOS_URL);
  const repos: readonly GithubRepoApiItem[] = Array.isArray(payload) ? (payload as GithubRepoApiItem[]) : [];
  return mergeGithubRepoStats(projects, repos);
}

export async function enrichYoutubeRadarAtBuild(
  entries: readonly TechYoutubeYaml[],
): Promise<readonly TechEnrichedYoutube[]> {
  const tasks = entries.map(async (entry) => {
    const endpoint = `https://www.youtube.com/oembed?url=${encodeURIComponent(entry.url)}&format=json`;
    const payload = await fetchJsonWithTimeout(endpoint);
    const parsed = typeof payload === "object" && payload !== null ? (payload as YoutubeOEmbedPayload) : null;
    return mergeYoutubeOEmbed(entry, parsed);
  });
  return Promise.all(tasks);
}
