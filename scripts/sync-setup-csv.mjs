import { access, mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

const DEFAULT_CSV_PATH = ".agents/refs/setup/setup.csv";
const DEFAULT_OUTPUT_PATH = "src/content/setup/gear.json";
const DEFAULT_GEAR_DIR = "public/setup/gear";
const COMPUTE_KEYWORDS = ["laptop", "monitor", "vesa", "desk"];
const AUDIO_KEYWORDS = ["mixer", "microphone", "boom arm", "speaker", "headphone", "stream controller"];
const PINK_GOLD_KEYWORDS = ["pink", "gold", "amber"];
const GREY_KEYWORDS = ["grey", "gray"];
const BLACK_KEYWORDS = ["black", "2tb"];
const LOCAL_PNG_SUFFIX = ["-01", "png"].join(".");
const DOWNLOAD_JPG_EXT = ["", "jpg"].join(".");

const KNOWN_ITEM_META = {
  "ampligame sc3": { id: "fifine-sc3-audio-mixer", slot: "mixer", hotspot: { x: 30.2, y: 58.8 } },
  "ampligame am8": { id: "fifine-am8-microphone", slot: "mic", hotspot: { x: 41.6, y: 53.8 } },
  "mx master 4": { id: "logitech-mx-master-4", slot: "mouse", hotspot: { x: 57.4, y: 55.6 } },
  howlinghub: { id: "joyreken-usb-hub-7port", slot: "hub", hotspot: { x: 39.2, y: 48.6 } },
  "hecate g2000": { id: "edifier-g2000-pro", slot: "speakers", hotspot: { x: 59.2, y: 46.8 } },
  "headphone (1)": { id: "nothing-headphone-1", slot: "headphones", hotspot: { x: 38.2, y: 62.2 } },
  "single monitor gas": { id: "suptek-monitor-arm", slot: "monitorArm", hotspot: { x: 23.1, y: 53.0 } },
  "vesa laptop mount": {
    id: "worldlift-laptop-vesa-tray",
    slot: "laptopTray",
    hotspot: { x: 70.5, y: 52.4 },
  },
  "lizard low-profile": { id: "ixtech-mic-arm-white", slot: "micArm", hotspot: { x: 35.4, y: 55.2 } },
  "129-key pbt": { id: "pbt-keycaps-129", slot: "keycaps", hotspot: { x: 45.7, y: 57.6 } },
  "cat paw mouse wrist": { id: "exco-mouse-wrist-rest", slot: "wristRest", hotspot: { x: 61.4, y: 60.0 } },
  "times gate": { id: "divoom-timegate", slot: "timegate", hotspot: { x: 47.4, y: 49.4 } },
  "ampligame d6": {
    id: "fifine-d6-stream-controller",
    slot: "streamDeck",
    hotspot: { x: 65.4, y: 55.0 },
  },
  "zen 65": { id: "wobkey-zen-65", slot: "keyboard", hotspot: { x: 51.9, y: 59.0 } },
  cassandra: { id: "cassandra-gamer-desk", slot: "desk", hotspot: { x: 70.7, y: 68.5 } },
  "omen 17": { id: "hp-omen-17-ck2000nf", slot: "laptop", hotspot: { x: 69.7, y: 41.5 } },
  "odyssey g55t": { id: "samsung-odyssey-g55t-34", slot: "curvedMonitor", hotspot: { x: 48.9, y: 36.8 } },
  u28h750uqu: { id: "samsung-4k-flat-monitor", slot: "flatMonitor", hotspot: { x: 31.1, y: 40.5 } },
  "etoile star cursive": { id: "etoile-neon-sign", slot: "etoileSign", hotspot: { x: 44.5, y: 21.0 } },
};

function parseCsvLine(line) {
  const cells = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"' && inQuotes && line[i + 1] === '"') {
      current += '"';
      i += 1;
    } else if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === "," && !inQuotes) {
      cells.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  cells.push(current.trim());
  return cells;
}

export function parseCsvRows(csvText) {
  const lines = csvText
    .split(/\r?\n/u)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
  if (lines.length < 2) {
    return [];
  }
  const headers = parseCsvLine(lines[0]);
  return lines.slice(1).map((line) => {
    const values = parseCsvLine(line);
    const row = {};
    for (let i = 0; i < headers.length; i += 1) {
      row[headers[i]] = values[i] ?? "";
    }
    return row;
  });
}

export function slugifyProduct(name) {
  return name
    .toLowerCase()
    .replaceAll(/[^a-z0-9]+/gu, "-")
    .replaceAll(/^-|-$/gu, "")
    .slice(0, 48);
}

function hasAnyKeyword(text, keywords) {
  return keywords.some((kw) => text.includes(kw));
}

