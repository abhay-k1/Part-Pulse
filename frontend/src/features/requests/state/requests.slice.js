import { createSlice } from '@reduxjs/toolkit';
import { sessionCleared } from '../../auth/state/auth.slice.js';

const initialState = {
  overview: null,
  currentRequest: null,
  catalog: [],
  status: 'idle',
  submitting: false,
  error: null,
};

const requestsSlice = createSlice({
  name: 'requests',
  initialState,
  reducers: {
    requestsLoading(state) {
      state.status = 'loading';
      state.error = null;
    },
    overviewLoaded(state, action) {
      state.overview = action.payload.overview;
      state.catalog = action.payload.catalog || state.catalog;
      if (action.payload.latestRequest && !state.currentRequest) {
        state.currentRequest = action.payload.latestRequest;
      }
      state.status = 'ready';
      state.error = null;
    },
    requestsFailed(state, action) {
      state.status = 'error';
      state.error = action.payload || 'Unable to load request data';
      state.submitting = false;
    },
    requestSubmitting(state, action) {
      state.submitting = Boolean(action.payload);
      if (action.payload) state.error = null;
    },
    currentRequestSet(state, action) {
      state.currentRequest = action.payload;
      state.submitting = false;
      state.status = 'ready';
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(sessionCleared, () => initialState);
  },
});

export const {
  requestsLoading,
  overviewLoaded,
  requestsFailed,
  requestSubmitting,
  currentRequestSet,
} = requestsSlice.actions;

export const selectOverview = (state) => state.requests.overview;
export const selectCurrentRequest = (state) => state.requests.currentRequest;
export const selectRequestsStatus = (state) => state.requests.status;
export const selectRequestsSubmitting = (state) => state.requests.submitting;
export const selectRequestsError = (state) => state.requests.error;
export const selectPartsCatalog = (state) => state.requests.catalog;

export default requestsSlice.reducer;
