import { useEffect, useState } from "react";
import { reportError } from "../../service/ReportCatalogueService";

export const statuses = {
  PENDING: "Awaiting confirmation",
  CONFIRMED: "Confirmed",
  PROCESSING: "Processing",
  DISPATCHED: "Dispatched",
  DELIVERED: "Delivered",
  RETURNED: "Returned",
  FAILED_TO_DELIVER: "Failed delivery",
  CANCELED: "Cancelled",
};
const allowed = {
  dispatch: ["CONFIRMED", "PROCESSING", "DISPATCHED", "FAILED_TO_DELIVER"],
  confirmation: ["PENDING", "CONFIRMED", "CANCELED"],
  returns: ["CANCELED", "FAILED_TO_DELIVER", "RETURNED"],
  financial: ["DELIVERED", "RETURNED", "FAILED_TO_DELIVER"],
  sales: ["DELIVERED", "RETURNED"],
  profit: ["DELIVERED", "RETURNED"],
  inventory: [],
  audit: [],
  settlement: [],
  payout: [],
};
export const emptyFilters = {
  start: "",
  end: "",
  shop: "",
  status: "",
  product: "",
  currency: "",
  search: "",
  flag: "",
};

export function currentMonthInColombo(now = new Date()) {
  const { year, month } = Object.fromEntries(
    new Intl.DateTimeFormat("en", {
      timeZone: "Asia/Colombo",
      year: "numeric",
      month: "2-digit",
    })
      .formatToParts(now)
      .filter(({ type }) => type !== "literal")
      .map(({ type, value }) => [type, value]),
  );
  const lastDay = new Date(Date.UTC(Number(year), Number(month), 0)).getUTCDate();
  return { start: `${year}-${month}-01`, end: `${year}-${month}-${lastDay}` };
}

export function reportFields({ type, role }) {
  const options = allowed[type] ?? Object.keys(statuses);
  return {
    options,
    shop: role === "main" && type !== "inventory",
    sku: type === "inventory" || options.length > 0,
    currency: type !== "inventory",
  };
}

export function reportBody(report, filters, page, limit) {
  const fields = reportFields(report);
  const result = { report_id: report.id, page, limit };
  if (filters.start && filters.end && filters.start > filters.end)
    throw new Error("End date must be on or after the start date.");
  if (filters.start) result.date_from = filters.start;
  if (filters.end) result.date_to = filters.end;
  if (fields.shop && filters.shop) {
    const id = Number(filters.shop);
    if (!Number.isSafeInteger(id) || id < 1)
      throw new Error("Choose a valid shop ID.");
    result.shop_id = id;
  }
  if (fields.currency && filters.currency.trim()) {
    const code = filters.currency.trim().toUpperCase();
    if (!/^[A-Z]{3}$/.test(code))
      throw new Error("Enter a three-letter currency code.");
    result.currency = code;
  }
  if (fields.options.includes(filters.status)) result.status = filters.status;
  if (fields.sku && filters.product.trim()) result.sku = filters.product.trim();
  if (filters.search.trim()) result.search = filters.search.trim();
  return result;
}

const money = new Intl.NumberFormat("en-LK", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const number = new Intl.NumberFormat("en-LK");
const datetime = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "short",
  timeStyle: "short",
  timeZone: "Asia/Colombo",
});
export function format(value, type, currency = "LKR") {
  if (value == null || value === "-" || value === "") return "—";
  if (type === "money") return `${currency} ${money.format(value)}`;
  if (type === "number") return number.format(value);
  if (type === "percent") return `${(100 * value).toFixed(1)}%`;
  if (type === "status") return statuses[value] ?? value;
  if (["date", "time"].includes(type) && /^\d{4}-\d\d-\d\d$/.test(value))
    return value.split("-").reverse().join("/");
  if (
    type === "time" &&
    /^\d{4}-\d\d-\d\dT/.test(value) &&
    Number.isFinite(Date.parse(value))
  )
    return datetime.format(new Date(value));
  return String(value);
}

export function useReportQuery(key, fetchData) {
  const [result, setResult] = useState(null);
  useEffect(() => {
    if (!key) return;
    const controller = new AbortController();
    fetchData(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setResult({ key, data });
      })
      .catch(async (error) => {
        if (controller.signal.aborted) return;
        const message = await reportError(error);
        if (!controller.signal.aborted) setResult({ key, error: message });
      });
    return () => controller.abort();
  }, [key, fetchData]);
  return key && result?.key === key ? result : { loading: Boolean(key) };
}
