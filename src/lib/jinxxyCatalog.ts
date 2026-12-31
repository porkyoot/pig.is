import type { GumroadAssetItem } from "../domain/creative";
import { extractJinxxyProductIds, type JinxxyProductDetail, mergeJinxxyCatalog } from "../domain/jinxxy";

const JINXXY_API_BASE = "https://api.creators.jinxxy.com/v1";
const REQUEST_TIMEOUT_MS = 10_000;
const DEFAULT_CREATOR_HANDLE = "porkyoot";

type JinxxyEnvConfig = {
  readonly apiKey: string;
  readonly creatorHandle: string;
};

function readEnvValue(key: string): string | undefined {
  const fromProcess = typeof process !== "undefined" ? process.env[key] : undefined;
  if (typeof fromProcess === "string" && fromProcess.trim().length > 0) {
    return fromProcess.trim();
  }
  const metaEnv = import.meta.env as Readonly<Record<string, unknown>>;
  const fromMeta = metaEnv[key];
  if (typeof fromMeta === "string" && fromMeta.trim().length > 0) {
    return fromMeta.trim();
  }
  return undefined;
}

function resolveJinxxyConfig(): JinxxyEnvConfig | undefined {
  const apiKey = readEnvValue("JINXXY_API_KEY");
  if (apiKey === undefined) {
    return undefined;
  }
  return {
    apiKey,
    creatorHandle: readEnvValue("JINXXY_CREATOR_HANDLE") ?? DEFAULT_CREATOR_HANDLE,
  };
}

async function fetchJinxxyJson(path: string, apiKey: string): Promise<unknown> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const response = await fetch(`${JINXXY_API_BASE}${path}`, {
      headers: {
        "x-api-key": apiKey,
        Accept: "application/json",
      },
      signal: controller.signal,
    });
    if (!response.ok) {
      return undefined;
    }
    return (await response.json()) as unknown;
  } catch {
    return undefined;
  } finally {
    clearTimeout(timer);
  }
}

export async function loadJinxxyCatalog(
  fallbackCatalog: readonly GumroadAssetItem[],
  config: JinxxyEnvConfig | undefined = resolveJinxxyConfig(),
): Promise<readonly GumroadAssetItem[]> {
  if (config === undefined) {
    return fallbackCatalog;
  }
  const listPayload = await fetchJinxxyJson("/products?limit=50", config.apiKey);
  const ids = extractJinxxyProductIds(listPayload);
  if (ids.length === 0) {
    return fallbackCatalog;
  }
  const details: JinxxyProductDetail[] = [];
  for (const id of ids) {
    const payload = await fetchJinxxyJson(`/products/${encodeURIComponent(id)}`, config.apiKey);
    if (typeof payload === "object" && payload !== null) {
      details.push(payload as JinxxyProductDetail);
    }
  }
  return mergeJinxxyCatalog(details, {
    creatorHandle: config.creatorHandle,
    fallbackCatalog,
  });
}
