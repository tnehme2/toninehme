import { expect, test } from "@playwright/test";

test("products, filtering, clearing, feedback and responsive rich content", async ({ page }) => {
  await page.goto("/");
  const cards = page.locator("[data-product-id]");
  const grid = page.locator(".product-grid");
  const banner = page.locator("[data-rich-id]");
  await expect(cards).toHaveCount(12);
  await expect(grid).toHaveAttribute("data-columns", "4");
  await expect(grid.locator(":scope > :nth-child(9)")).toHaveAttribute("data-rich-id", "discover-promotion");
  const gridRect = await grid.boundingBox();
  const bannerRect = await banner.boundingBox();
  expect(bannerRect?.width).toBeCloseTo(gridRect!.width, 0);
  await expect(cards.first().locator("img")).toBeVisible();
  await expect(cards.first()).toContainText("$49.99");
  await expect(cards.first().getByRole("button", { name: /Add to cart/i })).toBeVisible();
  await cards.first().getByRole("button").click();
  await expect(page.getByText(/Demo only/)).toBeVisible();

  await page.setViewportSize({ width: 900, height: 720 });
  await expect(grid).toHaveAttribute("data-columns", "3");
  await expect(grid.locator(":scope > :nth-child(7)")).toHaveAttribute("data-rich-id", "discover-promotion");
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(grid).toHaveAttribute("data-columns", "2");
  await expect(grid.locator(":scope > :nth-child(5)")).toHaveAttribute("data-rich-id", "discover-promotion");
  await page.getByLabel("Category").selectOption("electronics");
  await expect(cards).toHaveCount(5);
  await expect(page.getByText("Showing 5 of 5 products")).toBeVisible();
  await expect(banner).toHaveCount(1);
  await expect(page.locator("body")).not.toHaveCSS("overflow-x", "scroll");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);

  await page.setViewportSize({ width: 1280, height: 720 });
  await expect(banner).toHaveCount(0);
  await page.getByRole("button", { name: "Clear filter" }).click();
  await expect(cards).toHaveCount(12);
  await expect(grid).toHaveAttribute("data-columns", "4");
  await expect(banner).toHaveCount(1);
});

test("observer progressively loads all records once, then stops; filter resets", async ({ page }) => {
  await page.goto("/");
  const cards = page.locator("[data-product-id]");
  await expect(cards).toHaveCount(12);
  const more = page.getByRole("button", { name: /Continue loading products/ });
  await more.scrollIntoViewIfNeeded();
  await expect(cards).toHaveCount(16);
  await more.scrollIntoViewIfNeeded();
  await expect(cards).toHaveCount(20);
  await expect(page.getByText("All matching products displayed.")).toBeVisible();
  await expect(more).toHaveCount(0);
  const ids = await cards.evaluateAll(nodes => nodes.map(node => node.getAttribute("data-product-id")));
  expect(new Set(ids).size).toBe(20);
  await page.getByLabel("Category").selectOption("jewelery");
  await expect(cards).toHaveCount(5);
  await page.getByRole("button", { name: "Clear filter" }).click();
  await expect(cards).toHaveCount(12);
});

test("loading, error, retry and empty states", async ({ page }) => {
  let requests = 0;
  await page.route("**/fixtures/products.json", async route => {
    requests++;
    // Strict Mode may abort/restart the first request; keep failing until test permits retry.
    await new Promise(resolve => setTimeout(resolve, 450));
    await route.fulfill({ status: 503, body: "Service unavailable" }).catch(() => {});
  });
  await page.goto("/");
  await expect(page.getByText("Loading products…")).toBeVisible();
  await expect(page.getByRole("alert")).toContainText("HTTP 503");
  expect(requests).toBeGreaterThan(0);
  await page.unroute("**/fixtures/products.json");
  await page.route("**/fixtures/products.json", route => route.fulfill({ json: [] }));
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.getByText("No products found")).toBeVisible();
  await expect(page.locator("[data-product-id]")).toHaveCount(0);
});
