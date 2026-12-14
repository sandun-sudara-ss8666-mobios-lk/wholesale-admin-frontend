export const sellerStatuses = { ACTIVE: "Active", INACTIVE: "Inactive", SUSPENDED: "Suspended" };
export const catalogueStatuses = { PUBLISHED: "Published", DRAFT: "Draft", EMPTY: "No listings" };
export const sellerCount = new Intl.NumberFormat("en-LK");

const dateTime = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Colombo", dateStyle: "medium", timeStyle: "short",
});
const dateOnly = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Colombo", dateStyle: "medium",
});

export function sellerDate(value, includeTime = true) {
  if (!value || !Number.isFinite(Date.parse(value))) return "—";
  return (includeTime ? dateTime : dateOnly).format(new Date(value));
}

export function sellerName(seller) {
  return [seller.firstName, seller.lastName].filter(Boolean).join(" ") || `Seller #${seller.id}`;
}

export function sellerDetailsPath(id) {
  return `/vendors/vendors-list/${id}/details/shop-overview`;
}

export function sellerWhatsApp(phone) {
  const digits = phone?.replace(/\D/g, "");
  const international = digits?.startsWith("0") ? `94${digits.slice(1)}` : digits;
  return /^\d{8,15}$/.test(international) ? `https://wa.me/${international}` : null;
}

export function downloadSellerFile(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
