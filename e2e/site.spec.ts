import { expect, test } from "@playwright/test";

test.describe("Cloudflare Workers Edge negotiation & redirects", () => {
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
    expect(frHtml).toContain("Setup Bureau");

    const enRes = await request.get("/", {
      headers: { "Accept-Language": "en-US,en;q=0.9" },
    });
    expect(enRes.status()).toBe(200);
    expect(enRes.headers()["content-language"]).toBe("en");
    const enHtml = await enRes.text();
    expect(enHtml).toContain('lang="en"');
    expect(enHtml).toContain("Desk Setup");

    const cookieOverride = await request.get("/", {
      headers: {
        "Accept-Language": "en-US,en;q=0.9",
        Cookie: "pig-is-locale=fr",
      },
    });
    expect(cookieOverride.headers()["content-language"]).toBe("fr");
  });

  test("redirects legacy /fr/* and /en/* with 301, shields /i18n-variants/*, and 302s /twitch", async ({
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
    expect(shortLink.headers().location).toBe("https://twitch.tv/porkyute");

    const glbRes = await request.get("/models/Etoile5_Cutepose.glb");
    expect(glbRes.status()).toBe(200);
    const glbBytes = await glbRes.body();
    expect(glbBytes.subarray(0, 4).toString("utf8")).toBe("glTF");
  });
});

test.describe("Interactive Bento Hub, Setup Catalog, and Reference Routes", () => {
  test("hydrates all 7 character palette stars and switches locale/theme live from taskbar", async ({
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

    for (const swatchId of ["pink", "rose", "sky", "blue", "green", "gold", "cyan"]) {
      await expect(page.locator(`[data-swatch="${swatchId}"]`).first()).toBeVisible();
    }

    await expect(page.locator("html")).toHaveAttribute("data-prefs-ready", "true");
    const localeSwitch = page.getByRole("switch", {
      name: "Switch preferred language between English and French",
    });
    await localeSwitch.click();
    await expect(page.locator("html")).toHaveAttribute("lang", "fr");

    const darkSwitch = page.getByRole("switch", { name: "Passer au thème sombre" });
    await darkSwitch.click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await context.close();
  });

  test("filters the 19-item workstation catalog and cycles angles inside native <dialog>", async ({
    browser,
  }) => {
    const context = await browser.newContext({ locale: "en-US" });
    const page = await context.newPage();
    await page.goto("/");

    const setupSection = page.locator("#setup");
    await setupSection.scrollIntoViewIfNeeded();
    await expect(setupSection.getByRole("radio", { name: /All gear/i })).toBeChecked();

    const searchbox = setupSection.getByRole("searchbox");
    await searchbox.fill("Zen 65");
    await expect(setupSection.getByRole("button", { name: /Odyssey G55T/i })).toBeHidden();

    const itemButton = setupSection.getByRole("button", {
      name: /Zen 65 Quick-Release Mechanical Keyboard/i,
    });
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

  test("renders localized /ref/ character sheet and /about/ editorial prose cleanly", async ({ browser }) => {
    const context = await browser.newContext({ locale: "fr-FR" });
    const page = await context.newPage();

    await page.goto("/ref/");
    await expect(page.locator("html")).toHaveAttribute("lang", "fr");
    await expect(page.locator("h1")).toBeVisible();

    await page.goto("/about/");
    await expect(page.locator("article h1")).toBeVisible();
    await context.close();
  });
});
