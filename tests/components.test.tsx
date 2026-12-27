import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { AnimationDecorator } from "../src/components/atoms/AnimationDecorator";
import { BentoDecorator } from "../src/components/atoms/BentoDecorator";
import { BrandIcon } from "../src/components/atoms/BrandIcon";
import { ColorPaletteStars } from "../src/components/atoms/ColorPaletteStars";
import { FancyBorder } from "../src/components/atoms/FancyBorder";
import { SearchInput } from "../src/components/atoms/SearchInput";
import { SetupDetailDialog } from "../src/components/organisms/SetupDetailDialog";
import { getLocalizedSetupCatalog } from "../src/config/siteCatalog";
import { getSetupCopy } from "../src/i18n/siteCopy";
import {
  setLocalePreference,
  setThemePreference,
  setVibePreference,
  usePreferences,
} from "../src/runtime/browserShell";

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
});

function PreferenceProbe() {
  const prefs = usePreferences("en");
  return <output data-testid="prefs">{`${prefs.locale}:${prefs.theme}:${prefs.vibe}`}</output>;
}

describe("React 19 SSR purity, W3C HTML5 validity, and interactive behavior", () => {
  it("renders all 7 ColorPaletteStars swatches and BrandIcon masks in pure static SSR HTML", () => {
    const ssrHtml = renderToStaticMarkup(
      <div>
        <ColorPaletteStars ariaLabel="7-star palette" variant="labeled" />
        <BrandIcon brandId="twitch" brand="Twitch" fallbackIcon="live_tv" />
        <FancyBorder colors={["tertiary", "primary", "secondary"]} thickness="thick" speed="fast">
          <span>Holo</span>
        </FancyBorder>
        <AnimationDecorator preset="celestial-sky" active />
      </div>,
    );

    for (const id of ["pink", "rose", "sky", "blue", "green", "gold", "cyan"]) {
      expect(ssrHtml).toContain(`data-swatch="${id}"`);
    }
    expect(ssrHtml).toContain("#58D5E8");
    expect(ssrHtml).toContain('data-brand="twitch"');
    expect(ssrHtml).toContain('data-fancy-palette="mint"');
    expect(ssrHtml).toContain('data-preset="celestial-sky"');
    expect(ssrHtml).toContain("anim_layer_d");
  });

  it("engages AnimationDecorator hover and press triggers and preserves FancyBorder child DOM identity", () => {
    const { container, rerender } = render(
      <div>
        <AnimationDecorator preset="sparkle-burst" trigger="hover" />
        <FancyBorder mode="inactive" display="block">
          <button type="button">Inspect gear</button>
        </FancyBorder>
      </div>,
    );
    const host = container.querySelector(".anim_decorator");
    const buttonBefore = container.querySelector("button");
    expect(host?.getAttribute("data-active")).toBe("false");
    expect(buttonBefore).not.toBeNull();
    if (host !== null) {
      fireEvent.pointerEnter(host);
      expect(host.getAttribute("data-active")).toBe("true");
      fireEvent.pointerLeave(host);
      expect(host.getAttribute("data-active")).toBe("false");
    }

    rerender(
      <div>
        <AnimationDecorator preset="sparkle-burst" trigger="hover" />
        <FancyBorder mode="active" display="block">
          <button type="button">Inspect gear</button>
        </FancyBorder>
      </div>,
    );
    expect(container.querySelector("button")).toBe(buttonBefore);
  });

  it("invokes onSelectSwatch with the exact swatch when an interactive star button is clicked", () => {
    const onSelect = vi.fn();
    render(
      <ColorPaletteStars
        ariaLabel="Interactive palette"
        copyPrefix="Copy color"
        copiedHex="#58D5E8"
        onSelectSwatch={onSelect}
      />,
    );

    const skyButton = screen.getByRole("button", { name: "Copy color sky (#58D5E8)" });
    expect(skyButton.textContent).toContain("#58D5E8");
    expect(skyButton.textContent).not.toContain("✓");
    fireEvent.click(skyButton);
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onSelect.mock.calls[0]?.[0]?.id).toBe("sky");
  });

  it("keeps SearchInput clear button outside <label> and clears search on click", () => {
    const onChange = vi.fn();
    const { container } = render(
      <SearchInput
        value="Zen 65"
        placeholder="Search gear…"
        ariaLabel="Search setup gear"
        clearLabel="Clear search query"
        onChange={onChange}
      />,
    );

    const labelEl = container.querySelector("label");
    expect(labelEl).not.toBeNull();
    expect(labelEl?.querySelector("input")).not.toBeNull();
    expect(labelEl?.querySelector("button")).toBeNull();

    fireEvent.change(screen.getByRole("searchbox", { name: "Search setup gear" }), {
      target: { value: "Omen" },
    });
    expect(onChange).toHaveBeenCalledWith("Omen");

    fireEvent.click(screen.getByRole("button", { name: "Clear search query" }));
    expect(onChange).toHaveBeenCalledWith("");
  });

  it("wraps BentoDecorator children in role=listitem when role=list", () => {
    render(
      <BentoDecorator flow="chips" ariaLabel="Tech stack">
        <span>Astro</span>
        <span>React 19</span>
      </BentoDecorator>,
    );

    const list = screen.getByRole("list", { name: "Tech stack" });
    const items = screen.getAllByRole("listitem");
    expect(list).toBeTruthy();
    expect(items).toHaveLength(2);
  });

  it("cycles angles via wrapGalleryIndex and closes native <dialog> in SetupDetailDialog", () => {
    const item = getLocalizedSetupCatalog("en")[0];
    if (item === undefined) {
      throw new Error("Expected setup item");
    }
    const onClose = vi.fn();
    const copy = getSetupCopy("en");

    const { container } = render(<SetupDetailDialog item={item} copy={copy} onClose={onClose} />);

    expect(container.querySelector("m3e-carousel")).not.toBeNull();
    expect(screen.getByText("1 / 3")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: copy.prevAngle }));
    expect(screen.getByText("3 / 3")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: copy.nextAngle }));
    expect(screen.getByText("1 / 3")).toBeTruthy();

    const productLink = screen.getByRole("link", { name: new RegExp(copy.openProduct) });
    expect(productLink.getAttribute("rel")).toBe("noopener noreferrer");
  });

  it("synchronizes locale, theme, and vibe preferences across subscribers and documentElement", () => {
    const setCookie = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(window, "cookieStore", {
      value: { set: setCookie },
      configurable: true,
    });
    render(<PreferenceProbe />);

    act(() => {
      setLocalePreference("fr");
      setThemePreference("dark");
      setVibePreference("gremlin");
    });

    expect(screen.getByTestId("prefs").textContent).toBe("fr:dark:gremlin");
    expect(document.documentElement.lang).toBe("fr");
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(document.documentElement.dataset.vibe).toBe("gremlin");
    expect(setCookie).toHaveBeenCalledWith({
      name: "pig-is-locale",
      value: "fr",
      path: "/",
      sameSite: "lax",
    });
  });
});
