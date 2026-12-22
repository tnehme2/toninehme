import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { parseProducts } from "../lib/productService.ts";
import { filterProducts, getCategories, nextVisibleCount } from "../lib/catalog.ts";
import { buildGridItems } from "../lib/gridLayout.ts";

const products = JSON.parse(readFileSync(new URL("../public/fixtures/products.json", import.meta.url), "utf8"));
const config = { id: "promotion", type: "promotionalBanner", afterRow: 2, props: { title: "Promotion", description: "Demo" } };
const insertionIndex = items => items.findIndex(item => item.kind === "rich");

test("API data validates and duplicate IDs are removed in original order", () => {
  assert.deepEqual(parseProducts([...products, products[0]]), products);
  assert.deepEqual(parseProducts([]), []);
});

test("malformed API products fail rather than render invalid data", () => {
  assert.throws(() => parseProducts({ products }), /unexpected response/);
  assert.throws(() => parseProducts([{ ...products[0], price: NaN }]), /unexpected response/);
  assert.throws(() => parseProducts([{ ...products[0], rating: { rate: 7, count: 0 } }]), /unexpected response/);
});

test("categories are derived and filters match only the selected category", () => {
  assert.equal(getCategories(products).length, 4);
  assert.equal(filterProducts(products, null).length, 20);
  assert.equal(filterProducts(products, "electronics").length, 5);
  assert.deepEqual(filterProducts(products, "unknown"), []);
});

test("progressive display caps at the matching total", () => {
  assert.equal(nextVisibleCount(12, 20), 16);
  assert.equal(nextVisibleCount(16, 19), 19);
  assert.equal(nextVisibleCount(19, 19), 19);
});

test("banner follows visual row two for desktop, tablet and mobile", () => {
  for (const columns of [4, 3, 2]) {
    const items = buildGridItems(products.slice(0, 12), 20, columns, [config]);
    assert.equal(insertionIndex(items), columns * 2);
    assert.equal(items.filter(i => i.kind === "product").length, 12);
    assert.equal(items.filter(i => i.kind === "rich").length, 1);
  }
});

test("changing afterRow moves banner without changing grid code", () => {
  assert.equal(insertionIndex(buildGridItems(products, 20, 4, [{ ...config, afterRow: 1 }])), 4);
  assert.equal(insertionIndex(buildGridItems(products, 20, 4, [{ ...config, afterRow: 3 }])), 12);
});

test("banner waits for complete row and hides when no subsequent matching products", () => {
  assert.equal(insertionIndex(buildGridItems(products.slice(0, 7), 20, 4, [config])), -1);
  assert.equal(insertionIndex(buildGridItems(products.slice(0, 8), 20, 4, [config])), 8);
  assert.equal(insertionIndex(buildGridItems(products.slice(0, 8), 8, 4, [config])), -1);
  assert.equal(insertionIndex(buildGridItems(products.slice(0, 5), 5, 2, [config])), 4);
  assert.equal(insertionIndex(buildGridItems([], 0, 4, [config])), -1);
});

test("multiple valid components retain order; invalid rows are ignored", () => {
  const items = buildGridItems(products, 20, 4, [
    config, { ...config, id: "second" }, { ...config, id: "invalid", afterRow: 0 },
  ]);
  assert.deepEqual(items.filter(i => i.kind === "rich").map(i => i.config.id), ["promotion", "second"]);
});
