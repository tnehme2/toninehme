import { test } from "node:test";
import assert from "node:assert/strict";
import { buildGridItems } from "../../lib/grid";
import type { RichContentConfig } from "../../components/rich-content/registry";
import { fixtureProducts as products } from "../fixtures";

const config = (afterRow: number, id = "test-banner"): RichContentConfig => ({
  id,
  type: "promotion",
  afterRow,
  props: { title: "Discover", description: "More products" }
});

function position(columns: number, row: number, visible = 12, total = 20) {
  return buildGridItems(products.slice(0, visible), columns, total, [config(row)])
    .findIndex((item) => item.kind === "rich");
}

test("desktop: row 2 means after 8 products", () => assert.equal(position(4, 2), 8));
test("tablet: row 2 means after 6 products", () => assert.equal(position(3, 2), 6));
test("small screen: row 2 means after 4 products", () => assert.equal(position(2, 2), 4));
test("mobile: row 2 means after 2 products", () => assert.equal(position(1, 2), 2));
test("configuration alone moves the banner", () => assert.equal(position(4, 1), 4));
test("wait until the configured row is loaded", () => {
  assert.equal(position(4, 3, 8), -1);
  assert.equal(position(4, 3, 12), 12);
});
test("hide the banner if the filtered results end at or before the boundary", () => {
  assert.equal(position(4, 2, 6, 6), -1);
  assert.equal(position(4, 2, 8, 8), -1);
});
test("visible products stay in order and appear exactly once", () => {
  const items = buildGridItems(products, 4, 20, [config(2), config(3, "another")]);
  assert.deepEqual(items.flatMap((item) => item.kind === "product" ? [item.product.id] : []), products.map((p) => p.id));
  assert.equal(items.filter((item) => item.kind === "rich").length, 2);
});
test("duplicate IDs and invalid row positions are ignored", () => {
  const items = buildGridItems(products, 4, 20, [config(0), config(1, "valid"), config(2, "valid"), config(1.5, "decimal")]);
  assert.equal(items.filter((item) => item.kind === "rich").length, 1);
});
