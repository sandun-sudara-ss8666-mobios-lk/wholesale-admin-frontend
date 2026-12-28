import { apiGet, apiPatch, apiPost } from "../api/apiManager";

export async function reportError(error) {
  let body = error.response?.data;
  if (body instanceof Blob) {
    try {
      body = JSON.parse(await body.text());
    } catch {
      body = undefined;
    }
  }
  const message = body?.message ?? body?.error?.message ?? error.message;
  return Array.isArray(message)
    ? message.join(". ")
    : message || "The report request failed.";
}

export async function listReports(signal) {
  const { data } = await apiGet({ path: "/reports/catalogue", signal });
  if (!Array.isArray(data))
    throw new Error("The report catalogue response was incomplete.");
  return data;
}

export async function previewReport(requestBody, signal) {
  const { data } = await apiPost({
    path: "/reports/preview",
    requestBody,
    signal,
  });
  if (
    data?.report_id !== requestBody.report_id ||
    data.page !== requestBody.page ||
    data.limit !== requestBody.limit ||
    !Array.isArray(data.summary) ||
    !Array.isArray(data.rows) ||
    !Number.isSafeInteger(data.total) ||
    data.total < 0
  ) {
    throw new Error("The report preview response was incomplete.");
  }
  return data;
}

export async function exportReport(requestBody, signal) {
  const { data } = await apiPost({
    path: "/reports/export",
    requestBody,
    responseType: "blob",
    signal,
  });
  const signature =
    data instanceof Blob &&
    new Uint8Array(await data.slice(0, 4).arrayBuffer());
  if (!signature || signature.join(",") !== "80,75,3,4")
    throw new Error("The server did not return an Excel workbook.");
  return data;
}

export async function getReportOrder(id, signal) {
  const { data } = await apiGet({ path: `/reports/orders/${id}`, signal });
  if (Number(data?.id) !== id || !Array.isArray(data.items))
    throw new Error("The order details response was incomplete.");
  return data;
}

export async function getProductReportDetail(requestBody, signal) {
  let data;
  try {
    ({ data } = await apiPost({
      path: "/reports/products/detail",
      requestBody,
      signal,
    }));
  } catch (error) {
    if (error.response?.status === 404)
      throw new Error("Order counts and customer details are unavailable.");
    throw error;
  }
  if (data?.product_key !== requestBody.product_key || !Array.isArray(data.orders))
    throw new Error("The product detail response was incomplete.");
  return data;
}

export async function listReportShops(signal) {
  const shops = new Map();
  let pages = 1;
  for (let page = 1; page <= pages; page += 1) {
    const { data } = await apiPost({
      path: "/shop/list",
      requestBody: { page, limit: 200 },
      signal,
    });
    const result = data?.data;
    if (
      !Array.isArray(result?.data) ||
      !Number.isSafeInteger(result.totalPages)
    )
      throw new Error("The shop list response was incomplete.");
    pages = result.totalPages;
    for (const item of result.data) {
      const id = Number(item.id);
      if (Number.isSafeInteger(id) && id > 0 && typeof item.name === "string")
        shops.set(id, { id, name: item.name });
    }
  }
  return [...shops.values()].sort((a, b) => a.name.localeCompare(b.name));
}

export function writeReport(path, requestBody, method) {
  return (method === "PATCH" ? apiPatch : apiPost)({ path, requestBody });
}
