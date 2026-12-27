import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { SnackbarHost } from "../src/components/molecules/SnackbarHost";
import { BlueskyMicroblogFeed } from "../src/components/organisms/BlueskyMicroblogFeed";
import { ConstellationForceGraph } from "../src/components/organisms/ConstellationForceGraph";
import { ProfileHeroCard } from "../src/components/organisms/ProfileHeroCard";
import { SiteTaskbar } from "../src/components/organisms/SiteTaskbar";
import rawLinks from "../src/content/constellation/links.json";
import type { ConstellationEntry } from "../src/domain/constellationGraph";
import type { MicroblogFeedItem } from "../src/domain/microblog";
import { $auroraFx, $locale, initUiStore, setAuroraFx, setLocale } from "../src/stores/uiStore";

const ENTRIES = rawLinks as readonly ConstellationEntry[];

beforeAll(() => {
  const originalAttach = HTMLElement.prototype.attachInternals;
  HTMLElement.prototype.attachInternals = function attachInternalsWithStates() {
    const base = typeof originalAttach === "function" ? originalAttach.call(this) : ({} as ElementInternals);
    if (!("states" in base) || base.states === undefined) {
      Object.defineProperty(base, "states", {
        value: new Set<string>(),
        configurable: true,
      });
    }
    return base;
  };
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("Étoile's Hub Bento components and SiteTaskbar", () => {
  it("renders ProfileHeroCard with Pacifico rainbow heading, snout boop CTA, and no icebreaker", () => {
    initUiStore();
    setLocale("fr");
    render(<ProfileHeroCard locale="fr" />);

    const heading = screen.getByRole("heading", { level: 1, name: "Étoile" });
    expect(heading.className).toContain("hub-profile__etoileHeading");
    expect(heading.querySelector(".hub-profile__etoileTitle")).not.toBeNull();
    expect(heading.textContent).toContain("\u{1F31F}");
    expect(screen.getByText(/BOOP MA TRUFFE !/)).toBeTruthy();
    expect(screen.getByText(/Rondouillet, chaotique/)).toBeTruthy();
    expect(screen.queryByText(/Lance un sujet/)).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Booper la truffe d'Étoile" }));
    expect(screen.getByText(/1 boops/)).toBeTruthy();
  });

  it("renders SiteTaskbar with frameless overflowing Star-Pig orb, 5 tabs, and Aurora WebGL switch", () => {
    setAuroraFx(true);
    const { container } = render(<SiteTaskbar activeRoute="home" initialLocale="fr" />);

    const orbImg = container.querySelector('img[src="/icons/star-pig-orb.svg"]');
    const starOrbBtn = container.querySelector(".candy-xp-taskbar__starOrb");
    expect(orbImg).not.toBeNull();
    expect(starOrbBtn).not.toBeNull();
    expect(screen.queryByText(/Hub \/ Accueil/)).toBeNull();
    expect(screen.getByText("Ref Sheet")).toBeTruthy();
    expect(screen.getByText("Gaming")).toBeTruthy();
    expect(screen.getByText("Setup & VR")).toBeTruthy();

    setAuroraFx(false);
    expect($auroraFx.get()).toBe(false);
    expect(document.documentElement.dataset.auroraFx).toBe("off");
    setAuroraFx(true);
  });

  it("renders ConstellationForceGraph accessible list mode and copies Discord username with toast", async () => {
    $locale.set("fr");
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(globalThis.navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });

    render(
      <>
        <ConstellationForceGraph entries={ENTRIES} initialLocale="fr" initialView="list" />
        <SnackbarHost initialLocale="fr" />
      </>,
    );

    expect(screen.getByText("constellation.exe")).toBeTruthy();
    expect(screen.getByText("STREAMING")).toBeTruthy();
    expect(screen.getByText("CRÉATIF")).toBeTruthy();

    const discordButton = screen.getByRole("button", { name: "Discord (porkyoot)" });
    fireEvent.click(discordButton);

    await waitFor(() => {
      expect(writeText).toHaveBeenCalledWith("porkyoot");
      expect(screen.getByRole("status").textContent).toContain("porkyoot");
    });
  });

  it("renders BlueskyMicroblogFeed purely from POSSE items without client Bluesky API fetch", () => {
    $locale.set("en");
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    const items: readonly MicroblogFeedItem[] = [
      {
        id: "posse-1",
        slug: "2026-12-27t16-30-00-posse-launch",
        source: "posse",
        permalink: "/posts/2026-12-27t16-30-00-posse-launch/",
        canonicalUrl: "https://pig.is/posts/2026-12-27t16-30-00-posse-launch/",
        authorName: "Étoile",
        textEn: "Pure POSSE post on pig.is!",
        createdAt: "2026-12-27T16:30:00.000Z",
        tags: ["etoileart"],
        images: [],
        syndication: {
          bluesky: {
            url: "https://bsky.app/profile/porkyoot.bsky.social/post/3n5oefp7vcw2a",
            postedAt: "2026-12-27T19:30:35.000Z",
          },
        },
      },
    ];

    render(<BlueskyMicroblogFeed initialFeedItems={items} initialLocale="en" />);
    expect(screen.getByText("microblog.md").textContent).toBe("microblog.md");
    expect(screen.getByText("Pure POSSE post on pig.is!").textContent).toBe("Pure POSSE post on pig.is!");
    expect(fetchSpy).not.toHaveBeenCalled();

    const bskyLink = screen.getByRole("link", { name: "View this post on Bluesky" });
    expect(bskyLink.getAttribute("href")).toBe(
      "https://bsky.app/profile/porkyoot.bsky.social/post/3n5oefp7vcw2a",
    );
  });
});
