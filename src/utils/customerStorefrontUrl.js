const SHOP_SLUG_PATTERN = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i;

const getCustomerBaseUrl = () => {
  const configuredUrl = import.meta.env.VITE_CUSTOMER_URL?.trim();
  if (!configuredUrl) return null;

  try {
    const url = new URL(configuredUrl);
    return url.protocol === "http:" || url.protocol === "https:" ? url : null;
  } catch {
    return null;
  }
};

export const buildCustomerStorefrontUrl = (shopSlug, path = "") => {
  const slug = String(shopSlug || "").trim();
  const baseUrl = getCustomerBaseUrl();
  if (!baseUrl || !SHOP_SLUG_PATTERN.test(slug)) return "";

  baseUrl.hostname = `${slug}.${baseUrl.hostname}`;
  baseUrl.pathname = path ? `/${String(path).replace(/^\/+/, "")}` : "/";
  baseUrl.search = "";
  baseUrl.hash = "";
  return baseUrl.toString();
};
