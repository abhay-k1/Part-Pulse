import { useCallback, useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { selectAccessToken } from '../../auth/state/auth.slice.js';
import { createRequestsApi } from '../api/requests.api.js';
import {
  currentRequestSet,
  overviewLoaded,
  requestsFailed,
  requestsLoading,
  requestSubmitting,
  selectCurrentRequest,
  selectOverview,
  selectPartsCatalog,
  selectRequestsError,
  selectRequestsStatus,
  selectRequestsSubmitting,
} from '../state/requests.slice.js';

export function useEmergencyRequest() {
  const dispatch = useDispatch();
  const accessToken = useSelector(selectAccessToken);
  const overview = useSelector(selectOverview);
  const currentRequest = useSelector(selectCurrentRequest);
  const status = useSelector(selectRequestsStatus);
  const submitting = useSelector(selectRequestsSubmitting);
  const error = useSelector(selectRequestsError);
  const catalog = useSelector(selectPartsCatalog);

  const [selectedOfferKey, setSelectedOfferKey] = useState(null);
  const [photoResult, setPhotoResult] = useState(null);

  const api = useMemo(
    () => createRequestsApi({ getAccessToken: () => accessToken }),
    [accessToken],
  );

  const loadInitial = useCallback(async () => {
    dispatch(requestsLoading());
    try {
      const [ov, list, parts] = await Promise.all([
        api.getOverview(),
        api.listRequests(),
        api.getCatalog(),
      ]);
      dispatch(
        overviewLoaded({
          overview: ov,
          catalog: parts,
          latestRequest: list[0] || null,
        }),
      );
    } catch (err) {
      dispatch(requestsFailed(err.message));
    }
  }, [dispatch, api]);

  useEffect(() => {
    if (status === 'idle') {
      loadInitial();
    }
  }, [status, loadInitial]);

  const dispatchRequest = useCallback(
    async ({ partQuery, quantity, urgency, factoryId, lineNote }) => {
      dispatch(requestSubmitting(true));
      try {
        const created = await api.createRequest({
          partQuery,
          quantity: Number(quantity) || 1,
          urgency,
          factoryId,
          lineNote,
        });
        dispatch(currentRequestSet(created));
        if (created.offers?.[0]) {
          setSelectedOfferKey(
            `${created.offers[0].supplierId}:${created.offers[0].listingId}`,
          );
        } else {
          setSelectedOfferKey(null);
        }
        return created;
      } catch (err) {
        dispatch(requestsFailed(err.message));
        return null;
      }
    },
    [dispatch, api],
  );

  const widenSearch = useCallback(
    async (targetRing) => {
      if (!currentRequest) return;
      dispatch(requestSubmitting(true));
      try {
        const updated = await api.widenRing(currentRequest.id, targetRing);
        dispatch(currentRequestSet(updated));
      } catch (err) {
        dispatch(requestsFailed(err.message));
      }
    },
    [currentRequest, dispatch, api],
  );

  const acceptOffer = useCallback(
    async ({ supplierId, listingId, engineerApprovedRisky }) => {
      if (!currentRequest) return;
      dispatch(requestSubmitting(true));
      try {
        const updated = await api.acceptOffer(currentRequest.id, {
          supplierId,
          listingId,
          engineerApprovedRisky,
        });
        dispatch(currentRequestSet(updated));
      } catch (err) {
        dispatch(requestsFailed(err.message));
      }
    },
    [currentRequest, dispatch, api],
  );

  const confirmDelivery = useCallback(
    async (wasAccurate) => {
      if (!currentRequest) return;
      dispatch(requestSubmitting(true));
      try {
        const updated = await api.confirmDelivery(currentRequest.id, wasAccurate);
        dispatch(currentRequestSet(updated));
      } catch (err) {
        dispatch(requestsFailed(err.message));
      }
    },
    [currentRequest, dispatch, api],
  );

  const identifyPartPhoto = useCallback(
    async ({ imageBase64, hint }) => {
      try {
        const res = await api.identifyPhoto({ imageBase64, hint });
        setPhotoResult(res);
        return res;
      } catch (err) {
        dispatch(requestsFailed(err.message));
        return null;
      }
    },
    [dispatch, api],
  );

  const refreshActiveRequest = useCallback(async () => {
    if (!currentRequest) return;
    try {
      const updated = await api.getRequest(currentRequest.id);
      dispatch(currentRequestSet(updated));
    } catch (err) {
      dispatch(requestsFailed(err.message));
    }
  }, [currentRequest, dispatch, accessToken]);

  return {
    overview,
    currentRequest,
    catalog,
    status,
    submitting,
    error,
    photoResult,
    selectedOfferKey,
    setSelectedOfferKey,
    loadInitial,
    dispatchRequest,
    widenSearch,
    acceptOffer,
    confirmDelivery,
    identifyPartPhoto,
    refreshActiveRequest,
  };
}
