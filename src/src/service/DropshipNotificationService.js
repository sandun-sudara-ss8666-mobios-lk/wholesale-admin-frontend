/**
 * DropshipNotificationService.js
 *
 * Real-time event and notification service for the A-Z Dropshipping Platform.
 * Supports:
 * - BR-02: Sub-Vendor alerts when A-Z Shop adds new products to the Central Catalog.
 * - BR-06: Admin alerts when sub-vendors publish catalog products to their storefronts.
 * - Live backend integration via /wholesale/notifications.
 * - Pub/Sub subscription stream for instant reactive UI updates in Header and views.
 */

import WholesaleCatalogService from "./WholesaleCatalogService";

const STORAGE_KEY = "az_dropship_notifications_v1";

class DropshipNotificationService {
  constructor() {
    this.listeners = new Set();
    this.syncFromBackend();
  }

  /**
   * Fetch live notifications from the backend API.
   */
  async syncFromBackend() {
    try {
      const backendItems = await WholesaleCatalogService.getNotifications();
      if (Array.isArray(backendItems) && backendItems.length > 0) {
        const normalized = backendItems.map((item) => {
          const isPublished = item.kind === "published" || item.type === "SUBVENDOR_PUBLISHED";
          const data = item.data || item.metadata || {};
          return {
            id: item.id || `notif-${Date.now()}`,
            targetRole: isPublished ? "Admin" : "Vendor",
            type: isPublished ? "SUBVENDOR_PUBLISHED" : "CATALOG_NEW_PRODUCT",
            title: isPublished ? "Sub-Vendor Published Catalog Item" : "New Master Catalog Product Added",
            message: isPublished
              ? `${data.shopName || "Sub-Vendor"} published '${data.productTitle || "Product"}' to their storefront.`
              : `A-Z Shop added '${data.productTitle || item.title || "Product"}' to the Central Catalog.`,
            timestamp: item.createdAt || item.timestamp || new Date().toISOString(),
            read: Boolean(item.read_at || item.read),
            targetUrl: isPublished ? "/admin/dropship-activity" : `/catalog/browse?highlight=${data.productId || ""}`,
            metadata: data,
          };
        });
        this.saveAndBroadcast(normalized);
      }
    } catch (err) {
      console.warn("Could not sync notifications from backend:", err);
    }
  }

  /**
   * Retrieve all notifications from storage.
   */
  getAllRaw() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.error("Error reading notifications:", e);
    }
    return [];
  }

  /**
   * Save notifications to storage and notify all active listeners.
   */
  saveAndBroadcast(items) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (e) {
      console.error("Error saving notifications:", e);
    }
    this.notifyListeners();
  }

  /**
   * Get notifications filtered for a specific role ('Admin' | 'Vendor').
   */
  getNotificationsByRole(role) {
    const all = this.getAllRaw();
    const targetRole = role === "Admin" ? "Admin" : "Vendor";
    return all.filter((n) => n.targetRole === targetRole);
  }

  /**
   * Get unread notification count for a specific role.
   */
  getUnreadCount(role) {
    const items = this.getNotificationsByRole(role);
    return items.filter((n) => !n.read).length;
  }

  /**
   * Mark a single notification as read.
   */
  async markAsRead(notificationId) {
    const all = this.getAllRaw();
    const updated = all.map((n) => (n.id === notificationId ? { ...n, read: true } : n));
    this.saveAndBroadcast(updated);

    try {
      await WholesaleCatalogService.markNotificationRead(notificationId);
    } catch (e) {
      console.warn("Could not mark read on backend:", e);
    }
  }

  /**
   * Mark all notifications for a role as read.
   */
  markAllAsRead(role) {
    const targetRole = role === "Admin" ? "Admin" : "Vendor";
    const all = this.getAllRaw();
    const updated = all.map((n) => (n.targetRole === targetRole ? { ...n, read: true } : n));
    this.saveAndBroadcast(updated);
  }

  /**
   * Delete a notification by ID.
   */
  deleteNotification(notificationId) {
    const all = this.getAllRaw();
    const filtered = all.filter((n) => n.id !== notificationId);
    this.saveAndBroadcast(filtered);
  }

  /**
   * Clear all notifications for a given role.
   */
  clearAll(role) {
    const targetRole = role === "Admin" ? "Admin" : "Vendor";
    const all = this.getAllRaw();
    const filtered = all.filter((n) => n.targetRole !== targetRole);
    this.saveAndBroadcast(filtered);
  }

  /**
   * BR-02: Broadcast new catalog product to all sub-vendors.
   */
  broadcastNewCatalogProduct(product) {
    const newNotif = {
      id: `notif-v-${Date.now()}`,
      targetRole: "Vendor",
      type: "CATALOG_NEW_PRODUCT",
      title: "New Master Catalog Product Added",
      message: `A-Z Shop added '${product.title}' to the Central Catalog.`,
      timestamp: new Date().toISOString(),
      read: false,
      targetUrl: `/catalog/browse?highlight=${product.id}`,
      metadata: {
        productId: product.id,
        productTitle: product.title,
        image: product.primaryImage || (product.images && product.images[0]) || "",
        wholesalePrice: product.wholesale || product.wholesalePrice,
        msrp: product.suggestedRetail || product.suggestedRetailPrice,
      },
    };

    const all = this.getAllRaw();
    all.unshift(newNotif);
    this.saveAndBroadcast(all);
    return newNotif;
  }

  /**
   * BR-06: Notify A-Z Shop Admin when a sub-vendor publishes a product.
   */
  notifyAdminSubVendorPublished({ product, shopName, shopId, customTitle, sellingPrice }) {
    const newNotif = {
      id: `notif-a-${Date.now()}`,
      targetRole: "Admin",
      type: "SUBVENDOR_PUBLISHED",
      title: "Sub-Vendor Published Catalog Item",
      message: `${shopName || "Sub-Vendor"} published '${customTitle || product?.title || "Product"}' to their storefront.`,
      timestamp: new Date().toISOString(),
      read: false,
      targetUrl: "/admin/dropship-activity",
      metadata: {
        productId: product?.id || product?.productId,
        productTitle: product?.title,
        shopName: shopName,
        shopId: shopId,
        subVendorSellingPrice: sellingPrice,
        image: product?.primaryImage || (product?.images && product?.images[0]) || "",
      },
    };

    const all = this.getAllRaw();
    all.unshift(newNotif);
    this.saveAndBroadcast(all);
    return newNotif;
  }

  /**
   * Subscribe to notification updates.
   */
  subscribe(callback) {
    this.listeners.add(callback);
    return () => {
      this.listeners.delete(callback);
    };
  }

  notifyListeners() {
    this.listeners.forEach((cb) => {
      try {
        cb();
      } catch (e) {
        console.error("Error invoking notification listener:", e);
      }
    });
  }
}

// Singleton export
export default new DropshipNotificationService();
