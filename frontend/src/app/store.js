import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/auth/state/auth.slice.js';
import requestsReducer from '../features/requests/state/requests.slice.js';
import suppliersReducer from '../features/suppliers/state/suppliers.slice.js';

export function createAppStore() {
  return configureStore({
    reducer: {
      auth: authReducer,
      requests: requestsReducer,
      suppliers: suppliersReducer,
    },
    devTools: import.meta.env.DEV,
  });
}

export const store = createAppStore();
