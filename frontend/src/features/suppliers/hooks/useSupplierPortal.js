import { useCallback, useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { selectAccessToken } from '../../auth/state/auth.slice.js';
import { createSuppliersApi } from '../api/suppliers.api.js';
import {
  draftRowsSet,
  selectDraftRows,
  selectSelectedSupplierId,
  selectSupplierPortal,
  selectSuppliersBusy,
  selectSuppliersError,
  selectSuppliersList,
  selectSuppliersStatus,
  suppliersBusy,
  suppliersFailed,
  suppliersLoaded,
  suppliersLoading,
  supplierSelected,
} from '../state/suppliers.slice.js';

export function useSupplierPortal() {
  const dispatch = useDispatch();
  const accessToken = useSelector(selectAccessToken);
  const suppliers = useSelector(selectSuppliersList);
  const selectedSupplierId = useSelector(selectSelectedSupplierId);
  const portal = useSelector(selectSupplierPortal);
  const draftRows = useSelector(selectDraftRows);
  const status = useSelector(selectSuppliersStatus);
  const busy = useSelector(selectSuppliersBusy);
  const error = useSelector(selectSuppliersError);

  const api = useMemo(
    () => createSuppliersApi({ getAccessToken: () => accessToken }),
    [accessToken],
  );

  const loadPortal = useCallback(
    async (supplierId = selectedSupplierId) => {
      dispatch(suppliersLoading());
      try {
        const [list, portalData] = await Promise.all([
          api.listSuppliers(),
          api.getPortal(supplierId),
        ]);
        dispatch(suppliersLoaded({ suppliers: list, portal: portalData }));
      } catch (err) {
        dispatch(suppliersFailed(err.message));
      }
    },
    [dispatch, selectedSupplierId, api],
  );

  useEffect(() => {
    loadPortal(selectedSupplierId);
  }, [selectedSupplierId, loadPortal]);

  const changeSupplier = useCallback(
    (supplierId) => {
      dispatch(supplierSelected(supplierId));
    },
    [dispatch],
  );

  const confirmStock = useCallback(
    async (listingId) => {
      dispatch(suppliersBusy(true));
      try {
        await api.confirmListing(selectedSupplierId, listingId);
        await loadPortal(selectedSupplierId);
      } catch (err) {
        dispatch(suppliersFailed(err.message));
      }
    },
    [dispatch, selectedSupplierId, loadPortal, accessToken],
  );

  const addListing = useCallback(
    async (payload) => {
      dispatch(suppliersBusy(true));
      try {
        await api.addListing(selectedSupplierId, payload);
        await loadPortal(selectedSupplierId);
        return true;
      } catch (err) {
        dispatch(suppliersFailed(err.message));
        return false;
      }
    },
    [dispatch, selectedSupplierId, loadPortal, accessToken],
  );

  const uploadCsv = useCallback(
    async (csvText) => {
      dispatch(suppliersBusy(true));
      try {
        await api.uploadCsv(selectedSupplierId, csvText);
        await loadPortal(selectedSupplierId);
        return true;
      } catch (err) {
        dispatch(suppliersFailed(err.message));
        return false;
      }
    },
    [dispatch, selectedSupplierId, loadPortal, accessToken],
  );

  const respondToPing = useCallback(
    async (requestId, action) => {
      dispatch(suppliersBusy(true));
      try {
        await api.respondToPing(selectedSupplierId, requestId, action);
        await loadPortal(selectedSupplierId);
      } catch (err) {
        dispatch(suppliersFailed(err.message));
      }
    },
    [dispatch, selectedSupplierId, loadPortal, accessToken],
  );

  const digitizeRegister = useCallback(async () => {
    dispatch(suppliersBusy(true));
    try {
      const rows = await api.digitizeRegister();
      dispatch(draftRowsSet(rows));
    } catch (err) {
      dispatch(suppliersFailed(err.message));
    }
  }, [dispatch, accessToken]);

  const publishDraftRows = useCallback(async () => {
    if (draftRows.length === 0) return;
    dispatch(suppliersBusy(true));
    try {
      const csvLines = [
        'partNumber,displayName,quantity,condition,priceInr',
        ...draftRows.map(
          (r) => `${r.partNumber},${r.displayName},${r.quantity},${r.condition},${r.priceInr}`,
        ),
      ].join('\n');
      await api.uploadCsv(selectedSupplierId, csvLines);
      dispatch(draftRowsSet([]));
      await loadPortal(selectedSupplierId);
    } catch (err) {
      dispatch(suppliersFailed(err.message));
    }
  }, [draftRows, dispatch, selectedSupplierId, loadPortal, accessToken]);

  return {
    suppliers,
    selectedSupplierId,
    portal,
    draftRows,
    status,
    busy,
    error,
    loadPortal,
    changeSupplier,
    confirmStock,
    addListing,
    uploadCsv,
    respondToPing,
    digitizeRegister,
    publishDraftRows,
  };
}
