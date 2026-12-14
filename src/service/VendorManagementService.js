import { apiGet, apiPatch, apiPost } from "../api/apiManager";

const directory = "/vendor/admin/directory";

function query(filters) {
  return new URLSearchParams(
    Object.entries(filters).filter(([, value]) => value != null && value !== ""),
  );
}

export async function listSellers(filters, signal) {
  const { data } = await apiGet({ path: `${directory}?${query(filters)}`, signal });
  if (!Array.isArray(data?.sellers) || !Number.isSafeInteger(data.total)) throw new Error("The seller list response was incomplete.");
  return data;
}

export async function getSeller(id, page, signal) {
  const { data } = await apiGet({ path: `${directory}/${id}?${query({ page, limit: 8 })}`, signal });
  if (Number(data?.id) !== id || !Array.isArray(data.listings)) throw new Error("The seller details response was incomplete.");
  return data;
}

export async function editSeller(id, contact) {
  await apiPatch({ path: `${directory}/${id}`, requestBody: contact });
}

export async function updateSellerStatus(id, status) {
  const { data } = await apiPost({
    path: "/vendor/status/update",
    requestBody: { vendor_id: id, status },
  });
  if (data.status !== 200) throw new Error(data.message || "Could not update seller status.");
}

export async function importSellers(rows) {
  const { data } = await apiPost({ path: `${directory}/import`, requestBody: { rows } });
  return data.results;
}

export async function exportSellers(filters, ids) {
  const { data } = await apiGet({
    path: `${directory}/export?${query({ ...filters, ids: ids.join(",") })}`,
    responseType: "blob",
  });
  return data;
}

export function sellerError(error, fallback) {
  const message = error.response?.data?.message;
  return Array.isArray(message) ? message.join(". ") : message || fallback;
}
