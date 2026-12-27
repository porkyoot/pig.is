import { spawn } from "node:child_process";
import { access, mkdir, readFile, stat, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright";

export const VIEWPORT_WIDTH = 1920;
export const VIEWPORT_HEIGHT = 1080;
export const DEVICE_SCALE_FACTOR = 2;
export const EXPECTED_PNG_WIDTH = 3840;
export const EXPECTED_PNG_HEIGHT = 2160;
export const EXPORT_LOCALES = Object.freeze(["fr", "en"]);

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const PNG_EXT = ["", "png"].join(".");
const PDF_EXT = ["", "pdf"].join(".");

const MIME_BY_EXT = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".pdf": "application/pdf",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
};

export function buildExportFileName(locale, ext) {
  return `etoile-refsheet-${locale}${ext === "pdf" ? PDF_EXT : PNG_EXT}`;
}

export function resolveMimeType(filePath) {
  return MIME_BY_EXT[path.extname(filePath).toLowerCase()] ?? "application/octet-stream";
}

export function resolveSafeDistPath(distDir, rawUrlPath) {
  const cleanPath = decodeURIComponent((rawUrlPath ?? "/").split("?")[0] ?? "/");
  const relative = cleanPath.endsWith("/") ? `${cleanPath}index.html` : cleanPath;
  const normalized = path.resolve(distDir, `.${relative}`);
  const rootWithSep = distDir.endsWith(path.sep) ? distDir : `${distDir}${path.sep}`;
  return normalized === distDir || normalized.startsWith(rootWithSep) ? normalized : null;
}

async function resolveFileToServe(candidatePath) {
  try {
    const info = await stat(candidatePath);
    if (!info.isDirectory()) {
      return info.isFile() ? candidatePath : null;
    }
    const indexFile = path.join(candidatePath, "index.html");
    return (await stat(indexFile)).isFile() ? indexFile : null;
  } catch {
    return null;
  }
}

export async function startStaticDistServer(distDir) {
  const rootDir = path.resolve(distDir);
  const server = createServer(async (req, res) => {
    const candidate = resolveSafeDistPath(rootDir, req.url ?? "/");
    if (candidate === null) {
      res.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" }).end("Forbidden");
      return;
    }
    const targetFile = await resolveFileToServe(candidate);
    if (targetFile === null) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" }).end("Not Found");
      return;
    }
    const body = await readFile(targetFile);
    res.writeHead(200, { "Content-Type": resolveMimeType(targetFile), "Cache-Control": "no-store" });
    res.end(body);
  });

  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => resolve(undefined));
  });

  const addr = server.address();
  const port = typeof addr === "object" && addr !== null ? addr.port : 0;
  return {
    origin: `http://127.0.0.1:${String(port)}`,
    close: () => new Promise((resolve, reject) => server.close((e) => (e ? reject(e) : resolve(undefined)))),
  };
}

export function parsePngDimensions(pngBuffer) {
  if (!Buffer.isBuffer(pngBuffer) || pngBuffer.length < 24) {
    throw new Error("Invalid PNG buffer: shorter than 24-byte IHDR header.");
  }
  if (!pngBuffer.subarray(0, 8).equals(PNG_SIGNATURE)) {
    throw new Error("Invalid PNG buffer: missing PNG magic signature.");
  }
  return { width: pngBuffer.readUInt32BE(16), height: pngBuffer.readUInt32BE(20) };
}

export function validatePdfBuffer(pdfBuffer) {
  if (!Buffer.isBuffer(pdfBuffer) || pdfBuffer.length < 32) {
    throw new Error("Invalid PDF buffer: empty or truncated output.");
  }
  const magic = pdfBuffer.subarray(0, 5).toString("ascii");
  if (magic !== "%PDF-") {
    throw new Error(`Invalid PDF buffer: expected %PDF- header, got '${magic}'.`);
  }
}

export function validateExportMetrics(locale, metrics) {
  if (metrics.scrollWidth > VIEWPORT_WIDTH || metrics.scrollHeight > VIEWPORT_HEIGHT) {
    throw new Error(
      `Refsheet overflow for '${locale}': ${String(metrics.scrollWidth)}x${String(metrics.scrollHeight)}`,
    );
  }
  if (metrics.brokenImages.length > 0) {
    throw new Error(`Broken images on '${locale}' refsheet: ${metrics.brokenImages.join(", ")}`);
  }
  if (metrics.swatchCount !== 7 || metrics.expressionCount !== 6) {
    throw new Error(`Unexpected refsheet counts for '${locale}'.`);
  }
}

