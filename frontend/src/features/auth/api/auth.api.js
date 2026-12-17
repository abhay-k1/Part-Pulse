import { createHttpClient } from '../../../shared/api/httpClient.js';

/**
 * Auth API factory (never imports Redux store directly).
 */
export function createAuthApi({
  getAccessToken = () => null,
  onSession = () => {},
  onCleared = () => {},
} = {}) {
  let refreshPromise = null;

  const client = createHttpClient({
    getAccessToken,
  });

  async function refresh() {
    if (!refreshPromise) {
      refreshPromise = client
        .post('/auth/refresh')
        .then((res) => {
          onSession(res.data);
          return res.data.accessToken;
        })
        .catch((err) => {
          if (err.status === 401) {
            onCleared();
          }
          throw err;
        })
        .finally(() => {
          refreshPromise = null;
        });
    }
    return refreshPromise;
  }

  return {
    async login(credentials) {
      const res = await client.post('/auth/login', credentials);
      onSession(res.data);
      return res.data;
    },
    async register(payload) {
      const res = await client.post('/auth/register', payload);
      onSession(res.data);
      return res.data;
    },
    refresh,
    async logout() {
      if (refreshPromise) {
        try {
          await refreshPromise;
        } catch {
          // ignore
        }
      }
      await client.post('/auth/logout');
      onCleared();
    },
    async me() {
      const res = await client.get('/auth/me');
      return res.data.user;
    },
  };
}
