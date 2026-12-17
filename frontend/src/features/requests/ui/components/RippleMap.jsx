function markerColor(offer) {
  if (offer.pingStatus === 'declined' || offer.pingStatus === 'not_in_stock') return '#B9BFCC';
  if (offer.trust.isStale) return '#C42B31';
  if (offer.matchType === 'exact_match') return '#06704A';
  if (offer.matchType === 'safe_equivalent') return '#1F4FD8';
  return '#C42B31';
}

function positionForOffer(offer, index) {
  const rPx = offer.ring === 1 ? 44 : offer.ring === 2 ? 105 : 185;
  const angle = ((index * 115 + 35) * Math.PI) / 180;
  return {
    x: 260 + Math.cos(angle) * rPx,
    y: 260 - Math.sin(angle) * rPx,
  };
}

export function RippleMap({ request, onSelectRing }) {
  const activeRing = request?.activeRing || 1;
  const offers = request?.offers || [];
  const acceptedOffer = offers.find((o) => o.supplierId === request?.acceptedSupplierId);

  const o1 = 1;
  const o2 = activeRing >= 2 ? 1 : 0.25;
  const o3 = activeRing >= 3 ? 1 : 0.2;

  const currentStats = request?.ringStats?.find((s) => s.ring === activeRing);
  const ringLabel = activeRing === 1 ? '5 km' : activeRing === 2 ? '15 km' : '30 km';

  return (
    <section className="pp-card flex flex-col gap-5 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="pp-disp text-xl">Search rings</h2>
        <div role="group" aria-label="Search radius" className="flex flex-wrap gap-2">
          {[1, 2, 3].map((ring) => {
            const label = ring === 1 ? '5 km' : ring === 2 ? '15 km' : '30 km';
            return (
              <button
                key={ring}
                type="button"
                className="pp-ring"
                aria-pressed={activeRing >= ring}
                onClick={() => onSelectRing?.(ring)}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mx-auto w-full max-w-[460px]">
        <svg
          viewBox="0 0 520 520"
          role="img"
          aria-label={`Search rings up to ${ringLabel}`}
          className="block h-auto w-full"
        >
          <circle cx="260" cy="260" r="236" fill="#FFF1A8" opacity={o3 * 0.55} />
          <circle cx="260" cy="260" r="142" fill="#FFE766" opacity={o2 * 0.65} />
          <circle cx="260" cy="260" r="59" fill="#FFD100" opacity={o1} />

          <circle
            cx="260"
            cy="260"
            r="236"
            fill="none"
            stroke="#12141C"
            strokeOpacity="0.45"
            strokeWidth="1.5"
            strokeDasharray="2 7"
            strokeLinecap="round"
          />
          <circle
            cx="260"
            cy="260"
            r="142"
            fill="none"
            stroke="#12141C"
            strokeOpacity="0.6"
            strokeWidth="1.5"
            strokeDasharray="7 6"
          />
          <circle cx="260" cy="260" r="59" fill="none" stroke="#12141C" strokeWidth="2" />

          <circle className="pp-r" cx="260" cy="260" r="236" fill="none" stroke="#12141C" strokeWidth="2.5" />
          <circle className="pp-r pp-r2" cx="260" cy="260" r="236" fill="none" stroke="#12141C" strokeWidth="2.5" />
          <circle className="pp-r pp-r3" cx="260" cy="260" r="236" fill="none" stroke="#12141C" strokeWidth="2.5" />

          <g fontFamily="JetBrains Mono, monospace" fontSize="12" fill="#4A5060">
            <text x="272" y="22">30 km</text>
            <text x="272" y="116">15 km</text>
            <text x="272" y="194">5 km</text>
          </g>

          {offers.map((offer, idx) => {
            const pos = positionForOffer(offer, idx);
            const isAccepted = acceptedOffer?.supplierId === offer.supplierId;
            return (
              <g key={`${offer.supplierId}:${offer.listingId}`}>
                {isAccepted && (
                  <line
                    x1="260"
                    y1="260"
                    x2={pos.x}
                    y2={pos.y}
                    stroke="#06704A"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                )}
                <rect
                  x={pos.x - 8}
                  y={pos.y - 8}
                  width="16"
                  height="16"
                  rx="4"
                  fill={markerColor(offer)}
                  stroke="#fff"
                  strokeWidth="2.5"
                />
              </g>
            );
          })}

          <circle cx="260" cy="260" r="11" fill="#12141C" stroke="#fff" strokeWidth="3.5" />
        </svg>
      </div>

      <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-[#4A5060]">
        <span className="inline-flex items-center gap-2">
          <i className="h-3 w-3 rounded bg-[#06704A]" /> Fresh exact
        </span>
        <span className="inline-flex items-center gap-2">
          <i className="h-3 w-3 rounded bg-[#1F4FD8]" /> Safe equivalent
        </span>
        <span className="inline-flex items-center gap-2">
          <i className="h-3 w-3 rounded bg-[#C42B31]" /> Stale / risky
        </span>
        <span className="inline-flex items-center gap-2">
          <i className="h-3 w-3 rounded bg-[#B9BFCC]" /> Declined / out
        </span>
      </div>

      <div className="flex flex-col gap-1 rounded-[18px] bg-[#FFF8CC] px-4 py-3.5">
        <b className="text-sm">
          {request
            ? `Ring ${activeRing} (0 to ${ringLabel}) · ${currentStats?.askedCount || 0} supplier(s) asked`
            : 'Ready to dispatch from 5 km'}
        </b>
        <span className="text-xs leading-relaxed text-[#4A5060]">
          {request?.status === 'accepted' || request?.status === 'confirmed'
            ? 'Supplier accepted. Identities are unlocked on both sides.'
            : 'Tap 15 km or 30 km above to widen the ripple without re-asking declined suppliers.'}
        </span>
      </div>
    </section>
  );
}
