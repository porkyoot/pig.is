import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { SnackbarHost } from "../src/components/molecules/SnackbarHost";
import { BlueskyMicroblogFeed } from "../src/components/organisms/BlueskyMicroblogFeed";
import { ConstellationForceGraph } from "../src/components/organisms/ConstellationForceGraph";
import { ProfileHeroCard } from "../src/components/organisms/ProfileHeroCard";
import { SiteTaskbar } from "../src/components/organisms/SiteTaskbar";
import rawLinks from "../src/content/constellation/links.json";
import { FALLBACK_BLUESKY_POSTS } from "../src/domain/blueskyFeed";
import type { ConstellationEntry } from "../src/domain/constellationGraph";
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

  it("renders BlueskyMicroblogFeed initial posts and refreshes from public API", async () => {
    $locale.set("en");
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          feed: [
            {
              post: {
                uri: "at://did:plc:123/app.bsky.feed.post/fresh1",
                author: { handle: "porkyoot.bsky.social", displayName: "Étoile" },
                record: { text: "Fresh post from Bluesky API!", createdAt: new Date().toISOString() },
                likeCount: 42,
                repostCount: 9,
                replyCount: 2,
              },
            },
          ],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      ),
    );

    render(<BlueskyMicroblogFeed initialPosts={FALLBACK_BLUESKY_POSTS} initialLocale="en" />);
    expect(screen.getByText("microblog.md").textContent).toBe("microblog.md");

    await waitFor(() => {
      const freshPost = screen.getByText("Fresh post from Bluesky API!");
      expect(freshPost.textContent).toBe("Fresh post from Bluesky API!");
      const bskyLink = screen.getByRole("link", { name: "View this post on Bluesky" });
      expect(bskyLink.getAttribute("href")).toBe("https://bsky.app/profile/porkyoot.bsky.social/post/fresh1");
    });
  });
});
