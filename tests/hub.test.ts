import { describe, expect, test, vi } from "vitest";
import { formatParisTime, pickRandomIndex } from "../src/domain/hub";
import { getHubCopy } from "../src/i18n/hubCopy";
import { copyTextToClipboard } from "../src/runtime/browserShell";

describe("hub pure domain and clipboard shell", () => {
  test("formats local Paris time as 24-hour HH:MM:SS across locales", () => {
    const sample = new Date("2026-12-22T18:15:30Z");
    expect(formatParisTime(sample, "Europe/Paris", "fr")).toBe("19:15:30");
    expect(formatParisTime(sample, "Europe/Paris", "en")).toBe("19:15:30");
  });

  test("picks a distinct uniform index and handles degenerate or non-finite inputs", () => {
    expect(pickRandomIndex(0, 0, 0.5)).toBe(0);
    expect(pickRandomIndex(1, 0, 0.5)).toBe(0);
    expect(pickRandomIndex(7, 0, 0)).toBe(1);
    expect(pickRandomIndex(7, 2, 0.99)).toBe(6);
    expect(pickRandomIndex(5, 1, Number.NaN)).toBe(0);
    expect(pickRandomIndex(5, -1, 0.5)).toBe(2);
  });

  test("copies text via navigator.clipboard and returns false on rejection", async () => {
    const writeText = vi.fn().mockResolvedValueOnce(undefined).mockRejectedValueOnce(new Error("denied"));
    Object.defineProperty(globalThis.navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });

    expect(await copyTextToClipboard("https://pig.is")).toBe(true);
    expect(writeText).toHaveBeenCalledWith("https://pig.is");
    expect(await copyTextToClipboard("https://pig.is")).toBe(false);
  });

  test("resolves bilingual hub copy without hardcoded English leaks", () => {
    expect(getHubCopy("fr").vibeCozy).toBe("Cosy");
    expect(getHubCopy("en").vibeCozy).toBe("Cozy");
    expect(getHubCopy("fr").copiedSuffix).toBe("copié !");
    expect(getHubCopy("en").copiedSuffix).toBe("copied!");
  });
});
