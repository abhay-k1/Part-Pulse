import axios from 'axios';

export class ApiError extends Error {
  constructor(message, { status = 500, errors = [] } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
  }
}

/**
 * Centralized HTTP client factory for all PartPulse features.
 * Handles Bearer injection, single-flight 401 refresh, timeout, and error normalization.
 */
export function createHttpClient({
  baseURL = '/api/v1',
  timeout = 15000,
  getAccessToken = () => null,
  refreshSession = null,
  onExpired = null,
} = {}) {
  const client = axios.create({
    baseURL,
    timeout,
    withCredentials: true,
    headers: {
      'Content-Type': 'application/json',
    },
  });

  client.interceptors.request.use((config) => {
    const token = getAccessToken?.();
    if (token && !config.headers.Authorization) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });

  client.interceptors.response.use(
    (response) => response.data,
    async (error) => {
      const original = error.config;
      const status = error.response?.status;

      if (status === 401 && !original?._authRetry && refreshSession) {
        original._authRetry = true;
        try {
          const nextToken = await refreshSession();
          if (nextToken) {
            original.headers.Authorization = `Bearer ${nextToken}`;
            return client(original);
          }
        } catch {
          onExpired?.();
        }
      }

      const payload = error.response?.data;
      const message = payload?.message || error.message || 'Request failed';
      const errors = Array.isArray(payload?.errors) ? payload.errors : [];
      return Promise.reject(new ApiError(message, { status: status || 0, errors }));
    },
  );

  return client;
}
