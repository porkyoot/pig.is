import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { SnackbarHost } from "../src/components/molecules/SnackbarHost";
import { ArcadeStreamArchiveCard } from "../src/components/organisms/ArcadeStreamArchiveCard";
import { GamingBanner } from "../src/components/organisms/GamingBanner";
import { GamingHandlesCard } from "../src/components/organisms/GamingHandlesCard";
import { Hub3DShowcase } from "../src/components/organisms/Hub3DShowcase";
import { NintendoSwitchConnectCard } from "../src/components/organisms/NintendoSwitchConnectCard";
import {
  type GamingArchiveItem,
  type GamingNintendoData,
  type GamingPlaystyleTag,
  type GamingProfileItem,
  resolveAvailableModelUrl,
} from "../src/domain/gaming";
import { initUiStore, setLocale } from "../src/stores/uiStore";

const SAMPLE_NINTENDO: GamingNintendoData = {
  handle: "porkyoot",
  friendCode: "SW-1234-5678-9012",
  islandName: "Snorklin",
  dreamAddress: "DA-4321-8765-2109",
  nativeFruit: { fr: "Pêches & Citrons cosmiques", en: "Peaches & Cosmic Lemons" },
  statusNote: { fr: "Soirées Mario Kart & ACNH !", en: "Mario Kart & ACNH nights!" },
  villagers: [
    { id: "agnes", name: "Agnes", iconPath: "/images/villagers/agnes.png" },
    { id: "sasha", name: "Sasha", iconPath: "/images/villagers/sasha.png" },
  ],
};

const SAMPLE_PROFILES: readonly GamingProfileItem[] = [
  {
    id: "profile-vrchat",
    platform: "VRChat",
    brandKey: "vrchat",
    iconName: "vrpano",
    handle: "porkyoot",
    copyValue: "porkyoot",
    url: "https://vrchat.com",
    note: { fr: "Social VR", en: "Social VR" },
  },
  {
    id: "profile-minecraft",
    platform: "Minecraft",
    iconName: "deployed_code",
    handle: "porkyoot",
    copyValue: "porkyoot",
    note: { fr: "Fabric / Quilt", en: "Fabric / Quilt" },
  },
];

const SAMPLE_TAGS: readonly GamingPlaystyleTag[] = [
  { id: "cozy", iconName: "cottage", tone: "tertiary", label: { fr: "Cozy Sandbox", en: "Cozy Sandbox" } },
  { id: "vr", iconName: "vrpano", tone: "secondary", label: { fr: "Social VR", en: "Social VR" } },
];

const SAMPLE_GAMES: readonly GamingArchiveItem[] = [
  {
    id: "game-vrchat",
    name: "VRChat",
    platform: "PCVR",
    iconName: "vrpano",
    tone: "primary",
    genre: { fr: "Social VR", en: "Social VR" },
    vibe: { fr: "Explorations cosy", en: "Cozy explorations" },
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
  vi.restoreAllMocks();
});

describe("Gaming domain model resolution", () => {
  it("resolves primary model path, falls back when primary is absent, and returns null when missing", () => {
    const primaryVr = "/virtual/vrchat-avatar";
    const primaryMc = "/virtual/minecraft-avatar";
    const primaryAcnh = "/virtual/acnh-avatar";
    const available = new Set(["/models/Etoile5_Cutepose.glb", primaryVr]);
    expect(resolveAvailableModelUrl(primaryVr, "/models/Etoile5_Cutepose.glb", available)).toBe(primaryVr);
    expect(resolveAvailableModelUrl(primaryMc, "/models/Etoile5_Cutepose.glb", available)).toBe(
      "/models/Etoile5_Cutepose.glb",
    );
    expect(resolveAvailableModelUrl(primaryAcnh, undefined, available)).toBeNull();
  });
});

describe("Gaming Corner interactive components", () => {
  it("renders banner, missing-glb placeholder showcase with chips, Switch connect copy, handles, and archive", async () => {
    initUiStore();
    setLocale("fr");
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(globalThis.navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });

    const pendingAcnhPath = "/virtual/pending-acnh-asset";
    render(
      <>
        <GamingBanner initialLocale="fr" />
        <Hub3DShowcase
          initialLocale="fr"
          defaultModelId="etoile5-cutepose"
          modelUrl={null}
          expectedModelPath={pendingAcnhPath}
          placeholderNote={{ fr: "Modèle ACNH en attente", en: "ACNH model pending" }}
          frameloop="demand"
          showSceneControls={true}
          windowTitle={{ fr: "Animal Crossing: New Horizons 3D", en: "Animal Crossing: New Horizons 3D" }}
          windowSubtitle={{ fr: "Habitant 3D", en: "3D Villager" }}
          chips={[
            {
              id: "dream",
              iconName: "bedtime",
              copyValue: "DA-4321-8765-2109",
              label: { fr: "Code Onirique : DA-4321-8765-2109", en: "Dream Address: DA-4321-8765-2109" },
            },
          ]}
        />
        <NintendoSwitchConnectCard data={SAMPLE_NINTENDO} initialLocale="fr" />
        <GamingHandlesCard profiles={SAMPLE_PROFILES} playstyleTags={SAMPLE_TAGS} initialLocale="fr" />
        <ArcadeStreamArchiveCard games={SAMPLE_GAMES} initialLocale="fr" />
        <SnackbarHost initialLocale="fr" />
      </>,
    );

    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("ÉTOILE'S ARCADE & GAMING CORNER");
    expect(screen.getByText("Modèle ACNH en attente").textContent).toBe("Modèle ACNH en attente");
    expect(screen.getByText(pendingAcnhPath).textContent).toBe(pendingAcnhPath);
    expect(screen.getByText("gaming_profiles.dat").textContent).toBe("gaming_profiles.dat");
    expect(screen.getByText("arcade_archive.txt").textContent).toBe("arcade_archive.txt");
    expect(screen.getByText("Explorations cosy").textContent).toBe("Explorations cosy");

    fireEvent.click(screen.getByRole("button", { name: "Copier le Code Ami Nintendo Switch" }));
    await waitFor(() => {
      expect(writeText).toHaveBeenCalledWith("SW-1234-5678-9012");
      expect(screen.getByText("Code Ami Switch copié (SW-1234-5678-9012)").textContent).toContain(
        "SW-1234-5678-9012",
      );
    });

    fireEvent.click(screen.getByRole("button", { name: "Copier le pseudo VRChat (porkyoot)" }));
    await waitFor(() => {
      expect(writeText).toHaveBeenCalledWith("porkyoot");
      expect(screen.getByText("Pseudo copié : VRChat (porkyoot)").textContent).toContain("porkyoot");
    });
  });
});
