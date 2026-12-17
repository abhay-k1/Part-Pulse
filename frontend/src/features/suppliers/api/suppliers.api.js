import { createHttpClient } from '../../../shared/api/httpClient.js';

export function createSuppliersApi({
  getAccessToken = () => null,
  refreshSession = null,
  onExpired = null,
} = {}) {
  const client = createHttpClient({ getAccessToken, refreshSession, onExpired });

  return {
    async listSuppliers() {
      const res = await client.get('/suppliers');
      return res.data.suppliers;
    },
    async getPortal(supplierId) {
      const res = await client.get(`/suppliers/${supplierId}/portal`);
      return res.data;
    },
    async addListing(supplierId, payload) {
      const res = await client.post(`/suppliers/${supplierId}/listings`, payload);
      return res.data.listing;
    },
    async confirmListing(supplierId, listingId, patch = {}) {
      const res = await client.patch(
        `/suppliers/${supplierId}/listings/${listingId}/confirm`,
        patch,
      );
      return res.data.listing;
    },
    async uploadCsv(supplierId, csvText) {
      const res = await client.post(`/suppliers/${supplierId}/listings/csv`, { csvText });
      return res.data;
    },
    async respondToPing(supplierId, requestId, action) {
      const res = await client.post(`/suppliers/${supplierId}/pings/${requestId}/respond`, {
        action,
      });
      return res.data;
    },
    async digitizeRegister(payload = {}) {
      const res = await client.post('/parts/digitize-register', payload);
      return res.data.rows;
    },
  };
}
