import { expect, test } from "@playwright/test";
import { buildRefsheetDownloadPath } from "../src/config/refSheetCatalog";

test.describe("Cloudflare Workers Edge negotiation, SEO & redirects", () => {
  test("serves preferred language on canonical / based on Accept-Language and Cookie", async ({
    request,
  }) => {
    const frRes = await request.get("/", {
      headers: { "Accept-Language": "fr-FR,fr;q=0.9,en;q=0.5" },
    });
    expect(frRes.status()).toBe(200);
    expect(frRes.headers()["content-language"]).toBe("fr");
    expect(frRes.headers().vary).toContain("Accept-Language");
    const frHtml = await frRes.text();
    expect(frHtml).toContain('lang="fr"');
    expect(frHtml).toContain("Aller au contenu principal");

    const enRes = await request.get("/", {
      headers: { "Accept-Language": "en-US,en;q=0.9" },
    });
    expect(enRes.status()).toBe(200);
    expect(enRes.headers()["content-language"]).toBe("en");
    const enHtml = await enRes.text();
    expect(enHtml).toContain('lang="en"');
    expect(enHtml).toContain("Skip to main content");

    const cookieOverride = await request.get("/", {
      headers: {
        "Accept-Language": "en-US,en;q=0.9",
        Cookie: "pig-is-locale=fr",
      },
    });
    expect(cookieOverride.headers()["content-language"]).toBe("fr");
  });

  test("redirects legacy /fr/* and /en/* with 301, shields /i18n-variants/*, and serves SEO & GLB assets", async ({
    request,
  }) => {
    const frRedirect = await request.get("/fr/about", { maxRedirects: 0 });
    expect(frRedirect.status()).toBe(301);
    expect(frRedirect.headers().location).toMatch(/\/about\/$/);

    const enRedirect = await request.get("/en/", { maxRedirects: 0 });
    expect(enRedirect.status()).toBe(301);
    expect(enRedirect.headers().location).toMatch(/\/$/);

    const internalVariant = await request.get("/i18n-variants/fr/", { maxRedirects: 0 });
    expect(internalVariant.status()).toBe(404);

    const shortLink = await request.get("/twitch", { maxRedirects: 0 });
    expect(shortLink.status()).toBe(302);
    expect(shortLink.headers().location).toBe("https://twitch.tv/porkyoot");

    const steamLink = await request.get("/steam", { maxRedirects: 0 });
    expect(steamLink.status()).toBe(302);
    expect(steamLink.headers().location).toBe("https://steamcommunity.com/id/porkyoot");

    const soundcloudLink = await request.get("/soundcloud", { maxRedirects: 0 });
    expect(soundcloudLink.status()).toBe(302);
    expect(soundcloudLink.headers().location).toBe("https://soundcloud.com/porkyoot/likes");

    const refPngRes = await request.get(buildRefsheetDownloadPath("fr", "png"));
    expect(refPngRes.status()).toBe(200);
    const refPngBytes = await refPngRes.body();
    expect(refPngBytes.readUInt32BE(16)).toBe(3840);
    expect(refPngBytes.readUInt32BE(20)).toBe(2160);

    const refPdfRes = await request.get(buildRefsheetDownloadPath("fr", "pdf"));
    expect(refPdfRes.status()).toBe(200);
    const refPdfBytes = await refPdfRes.body();
    expect(refPdfBytes.subarray(0, 5).toString("ascii")).toBe("%PDF-");

    const robotsRes = await request.get("/robots.txt");
    expect(robotsRes.status()).toBe(200);
    const robotsTxt = await robotsRes.text();
    expect(robotsTxt).toContain("User-agent: GPTBot");
    expect(robotsTxt).toContain("Sitemap: https://pig.is/sitemap.xml");

    const faviconRes = await request.get("/favicon.svg");
    expect(faviconRes.status()).toBe(200);

    const glbRes = await request.get("/models/Etoile5_Cutepose.glb");
    expect(glbRes.status()).toBe(200);
    const glbBytes = await glbRes.body();
    expect(glbBytes.subarray(0, 4).toString("utf8")).toBe("glTF");
  });
});

