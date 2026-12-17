const DAY_MS = 24 * 60 * 60 * 1000;

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

/**
 * Computes PartPulse Trust Score:
 *   T = 0.40 * F + 0.30 * R + 0.30 * A
 * - F (Freshness): decays toward 0 over ~30 days without confirmation.
 * - R (Responsiveness): median reply <= 5 min scores 100, scaling down toward 0 at 60 min.
 * - A (Accuracy): share of past accepted requests where the part was really there.
 * New suppliers start at a neutral 50 and carry `isNew: true`.
 *
 * @param {object} supplier
 * @param {object | null} listing
 * @param {number} [nowMs]
 * @returns {import('../types/domain.js').TrustBreakdown}
 */
export function computeTrustScore(supplier, listing = null, nowMs = Date.now()) {
  const verifiedMs = listing?.lastVerifiedAt
    ? new Date(listing.lastVerifiedAt).getTime()
    : nowMs;
  const daysSinceVerified = Math.max(0, (nowMs - verifiedMs) / DAY_MS);
  const isStale = daysSinceVerified >= 14;

  const freshness = Math.round(clamp(100 * (1 - daysSinceVerified / 30), 0, 100));

  const replyMins = Number(supplier?.medianReplyMinutes ?? 10);
  const responsiveness =
    replyMins <= 5
      ? 100
      : Math.round(clamp(100 - ((replyMins - 5) / 55) * 100, 0, 100));

  const isNew = Boolean(supplier?.isNew || (supplier?.confirmedDeliveries ?? 0) === 0);
  const accuracy = isNew
    ? 50
    : Math.round(
        clamp(
          ((supplier.accurateDeliveries || 0) / Math.max(1, supplier.confirmedDeliveries)) * 100,
          0,
          100,
        ),
      );

  const rawScore = 0.4 * freshness + 0.3 * responsiveness + 0.3 * accuracy;
  const score = isNew && !isStale ? 50 : Math.round(clamp(rawScore, 0, 100));

  return {
    score,
    freshness,
    responsiveness,
    accuracy,
    isNew,
    isStale,
    daysSinceVerified: Math.round(daysSinceVerified * 10) / 10,
  };
}
