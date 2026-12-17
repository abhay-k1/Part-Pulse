import { useState } from 'react';
import { MatchTypeChip, StatusChip } from '../../../../shared/components/StatusChip.jsx';

export function AcceptPanel({
  request,
  offer,
  submitting,
}) {

  // TODO(db-integration): Move delivery placement & 4-digit OTP to backend + Supabase
  // (e.g., POST /requests/:id/place-delivery storing `delivery_placed` and `delivery_otp` on the request)
  // so this works across separate devices/users instead of localStorage.
  const storageKey = request?.id ? `pp_delivery_${request.id}` : null;
  const [deliveryState, setDeliveryState] = useState(() => {
    if (!storageKey) return null;
    try {
      const raw = localStorage.getItem(storageKey);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  if (!offer) return null;

  const isAcceptedForThisOffer =
    (request?.status === 'accepted' || request?.status === 'confirmed' || request?.status === 'delivered') &&
    request?.acceptedSupplierId === offer.supplierId;

  const handlePlaceDelivery = () => {
    const otp = String(Math.floor(1000 + Math.random() * 9000));
    const next = { placed: true, otp };
    if (storageKey) {
      localStorage.setItem(storageKey, JSON.stringify(next));
    }
    setDeliveryState(next);
  };

  return (
    <div className="pp-card flex flex-col gap-4 border-[#12141C] p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="pp-disp text-lg">
          {isAcceptedForThisOffer ? 'Supplier unlocked' : 'Selected offer'}
        </h3>
        <div className="flex gap-2">
          <MatchTypeChip matchType={offer.matchType} />
          {isAcceptedForThisOffer ? (
            <StatusChip variant="g">Identities revealed</StatusChip>
          ) : (
            <StatusChip variant="n">Anonymous</StatusChip>
          )}
        </div>
      </div>

      <div className="flex flex-col text-sm">
        <div className="pp-row">
          <span className="text-[#4A5060]">Supplier</span>
          <b className="pp-mono">{offer.supplier.name}</b>
        </div>
        <div className="pp-row">
          <span className="text-[#4A5060]">Phone</span>
          <b className="pp-mono">
            {offer.supplier.revealed ? offer.supplier.phone : 'Hidden until supplier accepts'}
          </b>
        </div>
        <div className="pp-row">
          <span className="text-[#4A5060]">Your plant</span>
          <b>
            {offer.supplier.revealed
              ? `Visible to ${offer.supplier.name}`
              : 'Hidden until accepted'}
          </b>
        </div>
        <div className="pp-row">
          <span className="text-[#4A5060]">Trust breakdown</span>
          <span className="pp-mono text-xs">
            F:{offer.trust.freshness} · R:{offer.trust.responsiveness} · A:{offer.trust.accuracy}
          </span>
        </div>
      </div>

      {!isAcceptedForThisOffer ? (
        <div className="rounded-xl bg-[#F4F5F8] px-4 py-3 text-xs text-[#4A5060]">
          Waiting for supplier to accept this request. Supplier details will automatically appear
          here once accepted.
        </div>
      ) : request.deliveryConfirmed ? (
        <div className="rounded-xl bg-[#E3F5EC] px-4 py-3 text-sm font-medium text-[#064E36]">
          Delivery confirmed ({request.partWasActuallyThere ? 'part was in stock' : 'stock mismatch reported'}). Trust score updated.
        </div>
      ) : deliveryState?.placed ? (
        <div className="flex flex-col gap-2 rounded-xl bg-[#FFF8CC] px-4 py-3">
          <span className="pp-eyebrow text-[#12141C]">Delivery placed · Share OTP with supplier</span>
          <div className="pp-disp text-3xl tracking-widest text-[#12141C]">
            {deliveryState.otp}
          </div>
          <span className="text-xs text-[#4A5060]">
            Supplier will enter this OTP on their portal to verify and complete delivery.
          </span>
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={submitting}
            className="pp-btn acc"
            onClick={handlePlaceDelivery}
          >
            Place delivery
          </button>
        </div>
      )}
    </div>
  );
}
