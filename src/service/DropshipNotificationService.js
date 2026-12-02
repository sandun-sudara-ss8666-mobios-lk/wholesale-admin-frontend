import store from "../app/store";
import { apiDelete } from "../api/apiManager";
import WholesaleCatalogService from "./WholesaleCatalogService";

const storageKey = () => "az_catalog_notifications_" + store.getState().auth.userData?.id;

class DropshipNotificationService {
  constructor() {
    this.listeners = new Set();

  }

  /**
   * Fetch live notifications from the backend API.
   */
  async syncFromBackend() {
    try {
      const key = storageKey();
      const backendItems = await WholesaleCatalogService.getNotifications();
      if (key === storageKey() && Array.isArray(backendItems)) {
        const normalized = backendItems.map((item) => {
          const data = item.data;
          return {
            id: item.id,
            targetRole: "Vendor",
            type: "CATALOG_NEW_PRODUCT",
            title: "New catalog product",
            message: `New product ‘${data.productTitle}’ was added to the central catalog.`,
            timestamp: item.createdAt || item.timestamp || new Date().toISOString(),
            read: Boolean(item.read_at || item.read),
            targetUrl: `/catalog/browse?highlight=${data.productId}`,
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
      const stored = localStorage.getItem(storageKey());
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
      localStorage.setItem(storageKey(), JSON.stringify(items));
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
  async markAllAsRead(role) {
    await Promise.all(this.getNotificationsByRole(role).filter(n => !n.read).map(n => this.markAsRead(n.id)));
  }

  async deleteNotification(id) {
    const key = storageKey();
    try {
      await apiDelete({ path: "/wholesale/notifications/" + id });
      if (key === storageKey()) this.saveAndBroadcast(this.getAllRaw().filter(n => n.id !== id));
    } catch (error) { console.warn("Could not dismiss notification", error); }
  }

  async clearAll(role) {
    await Promise.all(this.getNotificationsByRole(role).map(n => this.deleteNotification(n.id)));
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
