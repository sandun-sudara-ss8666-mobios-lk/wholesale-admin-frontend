import { apiGet, apiPost } from '../api/apiManager.js';

class MetaService {
  static async getStatus() {
    const response = await apiGet({
      path: '/meta/status',
    });
    return response.data;
  }

  static async getConnectUrl() {
    const response = await apiGet({
      path: '/meta/connect',
    });
    return response.data;
  }

  static async listPages() {
    const response = await apiGet({
      path: '/meta/pages',
    });
    return response.data;
  }

  static async selectPage(pageId) {
    const response = await apiPost({
      path: '/meta/pages/select',
      requestBody: { pageId },
    });
    return response.data;
  }

  static async disconnect() {
    const response = await apiPost({
      path: '/meta/disconnect',
      requestBody: {},
    });
    return response.data;
  }

  static async listProductPosts() {
    const response = await apiGet({
      path: '/meta/posts',
    });
    return response.data;
  }

  static async getProductPostPreview(productId) {
    const response = await apiGet({
      path: `/meta/posts/preview/${encodeURIComponent(productId)}`,
    });
    return response.data;
  }

  static async publishProductPost(productId) {
    const response = await apiPost({
      path: '/meta/posts',
      requestBody: { productId },
    });
    return response.data;
  }
}

export default MetaService;
