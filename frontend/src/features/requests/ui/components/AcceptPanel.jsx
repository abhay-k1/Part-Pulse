import { useState } from 'react';
import { MatchTypeChip, StatusChip } from '../../../../shared/components/StatusChip.jsx';

export function AcceptPanel({
  request,
  offer,
  submitting,
  onAccept,
  onConfirmDelivery,
  onClear,
}) {
  const [engineerApproved, setEngineerApproved] = useState(false);

  if (!offer) return null;

  const isAcceptedForThisOffer =
    (request?.status === 'accepted' || request?.status === 'confirmed') &&
    request?.acceptedSupplierId === offer.supplierId;

  const needsApproval = offer.matchType === 'risky_substitute' && !isAcceptedForThisOffer;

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
            {offer.supplier.revealed ? offer.supplier.phone : 'Hidden until you confirm'}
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

      {needsApproval && (
        <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-[#C42B31]/30 bg-[#FDECEC] p-3 text-xs text-[#8A1F24]">
          <input
            type="checkbox"
            checked={engineerApproved}
            onChange={(e) => setEngineerApproved(e.target.checked)}
            className="mt-0.5 h-4 w-4 accent-[#C42B31]"
          />
          <span>
            <b>Engineer approval required:</b> {offer.matchReason}. I approve using this risky
            substitute on the stopped line.
          </span>
        </label>
      )}

      {!isAcceptedForThisOffer ? (
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            disabled={submitting || (needsApproval && !engineerApproved)}
            className="pp-btn acc"
            onClick={() =>
              onAccept({
                supplierId: offer.supplierId,
                listingId: offer.listingId,
                engineerApprovedRisky: engineerApproved,
              })
            }
          >
            Confirm and reveal
          </button>
          <button type="button" className="pp-btn" onClick={onClear}>
            Clear choice
          </button>
        </div>
      ) : request.deliveryConfirmed ? (
        <div className="rounded-xl bg-[#E3F5EC] px-4 py-3 text-sm font-medium text-[#064E36]">
          Delivery confirmed ({request.partWasActuallyThere ? 'part was in stock' : 'stock mismatch reported'}). Trust score updated.
        </div>
      ) : (
        <div className="flex flex-col gap-2 rounded-xl bg-[#F4F5F8] p-4">
          <span className="text-xs font-semibold text-[#12141C]">
            After pickup/delivery: was the part really there as listed?
          </span>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              disabled={submitting}
              className="pp-btn acc min-h-[40px] px-4 text-xs"
              onClick={() => onConfirmDelivery(true)}
            >
              Yes — confirm delivery
            </button>
            <button
              type="button"
              disabled={submitting}
              className="pp-btn min-h-[40px] px-4 text-xs"
              onClick={() => onConfirmDelivery(false)}
            >
              No — report mismatch
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
