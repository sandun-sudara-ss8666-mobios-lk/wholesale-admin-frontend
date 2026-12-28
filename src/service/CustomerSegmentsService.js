import { apiGet, apiPut } from '../api/apiManager';

const params = (values) => new URLSearchParams(
  Object.entries(values).filter(([, value]) => value !== undefined && value !== null && value !== '')
).toString();

export const CustomerSegmentsService = {
  async overview(query) {
    const response = await apiGet({ path: `/customer-segments?${params(query)}` });
    return response.data;
  },
  async saveRules(rules) {
    const response = await apiPut({ path: '/customer-segments/rules', requestBody: { rules } });
    return response.data;
  },
  async customer(id) {
    const response = await apiGet({ path: `/customer-segments/${id}` });
    return response.data;
  },
  async exportCsv(query) {
    const response = await apiGet({ path: `/customer-segments/export?${params(query)}`, responseType: 'blob' });
    return response.data;
  },
};
