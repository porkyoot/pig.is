import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { ArtGalleryShowcase } from "../src/components/organisms/ArtGalleryShowcase";
import { GumroadAssetGrid } from "../src/components/organisms/GumroadAssetGrid";
import { PageHeroBanner } from "../src/components/organisms/PageHeroBanner";
import { StorefrontPortalsCard } from "../src/components/organisms/StorefrontPortalsCard";
import {
  type ArtworkItem,
  extractArtworkVersions,
  filterArtworks,
  filterGumroadAssets,
  type GumroadAssetItem,
  STOREFRONT_PORTALS,
} from "../src/domain/creative";
import { initUiStore, setLocale } from "../src/stores/uiStore";

const SAMPLE_ASSETS: readonly GumroadAssetItem[] = [
  {
    id: "bh",
    category: "shader",
    isFree: true,
    priceLabel: "$0+ (Free / PWYW)",
    previewImage: "/images/creative/gumroad-gg-all.webp",
    gumroadUrl: "https://porky00t.gumroad.com/l/gg-ALL",
    title: {
      fr: "Relativistic Black Hole & Wormhole Shader",
      en: "Relativistic Black Hole & Wormhole Shader",
    },
    summary: { fr: "Relativité générale en HLSL.", en: "General Relativity in HLSL." },
    techTags: ["HLSL", "General Relativity"],
  },
  {
    id: "props",
    category: "props-3d",
    isFree: false,
    priceLabel: "$5",
    previewImage: "/images/ref/details/ribbon-bell.png",
    gumroadUrl: "https://porkyoot.gumroad.com",
    title: { fr: "3D Starry Accessories & Props Pack", en: "3D Starry Accessories & Props Pack" },
    summary: { fr: "Props 3D PC & Quest.", en: "PC & Quest 3D props." },
    techTags: ["PC & Quest"],
  },
];

const SAMPLE_ARTWORKS: readonly ArtworkItem[] = [
  {
    id: "art-1",
    category: "character-art",
    version: "v3",
    platform: "furaffinity",
    imageSrc: "/images/etoile/portrait-cutepose.png",
    originalUrl: "https://www.furaffinity.net/user/porkyoot",
    artist: "@porkyoot",
    title: { fr: "Étoile Cutepose", en: "Étoile Cutepose" },
    caption: { fr: "Portrait cosmique.", en: "Cosmic portrait." },
  },
  {
    id: "art-2",
    category: "logos-badges",
    version: "v1",
    platform: "deviantart",
    imageSrc: "/badge-88x31.svg",
    originalUrl: "https://www.deviantart.com/porkyoot",
    artist: "@porkyoot",
    title: { fr: "Badge 88x31", en: "88x31 Badge" },
    caption: { fr: "Badge Indie Web.", en: "Indie Web badge." },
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

describe("Creative domain filters & portals", () => {
  it("filters Gumroad assets by category and free status and filters artworks by category", () => {
    expect(filterGumroadAssets(SAMPLE_ASSETS, "all")).toHaveLength(2);
    expect(filterGumroadAssets(SAMPLE_ASSETS, "shader").map((i) => i.id)).toEqual(["bh"]);
    expect(filterGumroadAssets(SAMPLE_ASSETS, "free").map((i) => i.id)).toEqual(["bh"]);
    expect(filterGumroadAssets(SAMPLE_ASSETS, "props-3d").map((i) => i.id)).toEqual(["props"]);

    expect(filterArtworks(SAMPLE_ARTWORKS, "all")).toHaveLength(2);
    expect(filterArtworks(SAMPLE_ARTWORKS, "logos-badges").map((i) => i.id)).toEqual(["art-2"]);
    expect(filterArtworks(SAMPLE_ARTWORKS, "all", "v3").map((i) => i.id)).toEqual(["art-1"]);
    expect(extractArtworkVersions(SAMPLE_ARTWORKS)).toEqual(["v1", "v3"]);
    expect(STOREFRONT_PORTALS.map((p) => p.id)).toEqual([
      "portal-gumroad",
      "portal-furaffinity",
      "portal-deviantart",
      "portal-github",
    ]);
  });
});

describe("Creative Workshop interactive components", () => {
  it("renders banner, filters Gumroad assets, renders 4 storefront portals, and opens artwork lightbox", () => {
    initUiStore();
    setLocale("fr");

    render(
      <>
        <PageHeroBanner
          title={{ fr: "ÉTOILE'S CREATIVE WORKSHOP & ASSETS", en: "ÉTOILE'S CREATIVE WORKSHOP & ASSETS" }}
          subtitle={{ fr: "Shaders HLSL & galerie 2D", en: "HLSL shaders & 2D gallery" }}
          badgeLabel={{ fr: "Vibecode", en: "Vibecode" }}
          initialLocale="fr"
        />
        <GumroadAssetGrid assets={SAMPLE_ASSETS} initialLocale="fr" />
        <StorefrontPortalsCard initialLocale="fr" />
        <ArtGalleryShowcase artworks={SAMPLE_ARTWORKS} initialLocale="fr" />
      </>,
    );

    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("ÉTOILE'S CREATIVE WORKSHOP & ASSETS");
    expect(screen.getByText("gumroad_assets.dat").textContent).toBe("gumroad_assets.dat");
    expect(screen.getByText("storefront_hubs.md").textContent).toBe("storefront_hubs.md");
    expect(screen.getByText("art_gallery.dat").textContent).toBe("art_gallery.dat");
    expect(screen.getByText("Gumroad Store").textContent).toBe("Gumroad Store");
    expect(screen.queryByText(/SoundCloud/i)).toBeNull();
    expect(screen.queryByText("Animations & VFX")).toBeNull();

    // Filter Gumroad assets to Free / $0+
    fireEvent.click(screen.getByText("Free / $0+"));
    expect(screen.getByText("Relativistic Black Hole & Wormhole Shader").textContent).toContain("Black Hole");
    expect(screen.queryByText("3D Starry Accessories & Props Pack")).toBeNull();

    // Open artwork lightbox and step to next artwork
    fireEvent.click(screen.getByRole("button", { name: "Ouvrir l'illustration: Étoile Cutepose" }));
    expect(screen.getByText("@porkyoot · 1 / 2").textContent).toBe("@porkyoot · 1 / 2");
    expect(screen.getByRole("link", { name: "Voir sur FurAffinity" }).getAttribute("href")).toBe(
      "https://www.furaffinity.net/user/porkyoot",
    );
    fireEvent.click(screen.getByRole("button", { name: "Suivante" }));
    expect(screen.getByText("@porkyoot · 2 / 2").textContent).toBe("@porkyoot · 2 / 2");
    expect(screen.getByRole("link", { name: "Voir sur deviantArt" }).getAttribute("href")).toBe(
      "https://www.deviantart.com/porkyoot",
    );
  });
});
