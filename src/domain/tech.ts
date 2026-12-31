import type { LocalizedString } from "../stores/uiStore";

export type TechIotSensor = {
  readonly id: string;
  readonly iconName: string;
  readonly label: LocalizedString;
  readonly value: LocalizedString;
  readonly interactive: boolean;
};

export type TechIotData = {
  readonly boardTitle: LocalizedString;
  readonly boardSubtitle: LocalizedString;
  readonly boardImage: string;
  readonly sensors: readonly TechIotSensor[];
};

export type TechHomelabService = {
  readonly id: string;
  readonly name: string;
  readonly image: string;
  readonly status: string;
  readonly role: LocalizedString;
};

export type TechProjectYaml = {
  readonly id: string;
  readonly repoName: string;
  readonly url: string;
  readonly languages: readonly string[];
  readonly fallbackStars: number;
  readonly fallbackUpdated: string;
  readonly summary: LocalizedString;
};

export type TechEnrichedProject = TechProjectYaml & {
  readonly stars: number;
  readonly updatedAt: string;
  readonly featuredImageUrl?: string | undefined;
};

export type TechSpaceCuration = {
  readonly id: string;
  readonly observatory: string;
  readonly image: string;
  readonly officialUrl: string;
  readonly credit: string;
  readonly title: LocalizedString;
  readonly commentary: LocalizedString;
  readonly tags: readonly string[];
};

export type TechYoutubeYaml = {
  readonly id: string;
  readonly url: string;
  readonly videoId: string;
  readonly tag: string;
  readonly fallbackChannel: string;
  readonly fallbackTitle: string;
  readonly fallbackThumbnail: string;
  readonly note: LocalizedString;
};

export type TechEnrichedYoutube = {
  readonly id: string;
  readonly url: string;
  readonly videoId: string;
  readonly tag: string;
  readonly channel: string;
  readonly title: string;
  readonly thumbnailUrl: string;
  readonly note: LocalizedString;
};

export type GithubRepoApiItem = {
  readonly name?: unknown;
  readonly stargazers_count?: unknown;
  readonly updated_at?: unknown;
  readonly html_url?: unknown;
};

type YoutubeOEmbedPayload = {
  readonly title?: unknown;
  readonly author_name?: unknown;
  readonly thumbnail_url?: unknown;
};

export function mergeGithubRepoStats(
  projects: readonly TechProjectYaml[],
  apiRepos: readonly GithubRepoApiItem[],
): readonly TechEnrichedProject[] {
  const byLowerName = new Map<string, GithubRepoApiItem>();
  for (const repo of apiRepos) {
    if (typeof repo.name === "string" && repo.name.length > 0) {
      byLowerName.set(repo.name.toLowerCase(), repo);
    }
  }

  return projects.map((project) => {
    const match = byLowerName.get(project.repoName.toLowerCase());
    const stars =
      typeof match?.stargazers_count === "number" && Number.isFinite(match.stargazers_count)
        ? match.stargazers_count
        : project.fallbackStars;
    const rawUpdated = typeof match?.updated_at === "string" ? match.updated_at.slice(0, 10) : "";
    const updatedAt = rawUpdated.length === 10 ? rawUpdated : project.fallbackUpdated;
    const url =
      typeof match?.html_url === "string" && match.html_url.startsWith("https://")
        ? match.html_url
        : project.url;

    return { ...project, url, stars, updatedAt };
  });
}

export function mergeYoutubeOEmbed(
  entry: TechYoutubeYaml,
  payload: YoutubeOEmbedPayload | null,
): TechEnrichedYoutube {
  const title =
    typeof payload?.title === "string" && payload.title.trim().length > 0
      ? payload.title.trim()
      : entry.fallbackTitle;
  const channel =
    typeof payload?.author_name === "string" && payload.author_name.trim().length > 0
      ? payload.author_name.trim()
      : entry.fallbackChannel;
  const thumbnailUrl =
    typeof payload?.thumbnail_url === "string" && payload.thumbnail_url.startsWith("https://")
      ? payload.thumbnail_url
      : entry.fallbackThumbnail;

  return {
    id: entry.id,
    url: entry.url,
    videoId: entry.videoId,
    tag: entry.tag,
    channel,
    title,
    thumbnailUrl,
    note: entry.note,
  };
}

export function buildYoutubeNoCookieEmbedUrl(videoId: string): string {
  const safeId = encodeURIComponent(videoId.trim());
  return `https://www.youtube-nocookie.com/embed/${safeId}?autoplay=1&rel=0`;
}
