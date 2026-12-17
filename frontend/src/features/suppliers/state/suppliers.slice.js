import { createSlice } from '@reduxjs/toolkit';
import { sessionCleared } from '../../auth/state/auth.slice.js';

const initialState = {
  suppliers: [],
  selectedSupplierId: 'sup-kulkarni',
  portal: null,
  draftRows: [],
  status: 'idle',
  busy: false,
  error: null,
};

const suppliersSlice = createSlice({
  name: 'suppliers',
  initialState,
  reducers: {
    suppliersLoading(state) {
      state.status = 'loading';
      state.error = null;
    },
    suppliersLoaded(state, action) {
      state.suppliers = action.payload.suppliers;
      state.portal = action.payload.portal;
      state.status = 'ready';
      state.busy = false;
      state.error = null;
    },
    supplierSelected(state, action) {
      state.selectedSupplierId = action.payload;
    },
    suppliersBusy(state, action) {
      state.busy = Boolean(action.payload);
      if (action.payload) state.error = null;
    },
    suppliersFailed(state, action) {
      state.status = 'error';
      state.busy = false;
      state.error = action.payload || 'Unable to load supplier portal';
    },
    draftRowsSet(state, action) {
      state.draftRows = action.payload;
      state.busy = false;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(sessionCleared, () => initialState);
  },
});

export const {
  suppliersLoading,
  suppliersLoaded,
  supplierSelected,
  suppliersBusy,
  suppliersFailed,
  draftRowsSet,
} = suppliersSlice.actions;

export const selectSuppliersList = (state) => state.suppliers.suppliers;
export const selectSelectedSupplierId = (state) => state.suppliers.selectedSupplierId;
export const selectSupplierPortal = (state) => state.suppliers.portal;
export const selectDraftRows = (state) => state.suppliers.draftRows;
export const selectSuppliersStatus = (state) => state.suppliers.status;
export const selectSuppliersBusy = (state) => state.suppliers.busy;
export const selectSuppliersError = (state) => state.suppliers.error;

export default suppliersSlice.reducer;
