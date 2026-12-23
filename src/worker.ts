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

function hasLegacyLocalePrefix(pathname: string): boolean {
  const first = pathname.split("/").filter((part) => part.length > 0)[0];
  return isLocale(first);
}

function buildVariantPath(locale: Locale, canonicalRoute: string): string {
  return `/i18n-variants/${locale}${canonicalRoute}`;
}

async function serveNotFound(url: URL, env: Env): Promise<Response> {
  const assetRes = await env.ASSETS.fetch(new URL("/404.html", url));
  const headers = new Headers(assetRes.headers);
  return new Response(assetRes.body, { status: 404, headers });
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
      return env.ASSETS.fetch(request);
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

    return new Response(upstream.body, {
      status: upstream.status,
      headers,
    });
  },
};
