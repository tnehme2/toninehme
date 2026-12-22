import { expect, test, type Page } from "@playwright/test";
import { fixtureProducts } from "../fixtures";

const API = "https://fakestoreapi.com/products";
const card = "[data-product-id]";
const banner = "[data-rich-id]";

async function mockCatalog(page: Page, products = fixtureProducts) {
  await page.route(API, (route) => route.fulfill({
    json: products,
    headers: { "access-control-allow-origin": "*" }
  }));
  // Keep tests deterministic and independent from remote product images.
  await page.route("https://fakestoreapi.com/img/**", (route) => route.fulfill({ status: 404 }));
}

test("desktop grid: filter, clear, scroll in batches, no duplicates, and stop", async ({ page }) => {
  await mockCatalog(page, [...fixtureProducts, fixtureProducts[0]]);
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Product Listing Page" })).toBeVisible();
  await expect(page.locator(card)).toHaveCount(12);
  await expect(page.locator(banner)).toHaveCount(1);
  const beforeBanner = page.locator(banner).locator("xpath=preceding-sibling::*[@data-product-id]");
  await expect(beforeBanner).toHaveCount(8);
  await expect(page.locator(card).first()).toContainText("$12.50");
  await expect(page.locator(card).first()).toContainText("4.2");
  await expect(page.locator(card).first().getByRole("button")).toBeDisabled();

  await page.getByLabel("Product category").selectOption("electronics");
  await expect(page.locator(card)).toHaveCount(6);
  await expect(page.locator(banner)).toHaveCount(0);
  await expect(page.getByText("All 6 products displayed.")).toBeVisible();
  await page.getByRole("button", { name: "Clear filter" }).click();
  await expect(page.locator(card)).toHaveCount(12);

  // Scroll near the sentinel without clicking: IntersectionObserver loads each batch.
  await page.getByRole("button", { name: "Continue loading products" }).scrollIntoViewIfNeeded();
  await expect(page.locator(card)).toHaveCount(16);
  await page.getByRole("button", { name: "Continue loading products" }).scrollIntoViewIfNeeded();
  await expect(page.locator(card)).toHaveCount(20);
  await expect(page.getByText("All 20 products displayed.")).toBeVisible();
  await expect(page.locator(banner)).toHaveCount(1);
  const ids = await page.locator(card).evaluateAll((nodes) => nodes.map((node) => node.getAttribute("data-product-id")));
  expect(new Set(ids).size).toBe(20);
});

test("banner moves after the correct product row on viewport resize", async ({ page }) => {
  await mockCatalog(page);
  await page.goto("/");
  const grid = page.getByTestId("product-grid");
  const beforeBanner = page.locator(banner).locator("xpath=preceding-sibling::*[@data-product-id]");
  for (const [width, columns] of [[1280, 4], [900, 3], [600, 2], [390, 1]]) {
    await page.setViewportSize({ width, height: 720 });
    await expect(beforeBanner).toHaveCount(2 * columns);
    await expect.poll(() => grid.evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(" ").length)).toBe(columns);
    const gridBox = await grid.boundingBox();
    const bannerBox = await page.locator(banner).boundingBox();
    expect(Math.abs(gridBox!.width - bannerBox!.width)).toBeLessThan(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBeTruthy();
  }
});

test("loading, upstream error, retry, and empty catalog", async ({ page }) => {
  let attempts = 0;
  await page.route(API, async (route) => {
    attempts += 1;
    await new Promise((resolve) => setTimeout(resolve, 450));
    if (attempts === 1) {
      await route.fulfill({ status: 503, headers: { "access-control-allow-origin": "*" } });
    } else {
      await route.fulfill({ json: [], headers: { "access-control-allow-origin": "*" } });
    }
  });
  await page.goto("/");
  await expect(page.getByText("Loading products…")).toBeVisible();
  await expect(page.getByRole("main").getByRole("alert")).toContainText("HTTP 503");
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.getByRole("heading", { name: "No products found" })).toBeVisible();
  await expect(page.getByText("Showing 0 of 0 products")).toBeVisible();
});

test("manual load button works when IntersectionObserver is unavailable", async ({ page }) => {
  await page.addInitScript(() => { Object.defineProperty(window, "IntersectionObserver", { value: undefined }); });
  await mockCatalog(page);
  await page.goto("/");
  await expect(page.locator(card)).toHaveCount(12);
  await page.getByRole("button", { name: "Continue loading products" }).click();
  await expect(page.locator(card)).toHaveCount(16);
  await page.getByRole("button", { name: "Continue loading products" }).click();
  await expect(page.locator(card)).toHaveCount(20);
});
