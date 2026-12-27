import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { SnackbarHost } from "../src/components/molecules/SnackbarHost";
import { SnoutButton } from "../src/components/molecules/SnoutButton";
import { SiteFooter } from "../src/components/organisms/SiteFooter";
import {
  appendBoopParticleBurst,
  BOOP_PARTICLE_MAX_ACTIVE,
  type BoopParticle,
  getBoopMilestoneMessage,
  getPowerOfTwoExponent,
} from "../src/domain/boopMilestones";
import { $locale, setLocale } from "../src/stores/uiStore";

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

describe("Boop milestones, anti-spam particle pool, and SiteFooter badge deduplication", () => {
  it("resolves dedicated FR/EN notable boop messages and power-of-two fallbacks", () => {
    expect(getBoopMilestoneMessage(42, "fr")).toBe(
      "42 boops — La grande réponse à la vie, l'univers et le reste !",
    );
    expect(getBoopMilestoneMessage(42, "en")).toBe(
      "42 boops — The Answer to Life, the Universe, and Everything!",
    );
    expect(getBoopMilestoneMessage(67, "fr")).toBe("67 boops — Bah sûr, 67 !");
    expect(getBoopMilestoneMessage(67, "en")).toBe("67 boops — Well sure, 67!");
    expect(getBoopMilestoneMessage(69, "fr")).toBe("69 boops — Haha funny.");
    expect(getBoopMilestoneMessage(69, "en")).toBe("69 boops — Haha funny (nice).");
    expect(getBoopMilestoneMessage(1729, "fr")).toBe(
      "1729 boops — Le taxi number de Hardy-Ramanujan (1³ + 12³ = 9³ + 10³) !",
    );
    expect(getBoopMilestoneMessage(1729, "en")).toBe(
      "1729 boops — Hardy-Ramanujan's taxicab number (1³ + 12³ = 9³ + 10³)!",
    );
    expect(getBoopMilestoneMessage(100, "en")).toContain("100 boops");
    expect(getBoopMilestoneMessage(314, "fr")).toContain("π");
    expect(getBoopMilestoneMessage(404, "en")).toContain("Snoot Not Found");
    expect(getBoopMilestoneMessage(1337, "en")).toContain("1337");

    expect(getPowerOfTwoExponent(0)).toBeNull();
    expect(getPowerOfTwoExponent(1)).toBeNull();
    expect(getPowerOfTwoExponent(2)).toBe(1);
    expect(getPowerOfTwoExponent(64)).toBe(6);
    expect(getPowerOfTwoExponent(1024)).toBe(10);
    expect(getPowerOfTwoExponent(3)).toBeNull();
    expect(getBoopMilestoneMessage(2, "fr")).toContain("2^1 boops !");
    expect(getBoopMilestoneMessage(16, "en")).toContain("2^4 boops!");
    expect(getBoopMilestoneMessage(3, "fr")).toBeNull();
  });

  it("caps active particles at BOOP_PARTICLE_MAX_ACTIVE under rapid bursts", () => {
    let active: readonly BoopParticle[] = [];
    let nextId = 1;
    for (let click = 1; click <= 25; click += 1) {
      const result = appendBoopParticleBurst({ active, nextId, seed: click });
      active = result.particles;
      nextId = result.nextId;
      expect(active.length).toBeLessThanOrEqual(BOOP_PARTICLE_MAX_ACTIVE);
    }
    expect(active).toHaveLength(BOOP_PARTICLE_MAX_ACTIVE);
  });

  it("renders dark snout nostrils, emits milestone snackbars, and respects reduced motion", () => {
    setLocale("fr");
    const matchMediaMock = vi.fn().mockReturnValue({ matches: false });
    Object.defineProperty(window, "matchMedia", { value: matchMediaMock, configurable: true });

    const { container } = render(
      <>
        <SnoutButton boopAriaLabel="Booper la truffe" boopLabel="boops" ctaLabel="BOOP !" />
        <SnackbarHost initialLocale="fr" />
      </>,
    );

    expect(container.querySelectorAll(".pig-snout-nostril")).toHaveLength(2);
    const btn = screen.getByRole("button", { name: "Booper la truffe" });
    fireEvent.click(btn);
    expect(container.querySelectorAll(".pig-snout-particle").length).toBeGreaterThan(0);
    expect(container.querySelectorAll(".pig-snout-particle").length).toBeLessThanOrEqual(
      BOOP_PARTICLE_MAX_ACTIVE,
    );

    fireEvent.click(btn);
    expect(screen.getByText(/2 boops — 2\^1 boops !/)).toBeTruthy();

    act(() => {
      $locale.set("en");
    });
    fireEvent.click(btn);
    fireEvent.click(btn);
    expect(screen.getByText(/4 boops — 2\^2 boops!/)).toBeTruthy();
    expect(container.querySelectorAll(".pig-snackbar")).toHaveLength(1);
  });

  it("disables particle emission when prefers-reduced-motion is active", () => {
    setLocale("fr");
    const reducedMock = vi.fn().mockReturnValue({ matches: true });
    Object.defineProperty(window, "matchMedia", { value: reducedMock, configurable: true });

    const { container } = render(<SnoutButton boopAriaLabel="Booper la truffe" boopLabel="boops" />);
    fireEvent.click(screen.getByRole("button", { name: "Booper la truffe" }));
    expect(container.querySelectorAll(".pig-snout-particle")).toHaveLength(0);
  });

  it("renders SiteFooter without duplicate pig.is text while keeping the accessible 88x31 badge", () => {
    setLocale("fr");
    const { container } = render(<SiteFooter initialLocale="fr" />);

    expect(screen.queryByRole("link", { name: "pig.is" })).toBeNull();
    expect(screen.getByText("@porkyoot")).toBeTruthy();
    expect(screen.getByText("© 2026")).toBeTruthy();
    const badgeButton = screen.getByRole("button", {
      name: "Copier le code HTML du badge 88x31 pig.is",
    });
    expect(badgeButton).toBeTruthy();
    expect(container.querySelector('img[src="/badge-88x31.svg"]')).not.toBeNull();
  });
});
