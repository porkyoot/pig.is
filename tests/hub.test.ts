import { describe, expect, test } from "vitest";
import { copyTextToClipboard, formatParisTime, pickRandomIndex } from "../src/domain/hub";
import { getHubCopy } from "../src/i18n/hubCopy";
import { isLibraryBrandIcon, resolveBrandIconPath } from "../src/tokens/brandIcons";

describe("hub helpers and icons", () => {
  test("formats local Paris time as 24-hour HH:MM:SS", () => {
    const sample = new Date("2026-12-22T18:15:30Z");
    expect(formatParisTime(sample, "Europe/Paris", "fr")).toBe("19:15:30");
    expect(formatParisTime(sample, "Europe/Paris", "en")).toBe("19:15:30");
  });

  test("picks a different random index when multiple topics exist", () => {
    expect(pickRandomIndex(1, 0, 0.5)).toBe(0);
    expect(pickRandomIndex(7, 0, 0)).toBe(1);
    expect(pickRandomIndex(7, 2, 0.99)).toBe(6);
  });

  test("returns false gracefully when clipboard API is unavailable", async () => {
    const result = await copyTextToClipboard("https://pig.is");
    expect(result).toBe(false);
  });

  test("exposes all social brand icons from simple-icons", () => {
    for (const id of ["twitch", "youtube", "tiktok", "discord", "telegram", "bluesky", "x", "furaffinity", "vrchat"]) {
      expect(isLibraryBrandIcon(id)).toBe(true);
      expect(resolveBrandIconPath(id)?.length).toBeGreaterThan(10);
    }
  });

  test("resolves bilingual hub copy consistently", () => {
    expect(getHubCopy("fr").statusOffline).toBe("Repos");
    expect(getHubCopy("en").statusOffline).toBe("Resting");
    expect(getHubCopy("fr").copiedSuffix).toBe("copié !");
    expect(getHubCopy("en").copiedSuffix).toBe("copied!");
  });
});
