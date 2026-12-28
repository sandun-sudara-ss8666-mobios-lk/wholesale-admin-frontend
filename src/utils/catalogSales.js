const units = new Intl.NumberFormat("en-US");

// Both catalogue views use the portal total, even for a product already in the shop.
export function formatPortalUnitsSold({ portalUnitsSold }) {
  const value = typeof portalUnitsSold === "string" && /^\d+$/.test(portalUnitsSold)
    ? Number(portalUnitsSold)
    : portalUnitsSold;
  return Number.isSafeInteger(value) && value > 0 ? units.format(value) : "0";
}
