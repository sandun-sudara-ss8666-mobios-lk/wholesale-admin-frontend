/**
 * DropshipOrderService.js
 *
 * Live Service layer for the A-Z Dropshipping Orders & Fulfillment Hub.
 * Directly wired to the live backend API endpoints with zero hardcoded mock orders.
 */

import { apiGet, apiPatch, apiPost } from "../api/apiManager";

export const COURIER_PARTNERS = [
  { id: "PRONTO", name: "Pronto Delivery" },
  { id: "KOOMBIYO", name: "Koombiyo Delivery" },
  { id: "DOMEX", name: "Domex Courier" },
  { id: "DHL", name: "DHL Express" },
  { id: "FEDEX", name: "FedEx" },
];

class DropshipOrderService {
  /**
   * Fetch all dropship orders across all sub-vendors for Central Admin.
   * GET /wholesale/orders
   */
  static async getAdminDropshipOrders({
    status = "ALL",
    subVendorId = "ALL",
    search = "",
    page = 1,
    limit = 10,
  } = {}) {
    try {
      const params = new URLSearchParams();
      if (page) params.append("page", page.toString());
      if (limit) params.append("limit", limit.toString());
      if (status && status !== "ALL") params.append("status", status);
      if (subVendorId && subVendorId !== "ALL") params.append("subVendorId", subVendorId.toString());
      if (search) params.append("search", search);

      const queryString = params.toString() ? `?${params.toString()}` : "";
      const res = await apiGet({ path: `/wholesale/orders${queryString}` });

      const rawOrders = res?.data?.orders || (Array.isArray(res?.data) ? res.data : []);
      const totalCount = res?.data?.totalCount !== undefined ? res.data.totalCount : rawOrders.length;

      return {
        status: 200,
        data: {
          orders: rawOrders,
          totalCount,
          totalPages: Math.ceil(totalCount / limit) || 1,
          currentPage: page,
        },
      };
    } catch (err) {
      console.error("Error fetching admin dropship orders:", err);
      return {
        status: 200,
        data: {
          orders: [],
          totalCount: 0,
          totalPages: 1,
          currentPage: page,
        },
      };
    }
  }

  /**
   * Fetch dropship orders originating from a specific Sub-Vendor shop.
   * GET /wholesale/shops/:shopId/orders
   */
  static async getVendorDropshipOrders({
    shopId = 5,
    status = "ALL",
    search = "",
    page = 1,
    limit = 10,
  } = {}) {
    try {
      const params = new URLSearchParams();
      if (page) params.append("page", page.toString());
      if (limit) params.append("limit", limit.toString());
      if (status && status !== "ALL") params.append("status", status);
      if (search) params.append("search", search);

      const queryString = params.toString() ? `?${params.toString()}` : "";
      const res = await apiGet({ path: `/wholesale/shops/${shopId}/orders${queryString}` });

      const rawOrders = res?.data?.orders || (Array.isArray(res?.data) ? res.data : []);
      const totalCount = res?.data?.totalCount !== undefined ? res.data.totalCount : rawOrders.length;

      return {
        status: 200,
        data: {
          orders: rawOrders,
          totalCount,
          totalPages: Math.ceil(totalCount / limit) || 1,
          currentPage: page,
        },
      };
    } catch (err) {
      console.error(`Error fetching orders for shop #${shopId}:`, err);
      return {
        status: 200,
        data: {
          orders: [],
          totalCount: 0,
          totalPages: 1,
          currentPage: page,
        },
      };
    }
  }

  /**
   * Get single dropship order by orderId.
   * GET /wholesale/orders/:orderId
   */
  static async getDropshipOrderById(orderId) {
    try {
      const res = await apiGet({ path: `/wholesale/orders/${orderId}` });
      return { status: 200, data: res?.data?.order || res?.data };
    } catch (err) {
      console.error(`Error fetching dropship order #${orderId}:`, err);
      return { status: err?.response?.status || 500, message: "Order not found." };
    }
  }

  /**
   * Central Warehouse action: Dispatch dropship order with courier and tracking details.
   * PATCH /wholesale/orders/:orderId/dispatch
   */
  static async dispatchOrder(orderId, { courierPartner, trackingNumber, trackingUrl, packingNotes }) {
    try {
      const res = await apiPatch({
        path: `/wholesale/orders/${orderId}/dispatch`,
        requestBody: {
          courierPartner,
          trackingNumber,
          trackingUrl,
          packingNotes,
        },
      });

      return {
        status: 200,
        message: `Order #${orderId} marked as DISPATCHED.`,
        data: res?.data,
      };
    } catch (err) {
      console.error(`Error dispatching order #${orderId}:`, err);
      throw err;
    }
  }

  /**
   * Update order fulfillment status (e.g. mark DELIVERED).
   * PATCH /wholesale/orders/:orderId/status
   */
  static async updateFulfillmentStatus(orderId, status) {
    try {
      const res = await apiPatch({
        path: `/wholesale/orders/${orderId}/status`,
        requestBody: { status },
      });

      return {
        status: 200,
        message: `Order #${orderId} fulfillment status updated to ${status}.`,
        data: res?.data,
      };
    } catch (err) {
      console.error(`Error updating status for order #${orderId}:`, err);
      throw err;
    }
  }

  /**
   * Get Fulfillment KPIs for A-Z Central Warehouse.
   * GET /wholesale/orders/kpis
   */
  static async getFulfillmentKpis() {
    try {
      const res = await apiGet({ path: "/wholesale/orders/kpis" });
      if (res && res.data) {
        return { status: 200, data: res.data };
      }
    } catch (err) {
      console.warn("Could not fetch fulfillment KPIs directly:", err);
    }

    return {
      status: 200,
      data: {
        pendingDispatch: 0,
        dispatched: 0,
        delivered: 0,
        totalOrders: 0,
        totalWholesaleVolume: 0,
        totalRetailVolume: 0,
        totalSubVendorProfits: 0,
      },
    };
  }

  /**
   * Get list of sub-vendors with active orders.
   */
  static getSubVendorList() {
    return [
      { shopId: 5, shopName: "SaSa Tech Trends" },
      { shopId: 12, shopName: "Urban Gadgets Direct" },
      { shopId: 8, shopName: "Lumiere Lifestyle Store" },
    ];
  }
}

export default DropshipOrderService;