export function detectColorCategory(productName) {
  const matches = [...productName.matchAll(/\(([^)]+)\)/gu)];
  const raw = (matches.at(-1)?.[1] ?? "").toLowerCase();
  if (hasAnyKeyword(raw, PINK_GOLD_KEYWORDS)) {
    return "pink-gold";
  }
  if (hasAnyKeyword(raw, GREY_KEYWORDS)) {
    return "grey";
  }
  if (hasAnyKeyword(raw, BLACK_KEYWORDS)) {
    return "black";
  }
  return "white";
}

export function detectFunctionalCategory(productName) {
  const lower = productName.toLowerCase();
  if (hasAnyKeyword(lower, COMPUTE_KEYWORDS)) {
    return "compute-display";
  }
  if (hasAnyKeyword(lower, AUDIO_KEYWORDS)) {
    return "audio-stream";
  }
  return "input-deco";
}

export function splitFeaturesList(mainFeatures) {
  return mainFeatures
    .split(";")
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
}

function resolveKnownMeta(productName, index) {
  const lower = productName.toLowerCase();
  for (const [needle, meta] of Object.entries(KNOWN_ITEM_META)) {
    if (lower.includes(needle)) {
      return meta;
    }
  }
  return {
    id: slugifyProduct(productName),
    slot: "desk",
    hotspot: { x: 20 + ((index * 7) % 60), y: 25 + ((index * 9) % 50) },
  };
}

function resolveLocalImagePath(id, useDownloadedDir) {
  if (useDownloadedDir) {
    return ["/setup/gear/", id, DOWNLOAD_JPG_EXT].join("");
  }
  return ["/images/setup/items/", id, LOCAL_PNG_SUFFIX].join("");
}

export function buildGearCatalog(rows, existingGear = [], useDownloadedDir = false) {
  const existingById = new Map(existingGear.map((item) => [item.id, item]));
  return rows.map((row, idx) => {
    const productName = row.product_name ?? "";
    const meta = resolveKnownMeta(productName, idx);
    const prev = existingById.get(meta.id);
    const hotspot = prev?.hotspot ?? meta.hotspot;
    return {
      id: meta.id,
      index: idx + 1,
      productName,
      brand: row.brand ?? "",
      colorCategory: detectColorCategory(productName),
      functionalCategory: detectFunctionalCategory(productName),
      featuresList: splitFeaturesList(row.main_features ?? ""),
      productUrl: row.product_url ?? "",
      localImage: resolveLocalImagePath(meta.id, useDownloadedDir),
      hotspotSlot: meta.slot,
      hotspot: { x: hotspot.x, y: hotspot.y },
    };
  });
}

async function fileExists(filePath) {
  try {
    await access(filePath);
    return true;
  } catch {
    return false;
  }
}

async function readExistingGear(outputPath) {
  if (!(await fileExists(outputPath))) {
    return [];
  }
  try {
    return JSON.parse(await readFile(outputPath, "utf8"));
  } catch {
    return [];
  }
}

async function downloadGearImage(imageUrl, destPath) {
  if (!imageUrl.startsWith("https://") || (await fileExists(destPath))) {
    return;
  }
  const response = await fetch(imageUrl, { signal: AbortSignal.timeout(8000) });
  if (!response.ok) {
    return;
  }
  const buffer = Buffer.from(await response.arrayBuffer());
  await writeFile(destPath, buffer);
}

async function downloadAllGearImages(rows, catalog, gearDir) {
  await mkdir(gearDir, { recursive: true });
  for (let i = 0; i < rows.length; i += 1) {
    const entry = catalog[i];
    const sourceUrl = rows[i]?.image_url ?? "";
    if (entry !== undefined && sourceUrl.length > 0) {
      await downloadGearImage(sourceUrl, path.join(gearDir, `${entry.id}${DOWNLOAD_JPG_EXT}`));
    }
  }
}

export async function syncSetupCsv(options = {}) {
  const inputPath = path.resolve(options.inputPath ?? DEFAULT_CSV_PATH);
  const outputPath = path.resolve(options.outputPath ?? DEFAULT_OUTPUT_PATH);
  const downloadImages = options.downloadImages ?? false;
  const rows = parseCsvRows(await readFile(inputPath, "utf8"));
  const existingGear = await readExistingGear(outputPath);
  const catalog = buildGearCatalog(rows, existingGear, downloadImages);

  if (downloadImages) {
    await downloadAllGearImages(rows, catalog, path.resolve(options.gearDir ?? DEFAULT_GEAR_DIR));
  }

  await mkdir(path.dirname(outputPath), { recursive: true });
  await writeFile(outputPath, `${JSON.stringify(catalog, null, 2)}\n`, "utf8");
  return catalog;
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const downloadImages = process.argv.includes("--download-images");
  const catalog = await syncSetupCsv({ downloadImages });
  process.stdout.write(`Synced ${String(catalog.length)} setup gear items to ${DEFAULT_OUTPUT_PATH}\n`);
}
