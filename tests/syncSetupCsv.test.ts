import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { describe, expect, test } from "vitest";
import {
  buildGearCatalog,
  detectColorCategory,
  detectFunctionalCategory,
  parseCsvRows,
  splitFeaturesList,
  syncSetupCsv,
} from "../scripts/sync-setup-csv.mjs";

describe("sync-setup-csv script helpers", () => {
  test("parses quoted CSV rows and categorizes colors, functions, and features accurately", () => {
    const sampleCsv = [
      "product_name,brand,main_features,product_url,image_url",
      '"Zen 65 Quick-Release Mechanical Keyboard (Ultra Pink Gold)",WOBKEY,"65% CNC case; tri-mode 2.4GHz",https://www.wobkey.com/zen65,https://cdn.example/zen',
      '"MX Master 4 Wireless Mouse (Pale Grey)",Logitech,"Ergonomic mouse; MagSpeed wheel",https://www.amazon.fr/dp/B0FHHV6CQK,https://cdn.example/mx4',
      '"OMEN 17-ck2000nf Gaming Laptop (Black, Upgraded 2TB)",HP,"QHD 240Hz; RTX 4090",https://example.com/omen,https://cdn.example/omen',
      '"AmpliGame SC3 Gaming Audio Mixer (White)",FIFINE,"XLR 48V; 4 faders",https://www.amazon.fr/dp/B0D1TQ998P,https://cdn.example/sc3',
    ].join("\n");

    const rows = parseCsvRows(sampleCsv);
    expect(rows).toHaveLength(4);
    expect(detectColorCategory(rows[0]?.product_name ?? "")).toBe("pink-gold");
    expect(detectColorCategory(rows[1]?.product_name ?? "")).toBe("grey");
    expect(detectColorCategory(rows[2]?.product_name ?? "")).toBe("black");
    expect(detectColorCategory(rows[3]?.product_name ?? "")).toBe("white");
    expect(detectColorCategory("Custom Neon Sign (Warm Amber)")).toBe("pink-gold");
    expect(detectColorCategory("Cassandra Desk (White & Oak)")).toBe("white");

    expect(detectFunctionalCategory(rows[0]?.product_name ?? "")).toBe("input-deco");
    expect(detectFunctionalCategory(rows[2]?.product_name ?? "")).toBe("compute-display");
    expect(detectFunctionalCategory(rows[3]?.product_name ?? "")).toBe("audio-stream");
    expect(splitFeaturesList("65% CNC case; tri-mode 2.4GHz; ")).toEqual(["65% CNC case", "tri-mode 2.4GHz"]);
  });

  test("preserves manually tuned hotspot coordinates across re-syncs and writes local image paths", async () => {
    const tmpDir = await mkdtemp(path.join(os.tmpdir(), "pig-sync-setup-"));
    try {
      const outputPath = path.join(tmpDir, "gear.json");
      const existing = [{ id: "wobkey-zen-65", hotspot: { x: 52.5, y: 60.2 } }];
      await writeFile(outputPath, JSON.stringify(existing), "utf8");

      const catalog = await syncSetupCsv({
        inputPath: path.resolve(".agents/refs/setup/setup.csv"),
        outputPath,
        downloadImages: false,
      });

      expect(catalog).toHaveLength(19);
      const written = JSON.parse(await readFile(outputPath, "utf8")) as Array<{
        id: string;
        localImage: string;
        hotspot: { x: number; y: number };
      }>;
      expect(written).toHaveLength(19);
      const keyboard = written.find((item) => item.id === "wobkey-zen-65");
      expect(keyboard?.hotspot).toEqual({ x: 52.5, y: 60.2 });
      for (const item of written) {
        expect(item.localImage.startsWith("/images/setup/items/")).toBe(true);
        expect(item.localImage.startsWith("http")).toBe(false);
      }

      const downloadedCatalog = buildGearCatalog(
        [
          {
            product_name: "Unknown Gadget (White)",
            brand: "DIY",
            main_features: "A; B",
            product_url: "https://pig.is",
          },
        ],
        [],
        true,
      );
      expect(downloadedCatalog[0]?.localImage.startsWith("/setup/gear/unknown-gadget-white")).toBe(true);
    } finally {
      await rm(tmpDir, { recursive: true, force: true });
    }
  });
});
