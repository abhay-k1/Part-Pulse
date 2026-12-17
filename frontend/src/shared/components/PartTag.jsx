import { memo } from 'react';
import { MatchTypeChip, StatusChip } from './StatusChip.jsx';

function formatMinutesAsHours(totalMinutes) {
  const hrs = Math.floor(totalMinutes / 60);
  const mins = Math.round(totalMinutes % 60);
  if (hrs <= 0) return `${mins} m`;
  return `${hrs} h ${String(mins).padStart(2, '0')} m`;
}

function trustBarColor(score) {
  if (score >= 75) return '#06704A';
  if (score >= 50) return '#1F4FD8';
  return '#C42B31';
}

function formatVerifiedAge(days) {
  if (days < 0.04) return 'confirmed minutes ago';
  if (days < 1) return `confirmed ${Math.round(days * 24)} h ago`;
  const rounded = Math.round(days);
  if (rounded >= 14) return `record ${rounded} days old, confirm first`;
  return `confirmed ${rounded} day${rounded === 1 ? '' : 's'} ago`;
}

export const PartTag = memo(function PartTag({ offer, rank, selected, onSelect }) {
  const barColor = trustBarColor(offer.trust.score);

  return (
    <button
      type="button"
      className="pp-tag cursor-pointer"
      aria-pressed={selected}
      onClick={() => onSelect(offer)}
    >
      <div className="flex min-w-[240px] flex-1 flex-col gap-2.5">
        <div className="flex flex-wrap gap-2">
          <MatchTypeChip matchType={offer.matchType} />
          <StatusChip variant="n">{offer.condition}</StatusChip>
          {offer.trust.isNew && <StatusChip variant="b">New</StatusChip>}
          {offer.pingStatus === 'accepted' && <StatusChip variant="g">Accepted</StatusChip>}
        </div>

        <div className="pp-mono text-xl font-medium text-[#12141C]">{offer.displayName}</div>
        <div className="text-sm font-semibold text-[#12141C]">
          {offer.matchReason} · qty {offer.quantityAvailable} · ₹{offer.priceInr}
        </div>

        <div className="pp-mono grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2.5 text-xs">
          <span className="text-[#4A5060]">TRUST</span>
          <div className="pp-bar">
            <i style={{ width: `${offer.trust.score}%`, background: barColor }} />
          </div>
          <b>{offer.trust.score}</b>
        </div>

        <div className="pp-mono text-xs text-[#4A5060]">
          {offer.distanceKm} km · {formatVerifiedAge(offer.trust.daysSinceVerified)}
        </div>
      </div>

      <div className="flex flex-col items-end gap-1 text-right">
        <span className="pp-rank">{rank}</span>
        <div className="pp-disp mt-2 text-3xl text-[#12141C]">
          {formatMinutesAsHours(offer.estimatedRestartMinutes)}
        </div>
        <div className="pp-mono text-[11px] uppercase tracking-[0.06em] text-[#4A5060]">
          line restarts
        </div>
      </div>
    </button>
  );
});
