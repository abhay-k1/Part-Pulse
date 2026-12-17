import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  user: null,
  accessToken: null,
  status: 'anonymous',
  sessionError: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    sessionChecking(state) {
      state.status = 'checking';
      state.sessionError = null;
    },
    sessionReceived(state, action) {
      state.user = action.payload.user;
      state.accessToken = action.payload.accessToken;
      state.status = 'authenticated';
      state.sessionError = null;
    },
    sessionCleared(state) {
      state.user = null;
      state.accessToken = null;
      state.status = 'anonymous';
      state.sessionError = null;
    },
    sessionFailed(state, action) {
      state.status = 'error';
      state.sessionError = action.payload || 'Unable to verify session';
    },
  },
});

export const { sessionChecking, sessionReceived, sessionCleared, sessionFailed } =
  authSlice.actions;

export const selectAuthUser = (state) => state.auth.user;
export const selectAuthStatus = (state) => state.auth.status;
export const selectAccessToken = (state) => state.auth.accessToken;

export default authSlice.reducer;
