import { test, expect } from "@playwright/test";
test("responsive catalogue and navigation", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error" && !m.text().includes("ERR_"))
      errors.push(m.text());
  });
  await page.route("https://maps.google.com/**", (route) => route.abort());
  for (const width of [360, 390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of [
      "/",
      "/villas",
      "/lands",
      "/villas/the-courtyard-residence",
      "/lands/vana-avenue-enclave",
      "/contact",
      "/about",
    ]) {
      const response = await page.goto(path, { waitUntil: "domcontentloaded" });
      expect(response?.status()).toBe(200);
      await expect(page.locator("h1").first()).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
        path + " " + width,
      ).toBeLessThanOrEqual(width);
      if (path === "/" && [390, 1440].includes(width)) {
        await page
          .locator(".hero img")
          .evaluate((img: HTMLImageElement) => img.decode());
        await page.screenshot({ path: "test-results/home" + width + ".png" });
        if (width === 390) {
          await page.getByLabel("Open menu").click();
          await page
            .getByRole("navigation", { name: "Mobile navigation" })
            .getByText("Villas", { exact: true })
            .click();
          await expect(page).toHaveURL(/villas/);
        }
      }
    }
  }
  expect(errors).toEqual([]);
});
test("search, sort, gallery and validation", async ({ page }) => {
  await page.route("https://maps.google.com/**", (r) => r.abort());
  await page.goto("/");
  await page.locator(".search input").fill("ECR");
  await page.locator(".search button").click();
  await expect(page.locator(".cards a")).toHaveCount(2);
  await page.locator("[name=q]").fill("xyz");
  await expect(page.getByText(/No matches/)).toBeVisible();
  await page.locator("[name=q]").fill("");
  await page.locator("[name=sort]").selectOption("high");
  await expect(page.locator(".cards h3").first()).toContainText("Aurelia");
  await page.locator("[name=bedrooms]").fill("6");
  await expect(page.locator(".cards a")).toHaveCount(1);
  await page.locator(".cards a").click();
  await page.locator(".gallery button").nth(1).click();
  await expect(page.locator(".gallery button").nth(1)).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  const form = page.locator("#enquire");
  await form.locator("button").click();
  await expect(form.locator(":invalid").first()).toBeVisible();
  await form.locator("[name=name]").fill("Test Visitor");
  await form.locator("[name=phone]").fill("1234567890");
  await form.locator("button").click();
  await expect(form.getByRole("status")).toContainText("Nothing was sent");
});
test("links and admin protection", async ({ page, request }) => {
  await page.goto("/");
  for (const url of new Set(
    await page
      .locator('a[href^="/"]')
      .evaluateAll((links) => links.map((l) => l.getAttribute("href")!)),
  ))
    expect((await request.get(url)).ok(), url).toBeTruthy();
  for (const path of [
    "dashboard",
    "properties",
    "properties/new",
    "properties/123/edit",
    "settings",
    "testimonials",
    "enquiries",
    "site-visits",
    "export",
  ]) {
    await page.goto("/admin/" + path);
    await expect(page).toHaveURL(/admin\/login/);
  }
  await page.goto("/missing-page");
  await expect(page.getByText("Page not found")).toBeVisible();
});
