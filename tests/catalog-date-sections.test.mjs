import assert from "node:assert/strict";
import test from "node:test";
import dayjs from "dayjs";
import {
  formatAddedFullTimestamp,
  formatCatalogDate,
  formatUpdatedFullTimestamp,
  getCatalogItemUpdatedAt,
} from "../src/utils/catalogDateSections.js";

test("getCatalogItemUpdatedAt prefers updatedAt and falls back to createdAt", () => {
  assert.equal(
    getCatalogItemUpdatedAt({
      createdAt: "2026-12-01T08:00:00Z",
      updatedAt: "2026-12-20T14:30:00Z",
    }),
    "2026-12-20T14:30:00Z"
  );

  assert.equal(
    getCatalogItemUpdatedAt({
      created_at: "2026-12-01T08:00:00Z",
      updated_at: "2026-12-19T11:15:00Z",
    }),
    "2026-12-19T11:15:00Z"
  );

  assert.equal(
    getCatalogItemUpdatedAt({
      createdAt: "2026-12-01T08:00:00Z",
      updatedAt: null,
    }),
    "2026-12-01T08:00:00Z"
  );

  assert.equal(getCatalogItemUpdatedAt({}), null);
  assert.equal(getCatalogItemUpdatedAt(null), null);
});

test("formatCatalogDate and timestamp helpers handle valid, missing, and invalid dates", () => {
  const sample = "2026-12-21T05:00:00Z";
  assert.equal(formatCatalogDate(sample), dayjs(sample).format("MMM D, YYYY"));
  assert.equal(formatCatalogDate(null, "—"), "—");
  assert.equal(formatCatalogDate("not-a-date", "—"), "—");

  assert.equal(
    formatUpdatedFullTimestamp(sample),
    dayjs(sample).format("MMM D, YYYY [at] h:mm A")
  );
  assert.equal(formatUpdatedFullTimestamp(null), "Updated date unavailable");
  assert.equal(formatUpdatedFullTimestamp("invalid"), "Updated date unavailable");
  assert.equal(formatAddedFullTimestamp(null), "Added date unavailable");
});
