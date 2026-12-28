import assert from "node:assert/strict";
import test from "node:test";
import { formatPortalUnitsSold } from "../src/utils/catalogSales.js";

test("master catalogue sales use the A2Z total regardless of listing status or shop sales", () => {
  for (const listing of [{}, { listingId: "draft" }, { listingId: "live", published: true }]) {
    const item = { ...listing, portalUnitsSold: 1250, shopUnitsSold: 12, shopCount: 30, stock: 450 };
    assert.equal(formatPortalUnitsSold(item), "1,250");
  }
});

test("missing or invalid portal totals display zero regardless of shop quantities", () => {
  assert.equal(formatPortalUnitsSold({}), "0");
  assert.equal(formatPortalUnitsSold({ portalUnitsSold: "1234" }), "1,234");
  for (const portalUnitsSold of [0, "0", null, undefined, "", "bad", -1, 1.5]) {
    assert.equal(formatPortalUnitsSold({ portalUnitsSold, shopUnitsSold: 14 }), "0");
  }
});
