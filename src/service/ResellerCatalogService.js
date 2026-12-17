import { apiGet } from "../api/apiManager";
import ImageService from "./ImageService";

export default class ResellerCatalogService {
  static async getVendors() {
    const response = await apiGet({
      path: "/wholesale/central/reseller-catalog/vendors",
    });
    return Array.isArray(response.data) ? response.data : [];
  }

  static async getProducts({
    page = 1,
    limit = 10,
    vendorId = "",
    search = "",
  } = {}) {
    const params = new URLSearchParams({
      page: String(page),
      limit: String(limit),
    });
    if (vendorId) params.set("vendorId", String(vendorId));
    if (search.trim()) params.set("search", search.trim());

    const response = await apiGet({
      path: `/wholesale/central/reseller-catalog?${params.toString()}`,
    });
    const data = response.data || {};
    return {
      ...response,
      data: {
        ...data,
        items: Array.isArray(data.items)
          ? data.items.map((item) => ({
              ...item,
              image: ImageService.getImage({ name: item.image, type: "brand" }),
            }))
          : [],
      },
    };
  }
}
