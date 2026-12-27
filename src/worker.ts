import { negotiateLocale } from "./domain/preferences";
import { isLocale, type Locale, stripLocalePrefix } from "./i18n/translator";

export interface Env {
  readonly ASSETS: {
    readonly fetch: (input: Request | URL | string) => Promise<Response>;
  };
}

const NEGOTIATED_PATHS: Readonly<Record<string, string>> = {
  "/": "/",
  "/index.html": "/",
  "/ref": "/ref/",
  "/ref/": "/ref/",
  "/about": "/about/",
  "/about/": "/about/",
};

const HTML_CACHE_CONTROL = "public, max-age=300, stale-while-revalidate=86400";
const DOWNLOAD_CACHE_CONTROL = "public, max-age=3600, stale-while-revalidate=86400";
const IMMUTABLE_CACHE_CONTROL = "public, max-age=31536000, immutable";
const MEDIA_CACHE_CONTROL = "public, max-age=2592000, stale-while-revalidate=86400";

function hasLegacyLocalePrefix(pathname: string): boolean {
  const first = pathname.split("/").filter((part) => part.length > 0)[0];
  return isLocale(first);
}

function buildVariantPath(locale: Locale, canonicalRoute: string): string {
  return `/i18n-variants/${locale}${canonicalRoute}`;
}

function resolveAssetCacheControl(pathname: string): string | null {
  if (pathname.startsWith("/_astro/") || pathname.startsWith("/fonts/")) {
    return IMMUTABLE_CACHE_CONTROL;
  }
  if (pathname.startsWith("/downloads/")) {
    return DOWNLOAD_CACHE_CONTROL;
  }
  if (
    pathname.startsWith("/icons/") ||
    pathname.startsWith("/images/") ||
    pathname.startsWith("/models/") ||
    pathname.startsWith("/textures/")
  ) {
    return MEDIA_CACHE_CONTROL;
  }
  return null;
}

async function serveNotFound(url: URL, env: Env): Promise<Response> {
  const assetRes = await env.ASSETS.fetch(new URL("/404.html", url));
  const headers = new Headers(assetRes.headers);
  return new Response(assetRes.body, { status: 404, headers });
}

async function serveStaticAsset(request: Request, pathname: string, env: Env): Promise<Response> {
  const upstream = await env.ASSETS.fetch(request);
  const cacheControl = resolveAssetCacheControl(pathname);
  if (cacheControl === null || upstream.headers.has("Cache-Control")) {
    return upstream;
  }
  const headers = new Headers(upstream.headers);
  headers.set("Cache-Control", cacheControl);
  return new Response(upstream.body, { status: upstream.status, headers });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const { pathname } = url;

    if (pathname.startsWith("/i18n-variants")) {
      return serveNotFound(url, env);
    }

    if (hasLegacyLocalePrefix(pathname)) {
      const target = new URL(stripLocalePrefix(pathname), url);
      target.search = url.search;
      return Response.redirect(target.href, 301);
    }

    const canonicalRoute = Object.hasOwn(NEGOTIATED_PATHS, pathname) ? NEGOTIATED_PATHS[pathname] : undefined;

    if (canonicalRoute === undefined) {
      return serveStaticAsset(request, pathname, env);
    }

    const preferredLocale = negotiateLocale({
      cookieHeader: request.headers.get("cookie"),
      acceptLanguageHeader: request.headers.get("accept-language"),
    });

    const variantUrl = new URL(buildVariantPath(preferredLocale, canonicalRoute), url);
    const upstream = await env.ASSETS.fetch(new Request(variantUrl.href, request));
    const headers = new Headers(upstream.headers);
    headers.set("Content-Language", preferredLocale);
    headers.set("Vary", "Accept-Language, Cookie");
    headers.set("Cache-Control", HTML_CACHE_CONTROL);

    return new Response(upstream.body, {
      status: upstream.status,
      headers,
    });
  },
};