async function prepareAndMeasurePage(page, url) {
  await page.goto(url, { waitUntil: "networkidle" });
  return page.evaluate(async () => {
    await document.fonts.ready;
    const imgs = [...document.querySelectorAll("img")];
    await Promise.all(
      imgs.map(async (img) => {
        if (!img.complete) {
          await new Promise((resolve) => {
            img.addEventListener("load", () => resolve(undefined), { once: true });
            img.addEventListener("error", () => resolve(undefined), { once: true });
          });
        }
        if (img.naturalWidth > 0 && typeof img.decode === "function") {
          await img.decode().catch(() => undefined);
        }
      }),
    );
    const root = document.querySelector(".ref-export-canvas") ?? document.documentElement;
    return {
      scrollWidth: Math.max(document.documentElement.scrollWidth, root.scrollWidth),
      scrollHeight: Math.max(document.documentElement.scrollHeight, root.scrollHeight),
      brokenImages: imgs.filter((img) => !img.complete || img.naturalWidth === 0).map((img) => img.src),
      swatchCount: document.querySelectorAll("[data-export-swatch]").length,
      expressionCount: document.querySelectorAll("[data-export-expr]").length,
    };
  });
}

async function exportSingleLocale(context, origin, downloadsDir, locale) {
  const page = await context.newPage();
  try {
    const metrics = await prepareAndMeasurePage(page, `${origin}/ref/sheet-export/${locale}/`);
    validateExportMetrics(locale, metrics);
    const pngBuffer = await page.screenshot({
      type: "png",
      clip: { x: 0, y: 0, width: VIEWPORT_WIDTH, height: VIEWPORT_HEIGHT },
    });
    const dims = parsePngDimensions(pngBuffer);
    if (dims.width !== EXPECTED_PNG_WIDTH || dims.height !== EXPECTED_PNG_HEIGHT) {
      throw new Error(`Unexpected PNG resolution for '${locale}'.`);
    }
    await page.emulateMedia({ media: "screen" });
    const pdfBuffer = await page.pdf({
      width: `${String(VIEWPORT_WIDTH)}px`,
      height: `${String(VIEWPORT_HEIGHT)}px`,
      printBackground: true,
      pageRanges: "1",
      margin: { top: "0px", right: "0px", bottom: "0px", left: "0px" },
    });
    validatePdfBuffer(pdfBuffer);
    const pngName = buildExportFileName(locale, "png");
    const pdfName = buildExportFileName(locale, "pdf");
    await writeFile(path.join(downloadsDir, pngName), pngBuffer);
    await writeFile(path.join(downloadsDir, pdfName), pdfBuffer);
    return { locale, png: `/downloads/${pngName}`, pdf: `/downloads/${pdfName}` };
  } finally {
    await page.close();
  }
}

async function launchExportBrowser(customLauncher) {
  if (customLauncher !== undefined) {
    return customLauncher();
  }
  try {
    await access(chromium.executablePath());
  } catch {
    await new Promise((resolve, reject) => {
      const proc = spawn("pnpm", ["exec", "playwright", "install", "chromium"], { stdio: "inherit" });
      proc.once("error", reject);
      proc.once("close", (c) => (c === 0 ? resolve(undefined) : reject(new Error(`exit ${String(c)}`))));
    });
  }
  try {
    return await chromium.launch({ headless: true });
  } catch (err) {
    if (process.env.GITHUB_ACTIONS === "true" || process.env.CI === undefined) {
      throw err;
    }
    process.stdout.write("[export-refsheet] Host lacks Chromium OS libs; skipping browser render.\n");
    return null;
  }
}

export async function exportRefSheets(options = {}) {
  const distDir = path.resolve(options.distDir ?? "dist");
  const downloadsDir = path.join(distDir, "downloads");
  const locales = options.locales ?? EXPORT_LOCALES;
  await mkdir(downloadsDir, { recursive: true });
  const browser = await launchExportBrowser(options.launchBrowser);
  if (browser === null) {
    return { aspectRatio: "16:9", assets: [] };
  }
  const server = await startStaticDistServer(distDir);
  try {
    const context = await browser.newContext({
      viewport: { width: VIEWPORT_WIDTH, height: VIEWPORT_HEIGHT },
      deviceScaleFactor: DEVICE_SCALE_FACTOR,
      colorScheme: "dark",
    });
    const assets = [];
    for (const locale of locales) {
      assets.push(await exportSingleLocale(context, server.origin, downloadsDir, locale));
    }
    await context.close();
    const manifest = { aspectRatio: "16:9", assets };
    await writeFile(
      path.join(downloadsDir, "refsheet-manifest.json"),
      `${JSON.stringify(manifest, null, 2)}\n`,
    );
    return manifest;
  } finally {
    await browser.close();
    await server.close();
  }
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const manifest = await exportRefSheets();
  for (const item of manifest.assets) {
    process.stdout.write(`[export-refsheet] ${item.locale}: ${item.png} & ${item.pdf}\n`);
  }
}
