import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { NightSky } from "../src/components/organisms/NightSky";
import { NightSkyControls } from "../src/components/organisms/NightSkyControls";
import { NightSkyShowcase } from "../src/components/organisms/NightSkyShowcase";
import { DEFAULT_NIGHT_SKY_FEATURES } from "../src/domain/nightSky";
import { resetNightSkyChannel } from "../src/runtime/nightSkyChannel";

afterEach(() => {
  cleanup();
  resetNightSkyChannel();
});

describe("NightSky component hierarchy, SSR purity, and interactive controls", () => {
  it("renders SSR-safe NightSky with zero-FOUC mode attributes and accessible decorative layers", () => {
    const nightHtml = renderToStaticMarkup(
      <NightSky mode="night">
        <h1>Hero</h1>
      </NightSky>,
    );
    expect(nightHtml).toContain('data-sky-mode="night"');
    expect(nightHtml).toContain('aria-hidden="true"');
    expect(nightHtml).toContain('data-viewbox="0 0 1000 562"');
    expect(nightHtml).toContain("Hero");

    const morningHtml = renderToStaticMarkup(<NightSky mode="morning" />);
    expect(morningHtml).toContain('data-sky-mode="morning"');
  });

  it("toggles constellations visibility and twinkle cleanly without remounting canvases", () => {
    const { container, rerender } = render(
      <NightSky mode="night" features={{ constellations: true, twinkle: true }} />,
    );
    const canvasesBefore = Array.from(container.querySelectorAll("canvas"));
    expect(canvasesBefore).toHaveLength(3);
    const constellationsCanvas = container.querySelector('[data-constellations-layer="true"]');
    expect(constellationsCanvas?.getAttribute("data-visible")).toBe("true");
    expect(constellationsCanvas?.getAttribute("data-twinkle")).toBe("true");

    rerender(<NightSky mode="morning" features={{ constellations: false, twinkle: false }} />);
    const canvasesAfter = Array.from(container.querySelectorAll("canvas"));
    expect(canvasesAfter[0]).toBe(canvasesBefore[0]);
    expect(canvasesAfter[1]).toBe(canvasesBefore[1]);
    expect(canvasesAfter[2]).toBe(canvasesBefore[2]);
    expect(constellationsCanvas?.getAttribute("data-visible")).toBe("false");
    expect(constellationsCanvas?.getAttribute("data-twinkle")).toBe("false");
  });

  it("drives mode switching, progress override slider, collapse toggle, and feature checkboxes", () => {
    const onModeChange = vi.fn();
    const onProgressOverrideChange = vi.fn();
    const onFeatureToggle = vi.fn();

    render(
      <NightSkyControls
        locale="en"
        mode="night"
        morningProgressOverride={0.4}
        features={DEFAULT_NIGHT_SKY_FEATURES}
        onModeChange={onModeChange}
        onProgressOverrideChange={onProgressOverrideChange}
        onFeatureToggle={onFeatureToggle}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Morning" }));
    expect(onProgressOverrideChange).toHaveBeenCalledWith(undefined);
    expect(onModeChange).toHaveBeenCalledWith("morning");

    const slider = screen.getByRole("slider", { name: "Morning progress" });
    fireEvent.change(slider, { target: { value: "75" } });
    expect(onProgressOverrideChange).toHaveBeenCalledWith(0.75);

    fireEvent.click(screen.getByRole("button", { name: "Auto" }));
    expect(onProgressOverrideChange).toHaveBeenCalledWith(undefined);

    const auroraCheckbox = screen.getByRole("checkbox", { name: "Aurora" });
    fireEvent.click(auroraCheckbox);
    expect(onFeatureToggle).toHaveBeenCalledWith("aurora", false);

    const collapseButton = screen.getByRole("button", { name: "Hide controls" });
    fireEvent.click(collapseButton);
    expect(screen.queryByRole("slider")).toBeNull();
    expect(screen.getByRole("button", { name: "Show controls" })).toBeTruthy();
  });

  it("synchronizes NightSkyShowcase controls with the live NightSky backdrop", () => {
    const { container } = render(<NightSkyShowcase initialLocale="fr" initialMode="night" />);

    expect(screen.getByRole("heading", { level: 1, name: "Ciel Céleste Animé" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Matin" }));
    expect(container.querySelector('[data-sky-mode="morning"]')).not.toBeNull();

    const constellationsCheckbox = screen.getByRole("checkbox", { name: "Tracé astral" });
    fireEvent.click(constellationsCheckbox);
    expect(container.querySelector('[data-constellations-layer="true"]')?.getAttribute("data-visible")).toBe(
      "false",
    );
  });
});
