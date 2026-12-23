import { describe, expect, it } from "vitest";
import worker, { type Env } from "../src/worker";

function resolveInputHref(input: Request | URL | string): string {
  if (typeof input === "string") {
    return input;
  }
  if (input instanceof URL) {
    return input.href;
  }
  return input.url;
}

function createMockEnv() {
  const fetchedUrls: string[] = [];
  const env: Env = {
    ASSETS: {
      fetch: async (input) => {
        const pathname = new URL(resolveInputHref(input)).pathname;
        fetchedUrls.push(pathname);
        return new Response(`rendered:${pathname}`, {
          status: 200,
          headers: { "Content-Type": "text/html; charset=utf-8" },
        });
      },
    },
  };
  return { env, fetchedUrls };
}

describe("Cloudflare Worker edge locale negotiation", () => {
  it("serves French variant on / when Accept-Language prefers French", async () => {
    const { env, fetchedUrls } = createMockEnv();
    const res = await worker.fetch(
      new Request("https://pig.is/", {
        headers: { "Accept-Language": "fr-FR,fr;q=0.9,en;q=0.7" },
      }),
      env,
    );

    expect(res.status).toBe(200);
    expect(res.headers.get("Content-Language")).toBe("fr");
    expect(res.headers.get("Vary")).toBe("Accept-Language, Cookie");
    expect(await res.text()).toBe("rendered:/i18n-variants/fr/");
    expect(fetchedUrls).toEqual(["/i18n-variants/fr/"]);
  });

  it("prioritizes explicit pig-is-locale cookie over Accept-Language on /about and /ref", async () => {
    const { env } = createMockEnv();
    const res = await worker.fetch(
      new Request("https://pig.is/about", {
        headers: {
          Cookie: "pig-is-locale=en",
          "Accept-Language": "fr-FR,fr;q=0.9",
        },
      }),
      env,
    );

    expect(res.status).toBe(200);
    expect(res.headers.get("Content-Language")).toBe("en");
    expect(await res.text()).toBe("rendered:/i18n-variants/en/about/");

    const indexHtmlRes = await worker.fetch(
      new Request("https://pig.is/index.html", {
        headers: { "Accept-Language": "fr" },
      }),
      env,
    );
    expect(await indexHtmlRes.text()).toBe("rendered:/i18n-variants/fr/");

    const refRes = await worker.fetch(
      new Request("https://pig.is/ref", {
        headers: { "Accept-Language": "fr" },
      }),
      env,
    );
    expect(await refRes.text()).toBe("rendered:/i18n-variants/fr/ref/");

    const refSlashRes = await worker.fetch(
      new Request("https://pig.is/ref/", {
        headers: { "Accept-Language": "en" },
      }),
      env,
    );
    expect(await refSlashRes.text()).toBe("rendered:/i18n-variants/en/ref/");

    const aboutSlashRes = await worker.fetch(
      new Request("https://pig.is/about/", {
        headers: { "Accept-Language": "fr" },
      }),
      env,
    );
    expect(await aboutSlashRes.text()).toBe("rendered:/i18n-variants/fr/about/");
  });

  it("permanently redirects removed /fr/* and /en/* endpoints to canonical locale-free URLs", async () => {
    const { env } = createMockEnv();
    const rootRedirect = await worker.fetch(new Request("https://pig.is/fr/"), env);
    expect(rootRedirect.status).toBe(301);
    expect(rootRedirect.headers.get("Location")).toBe("https://pig.is/");

    const aboutRedirect = await worker.fetch(new Request("https://pig.is/en/about?ref=nav"), env);
    expect(aboutRedirect.status).toBe(301);
    expect(aboutRedirect.headers.get("Location")).toBe("https://pig.is/about/?ref=nav");
  });

  it("blocks direct public access to internal /i18n-variants/* paths with 404", async () => {
    const { env, fetchedUrls } = createMockEnv();
    const res = await worker.fetch(new Request("https://pig.is/i18n-variants/fr/"), env);
    expect(res.status).toBe(404);
    expect(fetchedUrls).toEqual(["/404.html"]);
  });

  it("passes static assets and short links straight through to ASSETS", async () => {
    const { env, fetchedUrls } = createMockEnv();
    const res = await worker.fetch(new Request("https://pig.is/brand/logo.svg"), env);
    expect(res.status).toBe(200);
    expect(fetchedUrls).toEqual(["/brand/logo.svg"]);
  });
});
