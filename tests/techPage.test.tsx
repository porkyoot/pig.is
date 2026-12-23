import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { GithubCodeCard } from "../src/components/organisms/GithubCodeCard";
import { IotHomelabCard } from "../src/components/organisms/IotHomelabCard";
import { SpaceCurationsCard } from "../src/components/organisms/SpaceCurationsCard";
import { YoutubeRadarCard } from "../src/components/organisms/YoutubeRadarCard";
import {
  buildYoutubeNoCookieEmbedUrl,
  mergeGithubRepoStats,
  mergeYoutubeOEmbed,
  type TechEnrichedProject,
  type TechEnrichedYoutube,
  type TechHomelabService,
  type TechIotData,
  type TechProjectYaml,
  type TechSpaceCuration,
  type TechYoutubeYaml,
} from "../src/domain/tech";
import { initUiStore, setLocale } from "../src/stores/uiStore";

const SAMPLE_IOT: TechIotData = {
  boardTitle: { fr: "ESP32 & Home Assistant", en: "ESP32 & Home Assistant" },
  boardSubtitle: { fr: "Capteurs locaux", en: "Local sensors" },
  boardImage: "/images/tech/esp32-board.svg",
  sensors: [
    {
      id: "zigbee",
      iconName: "sensors",
      label: { fr: "Zigbee Mesh", en: "Zigbee Mesh" },
      value: { fr: "24 nœuds", en: "24 nodes" },
      interactive: false,
    },
    {
      id: "neon",
      iconName: "tungsten",
      label: { fr: "Étoile Neon Sign", en: "Étoile Neon Sign" },
      value: { fr: "ON", en: "ON" },
      interactive: true,
    },
  ],
};

const SAMPLE_HOMELAB: readonly TechHomelabService[] = [
  {
    id: "ha",
    name: "home-assistant",
    image: "ghcr.io/home-assistant/home-assistant:stable",
    status: "Up 18 days",
    role: { fr: "Domotique locale", en: "Local automation" },
  },
];

const SAMPLE_PROJECTS: readonly TechEnrichedProject[] = [
  {
    id: "repo-pig-is",
    repoName: "pig.is",
    url: "https://github.com/porkyoot/pig.is",
    languages: ["TypeScript", "Rust"],
    fallbackStars: 12,
    fallbackUpdated: "2026-12-20",
    stars: 42,
    updatedAt: "2026-12-23",
    summary: { fr: "Site personnel Candy XP.", en: "Candy XP personal site." },
  },
];

const SAMPLE_SPACE: readonly TechSpaceCuration[] = [
  {
    id: "jwst",
    observatory: "James Webb (JWST)",
    image: "/images/tech/jwst-deepfield.svg",
    officialUrl: "https://science.nasa.gov/mission/webb/",
    credit: "NASA, ESA, CSA, STScI",
    title: { fr: "Lentilles gravitationnelles (JWST)", en: "Gravitational Lensing (JWST)" },
    commentary: { fr: "Arcs gravitationnels cosmiques.", en: "Cosmic gravitational arcs." },
    tags: ["Infrared", "Deep Field"],
  },
];

const SAMPLE_VIDEOS: readonly TechEnrichedYoutube[] = [
  {
    id: "yt-anton",
    url: "https://www.youtube.com/watch?v=9P6rdqiybaw",
    videoId: "9P6rdqiybaw",
    tag: "Astrophysics & Space",
    channel: "Anton Petrov",
    title: "JWST Deep Space Update",
    thumbnailUrl: "/images/tech/youtube-science-thumb.svg",
    note: { fr: "Veille quotidienne.", en: "Daily watch." },
  },
];

beforeAll(() => {
  const originalAttach = HTMLElement.prototype.attachInternals;
  HTMLElement.prototype.attachInternals = function attachInternalsWithStates() {
    const base = typeof originalAttach === "function" ? originalAttach.call(this) : ({} as ElementInternals);
    if (!("states" in base) || base.states === undefined) {
      Object.defineProperty(base, "states", { value: new Set<string>(), configurable: true });
    }
    return base;
  };
});

afterEach(() => {
  cleanup();
});

