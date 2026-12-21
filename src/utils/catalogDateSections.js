import dayjs from "dayjs";

export const CATALOG_LISTING_STATUS = {
  PUBLISHED: "PUBLISHED",
  DRAFT: "DRAFT",
  NOT_ADDED: "NOT_ADDED",
};

/**
 * Resolves a sub-vendor's listing status for a central catalog product:
 * - PUBLISHED: live in the sub-vendor's store
 * - DRAFT: saved/edited in the sub-vendor's store but unpublished
 * - NOT_ADDED: newly added by main vendor and not yet drafted or published
 */
export function getCatalogListingStatus(item) {
  if (item?.published) {
    return CATALOG_LISTING_STATUS.PUBLISHED;
  }
  if (item?.listingId !== null && item?.listingId !== undefined && item?.listingId !== "") {
    return CATALOG_LISTING_STATUS.DRAFT;
  }
  return CATALOG_LISTING_STATUS.NOT_ADDED;
}

/**
 * Extracts the timestamp when the main vendor added the product to the central catalog.
 */
export function getCatalogItemAddedAt(item) {
  return item?.createdAt ?? item?.created_at ?? null;
}

/**
 * Extracts the timestamp when the catalog product was last updated, falling back
 * to its creation timestamp when older records do not carry an update date.
 */
export function getCatalogItemUpdatedAt(item) {
  return item?.updatedAt ?? item?.updated_at ?? item?.createdAt ?? item?.created_at ?? null;
}

/**
 * Formats a product's added time for card metadata (e.g. "10:30 AM").
 */
export function formatAddedTime(value) {
  if (!value) return "";
  const parsed = dayjs(value);
  return parsed.isValid() ? parsed.format("h:mm A") : "";
}

/**
 * Formats a catalog product date for cards and list tables (e.g. "Dec 21, 2026").
 */
export function formatCatalogDate(value, fallback = "") {
  if (!value) return fallback;
  const parsed = dayjs(value);
  return parsed.isValid() ? parsed.format("MMM D, YYYY") : fallback;
}

/**
 * Formats a full catalog date-and-time timestamp for tooltips.
 */
export function formatCatalogFullTimestamp(value, fallback = "Date unavailable") {
  if (!value) return fallback;
  const parsed = dayjs(value);
  return parsed.isValid() ? parsed.format("MMM D, YYYY [at] h:mm A") : fallback;
}

/**
 * Formats a product's full added date and time for tooltips.
 */
export function formatAddedFullTimestamp(value) {
  return formatCatalogFullTimestamp(value, "Added date unavailable");
}

/**
 * Formats a product's full updated date and time for tooltips.
 */
export function formatUpdatedFullTimestamp(value) {
  return formatCatalogFullTimestamp(value, "Updated date unavailable");
}

/**
 * Builds human-readable section labels for a local calendar day relative to `referenceDate`.
 */
function describeDateSection(dayStart, referenceDayStart) {
  const diffDays = referenceDayStart.diff(dayStart, "day");
  const fullDate = dayStart.format("MMM D, YYYY");
  const weekday = dayStart.format("dddd");

  if (diffDays === 0) {
    return {
      title: "Today",
      shortLabel: "Today",
      subtitle: `${weekday}, ${fullDate}`,
      isToday: true,
      isYesterday: false,
    };
  }

  if (diffDays === 1) {
    return {
      title: "Yesterday",
      shortLabel: "Yesterday",
      subtitle: `${weekday}, ${fullDate}`,
      isToday: false,
      isYesterday: true,
    };
  }

  return {
    title: fullDate,
    shortLabel: dayStart.year() === referenceDayStart.year() ? dayStart.format("MMM D") : fullDate,
    subtitle: weekday,
    isToday: false,
    isYesterday: false,
  };
}

/**
 * Groups central catalog products into date-based sections ordered newest-first
 * by the date they were added by the main vendor.
 */
export function groupCatalogProductsByDate(products = [], referenceNow = new Date()) {
  if (!Array.isArray(products) || products.length === 0) {
    return [];
  }

  const referenceDayStart = dayjs(referenceNow).startOf("day");
  const groupsMap = new Map();

  products.forEach((item, index) => {
    const rawDate = getCatalogItemAddedAt(item);
    const parsed = rawDate ? dayjs(rawDate) : null;
    const isValidDate = Boolean(parsed && parsed.isValid());

    const key = isValidDate ? parsed.format("YYYY-MM-DD") : "unknown";

    if (!groupsMap.has(key)) {
      const meta = isValidDate
        ? describeDateSection(parsed.startOf("day"), referenceDayStart)
        : {
            title: "Earlier Additions",
            shortLabel: "Earlier",
            subtitle: "Added date unavailable",
            isToday: false,
            isYesterday: false,
          };

      groupsMap.set(key, {
        key,
        ...meta,
        sortValue: isValidDate ? parsed.startOf("day").valueOf() : Number.NEGATIVE_INFINITY,
        entries: [],
      });
    }

    groupsMap.get(key).entries.push({
      item,
      index,
      timestamp: isValidDate ? parsed.valueOf() : Number.NEGATIVE_INFINITY,
    });
  });

  return Array.from(groupsMap.values())
    .sort((a, b) => b.sortValue - a.sortValue)
    .map(({ entries, key, title, shortLabel, subtitle, isToday, isYesterday }) => {
      const items = entries
        .sort((a, b) => {
          if (b.timestamp !== a.timestamp) return b.timestamp - a.timestamp;
          return a.index - b.index;
        })
        .map((entry) => entry.item);

      return {
        key,
        title,
        shortLabel,
        subtitle,
        isToday,
        isYesterday,
        items,
        totalCount: items.length,
        newCount: items.filter((item) => item.isNew === true).length,
        notAddedCount: items.filter(
          (item) => getCatalogListingStatus(item) === CATALOG_LISTING_STATUS.NOT_ADDED
        ).length,
        draftCount: items.filter(
          (item) => getCatalogListingStatus(item) === CATALOG_LISTING_STATUS.DRAFT
        ).length,
        publishedCount: items.filter(
          (item) => getCatalogListingStatus(item) === CATALOG_LISTING_STATUS.PUBLISHED
        ).length,
      };
    });
}
