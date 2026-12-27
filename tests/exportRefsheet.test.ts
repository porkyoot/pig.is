import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { describe, expect, test } from "vitest";
import {
  buildExportFileName,
  EXPECTED_PNG_HEIGHT,
  EXPECTED_PNG_WIDTH,
  exportRefSheets,
  parsePngDimensions,
  resolveMimeType,
  resolveSafeDistPath,
  startStaticDistServer,
  VIEWPORT_HEIGHT,
  VIEWPORT_WIDTH,
  validateExportMetrics,
  validatePdfBuffer,
} from "../scripts/export-refsheet.mjs";

function buildFakePngHeader(width: number, height: number): Buffer {
  const buf = Buffer.alloc(32);
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]).copy(buf, 0);
  buf.writeUInt32BE(13, 8);
  buf.write("IHDR", 12, "ascii");
  buf.writeUInt32BE(width, 16);
  buf.writeUInt32BE(height, 20);
  return buf;
}

function buildFakePdfBuffer(): Buffer {
  return Buffer.from("%PDF-1.7\n1 0 obj\n<< /Type /Catalog >>\nendobj\n%%EOF\n", "ascii");
}

function extPath(stem: string, ext: string): string {
  return [stem, ext].join(".");
}

describe("export-refsheet build pipeline helpers", () => {
  test("resolves MIME types, guards dist paths against traversal, and validates PNG/PDF buffers", () => {
    expect(resolveMimeType("/dist/index.html")).toBe("text/html; charset=utf-8");
    expect(resolveMimeType("/dist/app.CSS")).toBe("text/css; charset=utf-8");
    expect(resolveMimeType(extPath("/dist/font", "woff2"))).toBe("font/woff2");
    expect(resolveMimeType("/dist/unknown.bin")).toBe("application/octet-stream");

    const root = "/tmp/fake-dist";
    expect(resolveSafeDistPath(root, "/ref/sheet-export/fr/")).toBe(
      "/tmp/fake-dist/ref/sheet-export/fr/index.html",
    );
    const wingAsset = extPath("/images/wing", "png");
    expect(resolveSafeDistPath(root, `${wingAsset}?v=1`)).toBe(`${root}${wingAsset}`);
    expect(resolveSafeDistPath(root, "/../../etc/passwd")).toBeNull();

    const validPng = buildFakePngHeader(EXPECTED_PNG_WIDTH, EXPECTED_PNG_HEIGHT);
    expect(parsePngDimensions(validPng)).toEqual({
      width: EXPECTED_PNG_WIDTH,
      height: EXPECTED_PNG_HEIGHT,
    });
    expect(() => parsePngDimensions(Buffer.from("short"))).toThrow(/shorter than 24-byte/);
    expect(() => parsePngDimensions(Buffer.alloc(28))).toThrow(/PNG magic signature/);

    expect(() => validatePdfBuffer(buildFakePdfBuffer())).not.toThrow();
    expect(() => validatePdfBuffer(Buffer.from("tiny"))).toThrow(/empty or truncated/);
    expect(() => validatePdfBuffer(Buffer.from("NOTPDF-123456789012345678901234567890"))).toThrow(
      /expected %PDF- header/,
    );

    expect(() =>
      validateExportMetrics("fr", {
        scrollWidth: VIEWPORT_WIDTH,
        scrollHeight: VIEWPORT_HEIGHT,
        brokenImages: [],
        swatchCount: 7,
        expressionCount: 6,
      }),
    ).not.toThrow();
    expect(() =>
      validateExportMetrics("fr", {
        scrollWidth: 1960,
        scrollHeight: VIEWPORT_HEIGHT,
        brokenImages: [],
        swatchCount: 7,
        expressionCount: 6,
      }),
    ).toThrow(/overflow/);
    expect(() =>
      validateExportMetrics("en", {
        scrollWidth: VIEWPORT_WIDTH,
        scrollHeight: VIEWPORT_HEIGHT,
        brokenImages: ["/virtual/missing-image"],
        swatchCount: 7,
        expressionCount: 6,
      }),
    ).toThrow(/Broken images/);
    expect(() =>
      validateExportMetrics("en", {
        scrollWidth: VIEWPORT_WIDTH,
        scrollHeight: VIEWPORT_HEIGHT,
        brokenImages: [],
        swatchCount: 5,
        expressionCount: 6,
      }),
    ).toThrow(/Unexpected refsheet counts/);
  });

  test("serves static dist files over ephemeral HTTP and exports localized PNG + PDF + manifest", async () => {
    const tmpDist = await mkdtemp(path.join(os.tmpdir(), "pig-refsheet-dist-"));
    try {
      for (const locale of ["fr", "en"]) {
        const routeDir = path.join(tmpDist, "ref", "sheet-export", locale);
        await mkdir(routeDir, { recursive: true });
        await writeFile(path.join(routeDir, "index.html"), `<!doctype html><html lang="${locale}"></html>`);
      }

      const srv = await startStaticDistServer(tmpDist);
      const okRes = await fetch(`${srv.origin}/ref/sheet-export/fr/`);
      expect(okRes.status).toBe(200);
      expect(await okRes.text()).toContain('lang="fr"');
      const missingRes = await fetch(`${srv.origin}/virtual-missing-route`);
      expect(missingRes.status).toBe(404);
      await srv.close();

      const visitedUrls: string[] = [];
      const stubBrowser = {
        newContext: async () => ({
          newPage: async () => ({
            goto: async (url: string) => {
              visitedUrls.push(url);
            },
            evaluate: async () => ({
              scrollWidth: VIEWPORT_WIDTH,
              scrollHeight: VIEWPORT_HEIGHT,
              brokenImages: [],
              swatchCount: 7,
              expressionCount: 6,
            }),
            screenshot: async () => buildFakePngHeader(EXPECTED_PNG_WIDTH, EXPECTED_PNG_HEIGHT),
            emulateMedia: async () => undefined,
            pdf: async () => buildFakePdfBuffer(),
            close: async () => undefined,
          }),
          close: async () => undefined,
        }),
        close: async () => undefined,
      };

      const manifest = await exportRefSheets({
        distDir: tmpDist,
        launchBrowser: async () => stubBrowser,
      });

      expect(visitedUrls).toHaveLength(2);
      expect(manifest.aspectRatio).toBe("16:9");
      expect(manifest.assets).toHaveLength(2);

      const frPngName = buildExportFileName("fr", "png");
      const enPngName = buildExportFileName("en", "png");
      const enPdfName = buildExportFileName("en", "pdf");

      const frPng = await readFile(path.join(tmpDist, "downloads", frPngName));
      expect(parsePngDimensions(frPng)).toEqual({ width: 3840, height: 2160 });

      const enPdf = await readFile(path.join(tmpDist, "downloads", enPdfName));
      expect(enPdf.subarray(0, 5).toString("ascii")).toBe("%PDF-");

      const savedManifest = JSON.parse(
        await readFile(path.join(tmpDist, "downloads", "refsheet-manifest.json"), "utf8"),
      ) as { aspectRatio: string; assets: Array<{ locale: string; png: string; pdf: string }> };
      expect(savedManifest.assets.map((a) => a.png)).toEqual([
        `/downloads/${frPngName}`,
        `/downloads/${enPngName}`,
      ]);
    } finally {
      await rm(tmpDist, { recursive: true, force: true });
    }
  });
});