test.describe("Interactive Bento Hub, Setup Catalog, and Multi-Page Routes", () => {
  test("switches locale and theme live from taskbar and hydrates 7 palette stars on /ref/", async ({
    browser,
  }) => {
    const context = await browser.newContext({ locale: "en-US" });
    const page = await context.newPage();
    await page.goto("/");

    await expect(page.locator("h1")).toContainText("Étoile");
    const barBox = await page.locator(".candy-xp-taskbar__root").boundingBox();
    const trayBox = await page.locator(".candy-xp-taskbar__tray").boundingBox();
    expect(barBox).not.toBeNull();
    expect(trayBox).not.toBeNull();
    if (barBox !== null && trayBox !== null) {
      expect(trayBox.y).toBeGreaterThanOrEqual(barBox.y);
      expect(trayBox.y + trayBox.height).toBeLessThanOrEqual(barBox.y + barBox.height);
    }

    await expect(page.locator('astro-island[component-export="SiteTaskbar"][ssr]')).toHaveCount(0);
    await expect(page.locator("html")).toHaveAttribute("data-prefs-ready", "true");
    const localeSwitch = page.getByRole("switch", {
      name: "Switch preferred language between English and French",
    });
    await localeSwitch.click();
    await expect(page.locator("html")).toHaveAttribute("lang", "fr");

    const themeSwitch = page.getByRole("switch", { name: /Passer au thème (clair|sombre)/i });
    const prevTheme = await page.locator("html").getAttribute("data-theme");
    await themeSwitch.click();
    const expectedTheme = prevTheme === "dark" ? "light" : "dark";
    await expect(page.locator("html")).toHaveAttribute("data-theme", expectedTheme);

    await page.goto("/ref/");
    await expect(page.locator("h1")).toBeVisible();
    for (const swatchId of ["pink", "rose", "sky", "blue", "green", "gold", "cyan"]) {
      await expect(page.locator(`[data-swatch="${swatchId}"]`).first()).toBeVisible();
    }
    const v1Button = page.getByRole("button", { name: "v1" });
    await v1Button.scrollIntoViewIfNeeded();
    await expect(v1Button).toBeVisible();
    await context.close();
  });

  test("filters the 23-item workstation catalog on /setup/ and opens native <dialog>", async ({
    browser,
  }) => {
    const context = await browser.newContext({ locale: "en-US" });
    const page = await context.newPage();
    await page.goto("/setup/");

    const searchbox = page.getByRole("searchbox");
    await searchbox.scrollIntoViewIfNeeded();
    await expect(page.locator('astro-island[component-export="SetupShowcase"][ssr]')).toHaveCount(0);
    await searchbox.fill("Zen 65");

    const itemButton = page
      .getByRole("button", { name: /Zen 65 Quick-Release Mechanical Keyboard/i })
      .first();
    await expect(itemButton).toBeVisible();
    await itemButton.click();

    const dialog = page.locator("dialog[open]");
    await expect(dialog).toBeVisible();
    await expect(dialog.locator("m3e-carousel")).toBeVisible();
    await expect(dialog).toContainText("1 / 3");
    await dialog.getByRole("button", { name: "Next angle" }).click();
    await expect(dialog).toContainText("2 / 3");
    await dialog.getByRole("button", { name: "Close details" }).click();
    await expect(dialog).toBeHidden();
    await context.close();
  });

  test("renders /creative/, /tech/, /gaming/, and /about/ routes cleanly", async ({ browser }) => {
    const context = await browser.newContext({ locale: "fr-FR" });
    const page = await context.newPage();

    await page.goto("/creative/");
    await expect(page.locator("h1")).toBeVisible();
    await expect(page.locator('a[href="https://porky00t.gumroad.com"]').first()).toBeVisible();
    await expect(page.locator(".pig-creative-assetCard")).toHaveCount(5);
    await expect(page.locator('a[href*="soundcloud"]')).toHaveCount(0);

    await page.goto("/gaming/");
    await expect(page.locator("h1")).toBeVisible();
    await expect(page.locator('a[href="https://steamcommunity.com/id/porkyoot"]')).toBeVisible();

    await page.goto("/tech/");
    await expect(page.locator("h1")).toBeVisible();

    await page.goto("/about/");
    await expect(page.locator("article h1")).toBeVisible();
    await context.close();
  });
});