describe("Tech domain GitHub & YouTube enrichment", () => {
  it("merges live GitHub repo stats and YouTube oEmbed metadata with safe offline fallbacks", () => {
    const yamlProjects: readonly TechProjectYaml[] = [
      {
        id: "p1",
        repoName: "pig.is",
        url: "https://github.com/porkyoot/pig.is",
        languages: ["TypeScript"],
        fallbackStars: 5,
        fallbackUpdated: "2026-12-01",
        summary: { fr: "Site", en: "Site" },
      },
      {
        id: "p2",
        repoName: "offline-repo",
        url: "https://github.com/porkyoot/offline",
        languages: ["Rust"],
        fallbackStars: 3,
        fallbackUpdated: "2026-11-10",
        summary: { fr: "Hors ligne", en: "Offline" },
      },
    ];
    const merged = mergeGithubRepoStats(yamlProjects, [
      {
        name: "PIG.IS",
        stargazers_count: 99,
        updated_at: "2026-12-23T14:20:00Z",
        html_url: "https://github.com/porkyoot/pig.is",
      },
    ]);
    expect(merged[0]?.stars).toBe(99);
    expect(merged[0]?.updatedAt).toBe("2026-12-23");
    expect(merged[1]?.stars).toBe(3);
    expect(merged[1]?.updatedAt).toBe("2026-11-10");

    const ytYaml: TechYoutubeYaml = {
      id: "yt-1",
      url: "https://www.youtube.com/watch?v=abc123",
      videoId: "abc123",
      tag: "AI & Simulation Research",
      fallbackChannel: "Two Minute Papers",
      fallbackTitle: "Fallback Title",
      fallbackThumbnail: "/images/tech/youtube-science-thumb.svg",
      note: { fr: "Note", en: "Note" },
    };
    const enriched = mergeYoutubeOEmbed(ytYaml, {
      title: "Real oEmbed Title",
      author_name: "Two Minute Papers",
      thumbnail_url: "https://i.ytimg.com/vi/abc123/hqdefault.jpg",
    });
    expect(enriched.title).toBe("Real oEmbed Title");
    expect(enriched.thumbnailUrl).toBe("https://i.ytimg.com/vi/abc123/hqdefault.jpg");

    const fallback = mergeYoutubeOEmbed(ytYaml, null);
    expect(fallback.title).toBe("Fallback Title");
    expect(fallback.thumbnailUrl).toBe("/images/tech/youtube-science-thumb.svg");

    expect(buildYoutubeNoCookieEmbedUrl("9P6rdqiybaw")).toBe(
      "https://www.youtube-nocookie.com/embed/9P6rdqiybaw?autoplay=1&rel=0",
    );
  });
});

describe("Tech Lab interactive components", () => {
  it("toggles ESP32 Neon Sign, renders Solarized Docker & GitHub cards, opens Space modal, and defers YouTube iframe", () => {
    initUiStore();
    setLocale("fr");

    const { container } = render(
      <>
        <IotHomelabCard iot={SAMPLE_IOT} services={SAMPLE_HOMELAB} initialLocale="fr" />
        <GithubCodeCard projects={SAMPLE_PROJECTS} initialLocale="fr" />
        <SpaceCurationsCard curations={SAMPLE_SPACE} initialLocale="fr" />
        <YoutubeRadarCard videos={SAMPLE_VIDEOS} initialLocale="fr" />
      </>,
    );

    // Interactive ESP32 Neon Sign toggle
    const espBox = container.querySelector(".pig-tech-espBox");
    expect(espBox?.getAttribute("data-neon")).toBe("on");
    fireEvent.click(screen.getByRole("button", { name: /Allumer ou éteindre Étoile Neon Sign/i }));
    expect(espBox?.getAttribute("data-neon")).toBe("off");

    // Solarized Dark terminal & GitHub repo card
    expect(screen.getByText("home-assistant").textContent).toBe("home-assistant");
    expect(screen.getByText("pig.is").textContent).toBe("pig.is");

    // Space curation modal
    fireEvent.click(
      screen.getByRole("button", { name: "Inspecter la découverte: Lentilles gravitationnelles (JWST)" }),
    );
    expect(screen.getByText("Crédit : NASA, ESA, CSA, STScI").textContent).toContain("NASA");

    // Privacy-first YouTube: zero iframe before click, youtube-nocookie iframe after click
    expect(container.querySelector("iframe")).toBeNull();
    fireEvent.click(
      screen.getByRole("button", {
        name: "Charger le lecteur YouTube sans cookies pour JWST Deep Space Update",
      }),
    );
    const frame = container.querySelector("iframe");
    expect(frame?.getAttribute("src")).toBe(
      "https://www.youtube-nocookie.com/embed/9P6rdqiybaw?autoplay=1&rel=0",
    );
  });
});
