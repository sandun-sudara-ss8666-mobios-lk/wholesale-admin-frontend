import { apiGet } from "../api/apiManager";

export async function getSmsCreditDashboard(signal) {
  const response = await apiGet({ path: "/sms-credits/dashboard", signal });
  return response.data?.data ?? response.data;
}

export async function getSmsCreditLedger(signal) {
  const response = await apiGet({ path: "/sms-credits/ledger", signal });
  return response.data?.data ?? response.data;
}
