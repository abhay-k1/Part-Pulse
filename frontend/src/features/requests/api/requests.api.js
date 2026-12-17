import { createHttpClient } from '../../../shared/api/httpClient.js';

export function createRequestsApi({
  getAccessToken = () => null,
  refreshSession = null,
  onExpired = null,
} = {}) {
  const client = createHttpClient({ getAccessToken, refreshSession, onExpired });

  return {
    async getOverview() {
      const res = await client.get('/requests/overview');
      return res.data;
    },
    async listRequests() {
      const res = await client.get('/requests');
      return res.data.requests;
    },
    async createRequest(payload) {
      const res = await client.post('/requests', payload);
      return res.data.request;
    },
    async getRequest(requestId) {
      const res = await client.get(`/requests/${requestId}`);
      return res.data.request;
    },
    async widenRing(requestId, targetRing) {
      const res = await client.post(`/requests/${requestId}/widen`, { targetRing });
      return res.data.request;
    },
    async acceptOffer(requestId, payload) {
      const res = await client.post(`/requests/${requestId}/accept`, payload);
      return res.data.request;
    },
    async confirmDelivery(requestId, wasAccurate) {
      const res = await client.post(`/requests/${requestId}/confirm-delivery`, { wasAccurate });
      return res.data.request;
    },
    async identifyPhoto(payload) {
      const res = await client.post('/parts/identify-photo', payload);
      return res.data.identification;
    },
    async getCatalog() {
      const res = await client.get('/parts/catalog');
      return res.data.parts;
    },
  };
}
