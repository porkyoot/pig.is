import { act, cleanup, render, screen } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeAll, describe, expect, test } from "vitest";
import { SetupShowcase } from "../src/components/organisms/SetupShowcase";
import { SystemEnvTerminal } from "../src/components/organisms/SystemEnvTerminal";
import { VrStoryWindow } from "../src/components/organisms/VrStoryWindow";
import {
  BILINGUAL_SETUP_CATALOG,
  getLocalizedSetupCatalog,
  SETUP_MAP_NIGHT_SRC,
} from "../src/config/siteCatalog";
import { filterSetupItems } from "../src/domain/setup";
import type { SystemEnvEntry, VrRigCard } from "../src/domain/setupVr";
import { setLocale, setTheme } from "../src/stores/uiStore";

const SAMPLE_VR: readonly VrRigCard[] = [
  {
    id: "vr-headset",
    iconName: "visibility",
    category: { fr: "Casque VR", en: "Headset" },
    title: "Bigscreen Beyond 1",
    detail: { fr: "Micro-OLED ultra-léger.", en: "Ultra-light micro-OLED." },
  },
  {
    id: "vr-tracking",
    iconName: "sensors",
    category: { fr: "Tracking", en: "Tracking" },
    title: "2× Valve Base Stations (Lighthouse) + 2× Valve Index Controllers",
    detail: { fr: "Tracking Lighthouse précis.", en: "Precision Lighthouse tracking." },
  },
  {
    id: "vr-face",
    iconName: "mood",
    category: { fr: "Face Tracking", en: "Face Tracking" },
    title: "Project Babble Mouth Tracker",
    detail: { fr: "Suivi buccal en direct.", en: "Live mouth tracking." },
  },
  {
    id: "vr-linux",
    iconName: "view_in_ar",
    category: { fr: "Environnement VR Linux", en: "Linux VR Environment" },
    title: "WayVR sous Linux",
    detail: { fr: "Overlay Wayland natif.", en: "Native Wayland overlay." },
  },
];

const SAMPLE_SYS: readonly SystemEnvEntry[] = [
  { id: "sys-os", key: "OS", value: { fr: "CachyOS (Arch Linux)", en: "CachyOS (Arch Linux)" } },
  {
    id: "sys-wm",
    key: "WM / Shell",
    value: { fr: "Custom Hyprland + Caelestia Shell", en: "Custom Hyprland + Caelestia Shell" },
  },
  {
    id: "sys-theme",
    key: "Theme",
    value: {
      fr: "Solarized Dark (unifié sur toutes les applications)",
      en: "Solarized Dark (unified across all apps)",
    },
  },
  {
    id: "sys-vr",
    key: "VR Stack",
    value: { fr: "WayVR / OpenXR / SteamVR", en: "WayVR / OpenXR / SteamVR" },
  },
  {
    id: "sys-mobile",
    key: "Mobile",
    value: { fr: "Google Pixel 10 Pro XL (GrapheneOS)", en: "Google Pixel 10 Pro XL (GrapheneOS)" },
  },
];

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
  setTheme("dark");
  setLocale("fr");
});

describe("Setup & VR Command Center components", () => {
  test("renders desk_view.exe in SSR with local Day/Night map and supports displays and white filters", () => {
    const html = renderToStaticMarkup(
      <SetupShowcase
        catalog={BILINGUAL_SETUP_CATALOG}
        locale="fr"
        defaultViewMode="map"
        windowTitle="desk_view.exe"
      />,
    );

    expect(html).toContain("hardware_specs.cfg");
    expect(html).toContain("desk_view.exe");
    expect(html).toContain(SETUP_MAP_NIGHT_SRC);
    expect(html).toContain("Tous (23)");
    expect(html).toContain("Rose &amp; Or");
    expect(html).toContain("Écrans");
    expect(html).not.toContain("Audio &amp; Workflow");
    expect(html).not.toContain("m.media-amazon.com");
    expect(html).not.toContain("aliexpress-media.com");

    const catalog = getLocalizedSetupCatalog("fr");
    const whiteItems = filterSetupItems(catalog, {
      category: "all",
      color: "white",
      query: "",
    });
    expect(whiteItems.map((item) => item.id)).toContain("logitech-mx-master-4");

    const displayItems = filterSetupItems(catalog, {
      category: "displays",
      color: "all",
      query: "",
    });
    expect(displayItems.map((item) => item.id)).toEqual([
      "samsung-4k-flat-monitor",
      "samsung-odyssey-g55t-34",
    ]);
  });

  test("renders VR Story 4 cards and Solarized Dark system_env.sh terminal with live locale switch", () => {
    const { container } = render(
      <div>
        <VrStoryWindow
          items={SAMPLE_VR}
          narrative={{ fr: "Streaming VR natif sous Linux.", en: "Native Linux VR streaming." }}
          initialLocale="fr"
        />
        <SystemEnvTerminal
          prompt="[etoile@caelestia ~]$ "
          command="systeminfo"
          entries={SAMPLE_SYS}
          initialLocale="fr"
        />
      </div>,
    );

    act(() => {
      setLocale("fr");
    });

    expect(container.querySelectorAll(".pig-setup-vrCard")).toHaveLength(4);
    expect(container.querySelectorAll(".pig-setup-specRow")).toHaveLength(5);
    expect(screen.getByRole("heading", { level: 3, name: "Bigscreen Beyond 1" }).textContent).toBe(
      "Bigscreen Beyond 1",
    );
    expect(screen.getByText("vr_story.md").textContent).toBe("vr_story.md");
    expect(screen.getByText("fastfetch.sh").textContent).toBe("fastfetch.sh");
    expect(screen.getByText("systeminfo").textContent).toBe("systeminfo");
    expect(screen.getByText("CachyOS (Arch Linux)").textContent).toBe("CachyOS (Arch Linux)");
    expect(screen.getByText("Google Pixel 10 Pro XL (GrapheneOS)").textContent).toBe(
      "Google Pixel 10 Pro XL (GrapheneOS)",
    );

    act(() => {
      setLocale("en");
    });
    expect(screen.getByText("Native Linux VR streaming.").textContent).toBe("Native Linux VR streaming.");
    expect(screen.getByText("Solarized Dark (unified across all apps)").textContent).toBe(
      "Solarized Dark (unified across all apps)",
    );
  });
});
