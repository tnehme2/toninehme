import { test } from "node:test";
import assert from "node:assert/strict";
import { ALL_CATEGORIES, filterProducts, getCategories, nextVisibleCount, parseProducts } from "../../lib/products";
import { fixtureProducts as products } from "../fixtures";

test("deduplicate products from the API without changing order", () => {
  assert.deepEqual(parseProducts([...products, products[0]]), products);
});
test("valid empty array is an empty catalog", () => assert.deepEqual(parseProducts([]), []));
test("reject malformed API data", () => {
  assert.throws(() => parseProducts({ error: "bad response" }), /unexpected product data/);
  assert.throws(() => parseProducts([{ ...products[0], rating: { rate: 7, count: 1 } }]), /unexpected product data/);
});
test("derive unique categories from the validated data", () => {
  assert.deepEqual(getCategories(products), ["clothing", "electronics", "jewelery"]);
});
test("apply and clear category filter", () => {
  assert.equal(filterProducts(products, "electronics").length, 6);
  assert.equal(filterProducts(products, ALL_CATEGORIES).length, 20);
  assert.equal(filterProducts(products, "missing").length, 0);
});
test("batch count stops at total, never overshoots", () => {
  assert.equal(nextVisibleCount(12, 20), 16);
  assert.equal(nextVisibleCount(16, 19), 19);
  assert.equal(nextVisibleCount(19, 19), 19);
});
