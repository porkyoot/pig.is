import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import * as THREE from "three";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { SnackbarHost } from "../src/components/molecules/SnackbarHost";
import { CharacterRefSheet } from "../src/components/organisms/CharacterRefSheet";
import { getModelPreset } from "../src/config/models";
import {
  getExportAccessories,
  getExportConstellations,
  getExportKeyExpressions,
  getExportMarkings,
} from "../src/config/refExportCatalog";
import { EXPRESSION_SHEET_ITEMS, MARKINGS_AND_ACCESSORIES } from "../src/config/refExpressionsCatalog";
import {
  ANATOMY_ANNOTATIONS,
  buildRefsheetDownloadPath,
  FANART_GUIDELINES,
  OFFICIAL_PALETTE,
  REF_BANNER_COPY,
  REF_CREDITS,
  TURNAROUND_POSES,
} from "../src/config/refSheetCatalog";
import { computeFittedCamera, measureModelWithPedestal } from "../src/runtime/threeCameraFit";
import { initUiStore, setLocale } from "../src/stores/uiStore";
import { NEON_STAR_PEDESTAL_PALETTE } from "../src/tokens/neonPedestalPalette";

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
    if (typeof base.setFormValue !== "function") {
      Object.defineProperty(base, "setFormValue", {
        value: () => undefined,
        configurable: true,
      });
    }
    if (typeof base.setValidity !== "function") {
      Object.defineProperty(base, "setValidity", {
        value: () => undefined,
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

describe("Official Reference Sheet catalog & T-Pose 3D config", () => {
  it("defines 4 turnaround poses, 7 anatomy annotations, 7 official HEX colors, 7 markings, and 12 expressions", () => {
    expect(TURNAROUND_POSES).toHaveLength(4);
    expect(TURNAROUND_POSES[3]?.id).toBe("gargoyle");
    expect(TURNAROUND_POSES[3]?.label.en).toBe("Gargoyle");
    expect(ANATOMY_ANNOTATIONS).toHaveLength(7);
    expect(OFFICIAL_PALETTE.map((entry) => entry.hex)).toEqual([
      "#F49EC5",
      "#C64976",
      "#58D5E8",
      "#267FD4",
      "#75C960",
      "#FFC438",
      "#A8F4FF",
    ]);
    expect(MARKINGS_AND_ACCESSORIES).toHaveLength(11);
    expect(MARKINGS_AND_ACCESSORIES.filter((m) => m.category === "constellation")).toHaveLength(6);
    expect(EXPRESSION_SHEET_ITEMS).toHaveLength(12);
    expect(EXPRESSION_SHEET_ITEMS[11]?.id).toBe("dizzy");
    expect(getExportConstellations()).toHaveLength(6);
    expect(getExportMarkings()).toHaveLength(3);
    expect(getExportAccessories()).toHaveLength(2);
    expect(getExportKeyExpressions().map((e) => e.id)).toEqual([
      "smirk",
      "happy",
      "starry-eyed",
      "excited",
      "nerd-derp",
      "booped",
      "grumpy",
      "blushing",
      "dizzy",
    ]);
    expect(FANART_GUIDELINES).toHaveLength(3);
    expect(REF_CREDITS.baseAvatarName).toBe("AmaamaDaifukuDragons v1.0.3");
    expect(REF_BANNER_COPY.title).toBe("ÉTOILE · OFFICIAL REFERENCE SHEET");

    const tpose = getModelPreset("etoile5-tpose");
    expect(tpose.assetPath).toBe("/models/Etoile5_TPose.glb");
    expect(NEON_STAR_PEDESTAL_PALETTE.cyanHex).toBe("#74F2FF");
    expect(NEON_STAR_PEDESTAL_PALETTE.pinkHex).toBe("#FF7CD0");

    // Verify dynamic bounding-box camera fit & center of orbit
    const emptyGroup = new THREE.Group();
    const emptyBounds = measureModelWithPedestal(emptyGroup, 0.56);
    expect(emptyBounds.center.y).toBeGreaterThan(0);

    const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.9, 0.6));
    mesh.position.set(0, 0.45, 0);
    const bounds = measureModelWithPedestal(mesh, 0.56);
    const fittedNarrow = computeFittedCamera(bounds, 0.8, 34, { x: 0, y: 0.3, z: 1 });
    const fittedWide = computeFittedCamera(bounds, 1.8, 34, { x: 0, y: 0.3, z: 1 });
    expect(fittedNarrow.target).toEqual(bounds.center);
    expect(fittedNarrow.position.z).toBeGreaterThan(fittedWide.position.z);
    expect(fittedNarrow.minDistance).toBeLessThan(fittedNarrow.maxDistance);
  });
});

describe("CharacterRefSheet interactive behavior", () => {
  it("renders banner, turnaround annotations, copies official HEX with toast, and opens expression modal", async () => {
    initUiStore();
    setLocale("fr");
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(globalThis.navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });

    render(
      <>
        <CharacterRefSheet initialLocale="fr" />
        <SnackbarHost initialLocale="fr" />
      </>,
    );

    expect(screen.getByRole("heading", { level: 1, name: REF_BANNER_COPY.title })).toBeTruthy();
    const pngLink = screen.getByRole("link", {
      name: "Télécharger la Ref Sheet artiste en PNG 4K (16:9)",
    });
    const pdfLink = screen.getByRole("link", {
      name: "Télécharger la Ref Sheet artiste en PDF vectoriel (16:9)",
    });
    expect(pngLink.getAttribute("href")).toBe(buildRefsheetDownloadPath("fr", "png"));
    expect(pdfLink.getAttribute("href")).toBe(buildRefsheetDownloadPath("fr", "pdf"));
    fireEvent.click(pngLink);
    expect(screen.getByText(/Téléchargement de la Ref Sheet lancé/)).toBeTruthy();
    expect(screen.getByText(/ref_turnaround\.map/)).toBeTruthy();
    expect(screen.getByText(/color_palette\.gpl/)).toBeTruthy();
    expect(screen.getByText(/expressions\.dat/)).toBeTruthy();
    expect(screen.getByText(/AmaamaDaifukuDragons v1\.0\.3/)).toBeTruthy();
    const avatarCreditImg = screen.getByRole("img", {
      name: /Rendu principal de l'avatar 3D Étoile basé sur AmaamaDaifukuDragons/i,
    });
    expect(avatarCreditImg.getAttribute("src")).toBe("/images/etoile/portrait-cutepose.png");
    expect(avatarCreditImg.getAttribute("loading")).toBe("lazy");
    expect(avatarCreditImg.getAttribute("width")).toBe("96");
    expect(avatarCreditImg.getAttribute("height")).toBe("96");

    // Toggle anatomical annotation pin (element-colored)
    fireEvent.click(screen.getByRole("button", { name: "4. Étoile ventrale lumineuse" }));
    expect(screen.getByText(/Grande étoile lumineuse cyan/)).toBeTruthy();

    // Clicking a pin not visible on Front switches to Side pose automatically
    fireEvent.click(screen.getByRole("button", { name: /Queue de dragon, ruban & grelot/i }));
    expect(screen.getByRole("img", { name: "Profil / Side" })).toBeTruthy();

    // Copy HEX directly from star button (no duplicate copy-badge chips) and verify toast feedback
    expect(screen.queryByRole("button", { name: "#F49EC5 — Corps" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Copier Corps (#F49EC5)" }));
    await waitFor(() => {
      expect(writeText).toHaveBeenCalledWith("#F49EC5");
      expect(screen.getByText(/Couleur copiée : Corps \(#F49EC5\)/)).toBeTruthy();
    });

    // Open expression modal and navigate
    fireEvent.click(screen.getByRole("button", { name: /Agrandir l'expression: Smirk/i }));
    expect(screen.getByText("2 / 12")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Suivante" }));
    expect(screen.getByText("3 / 12")).toBeTruthy();
  });
});
