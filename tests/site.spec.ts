import { test, expect } from "@playwright/test";
test("agency layout and navigation", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  for (const width of [360, 390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: width < 768 ? 844 : 950 });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
    if ([390, 1440].includes(width))
      await page.screenshot({ path: "test-results/home" + width + ".png" });
    await page
      .locator("img")
      .evaluateAll((imgs) =>
        imgs.forEach((img) => ((img as HTMLImageElement).loading = "eager")),
      );
    await expect
      .poll(() =>
        page
          .locator("img")
          .evaluateAll((imgs) =>
            imgs.every((img) => (img as HTMLImageElement).naturalWidth > 0),
          ),
      )
      .toBeTruthy();
    expect(
      await page.evaluate(() =>
        Array.from(document.links).every(
          (a) => !a.hash || document.querySelector(a.hash),
        ),
      ),
    ).toBeTruthy();
    if (width !== 390 && width !== 1440) continue;
    expect(
      await page.evaluate(
        () => getComputedStyle(document.documentElement).scrollBehavior,
      ),
    ).toBe("smooth");
    for (const id of ["offerings", "about", "why", "contact", "home"]) {
      if (width < 1024) await page.getByLabel("Open menu").click();
      await page
        .locator('header nav:visible a[href="/#' + id + '"]')
        .first()
        .click();
      if (width < 1024)
        await expect(page.locator("#mobile-navigation")).toBeHidden();
      await expect
        .poll(() =>
          page
            .locator("#" + id)
            .evaluate((e) => Math.round(e.getBoundingClientRect().top)),
        )
        .toBe(id === "home" ? 0 : width < 1024 ? 64 : 80);
      if (width >= 1024)
        await expect(page.locator("header nav [aria-current]")).toHaveAttribute(
          "href",
          "/#" + id,
        );
    }
  }
  expect(errors).toEqual([]);
});
test("validation and demo delivery", async ({ page }) => {
  await page.goto("/#contact");
  await expect(page.getByText(/Preview only/)).toBeVisible();
  await page.getByText("Submit Enquiry").click();
  await expect(page.locator("input:invalid").first()).toBeVisible();
  await page.getByLabel("Full Name").fill("Demo User");
  await page.getByLabel("Phone Number").fill("123");
  await page.getByLabel("Email Address").fill("test@example.com");
  await page.getByLabel("Interested In").selectOption("Properties");
  await page.getByLabel("Message").fill("Test");
  expect(
    await page
      .locator("form")
      .evaluate((f) => (f as HTMLFormElement).checkValidity()),
  ).toBeFalsy();
  await page.getByLabel("Phone Number").fill("+919999999999");
  await page.getByText("Submit Enquiry").click();
  await expect(page.getByRole("status")).toContainText("Nothing was sent");
});
test("legacy redirects", async ({ page }) => {
  for (const path of [
    "about",
    "contact",
    "lands",
    "villas",
    "lands/example",
    "villas/example",
  ]) {
    await page.goto("/" + path);
    await expect(page).toHaveURL(
      "/#" + (["about", "contact"].includes(path) ? path : "offerings"),
    );
  }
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
