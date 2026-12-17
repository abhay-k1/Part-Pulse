import { formatRoughDistance } from '../utils/geo.js';

/**
 * Creates initial pings for the first ring that has at least one candidate,
 * ordered by supplier trust score descending.
 */
export function buildInitialPings(candidates, nowIso = new Date().toISOString()) {
  let activeRing = 1;
  let ringCandidates = candidates.filter((c) => c.ring <= 1);

  if (ringCandidates.length === 0) {
    ringCandidates = candidates.filter((c) => c.ring <= 2);
    activeRing = ringCandidates.length > 0 ? 2 : 3;
    if (ringCandidates.length === 0) {
      ringCandidates = candidates.filter((c) => c.ring <= 3);
    }
  }

  const sorted = [...ringCandidates].sort((a, b) => b.trust.score - a.trust.score);
  const pings = sorted.map((c) => ({
    supplierId: c.supplierId,
    listingId: c.listingId,
    ring: c.ring,
    status: 'pending',
    pingedAt: nowIso,
    respondedAt: null,
    quotedPriceInr: c.priceInr,
    quotedQuantity: c.quantityAvailable,
  }));

  return { activeRing, pings };
}

/**
 * Widens an active request to `targetRing` (2 or 3) without re-asking suppliers
 * that already received a ping or declined.
 */
export function widenPings(existingPings, candidates, targetRing, nowIso = new Date().toISOString()) {
  const alreadyAsked = new Set(existingPings.map((p) => p.supplierId));
  const additions = candidates
    .filter((c) => c.ring <= targetRing && !alreadyAsked.has(c.supplierId))
    .sort((a, b) => b.trust.score - a.trust.score)
    .map((c) => ({
      supplierId: c.supplierId,
      listingId: c.listingId,
      ring: c.ring,
      status: 'pending',
      pingedAt: nowIso,
      respondedAt: null,
      quotedPriceInr: c.priceInr,
      quotedQuantity: c.quantityAvailable,
    }));

  return [...existingPings, ...additions];
}

/**
 * Formats a request ping for the supplier inbox.
 * Enforces strict API anonymity: requester identity and contact details are
 * NEVER returned until this supplier's offer is accepted/confirmed.
 */
export function formatSupplierPingView({ ping, request, factory, candidate }) {
  const isUnlocked =
    (request.status === 'accepted' || request.status === 'confirmed') &&
    request.acceptedSupplierId === ping.supplierId;

  return {
    requestId: request.id,
    pingStatus: ping.status,
    requestStatus: request.status,
    ring: ping.ring,
    partQuery: request.partQuery,
    canonicalPartNumber: request.canonicalPartNumber,
    quantity: request.quantity,
    urgency: request.urgency,
    roughDistance: candidate ? formatRoughDistance(candidate.distanceKm) : 'Within 30 km',
    listingId: ping.listingId,
    offeredPartNumber: candidate?.partNumber || request.canonicalPartNumber,
    matchType: candidate?.matchType || 'exact_match',
    pingedAt: ping.pingedAt,
    respondedAt: ping.respondedAt,
    requester: isUnlocked
      ? {
          revealed: true,
          name: factory.name,
          area: factory.area,
          contactName: factory.contactName,
          phone: factory.phone,
        }
      : {
          revealed: false,
          name: 'Anonymous Factory',
          area: 'Identity hidden until accepted',
          contactName: null,
          phone: null,
        },
  };
}

/**
 * Formats a matched offer for the factory dashboard.
 * Supplier identity & phone stay masked until that offer is accepted/confirmed.
 */
export function formatFactoryOfferView({ candidate, ping, request, supplier }) {
  const isRevealed =
    (request.status === 'accepted' || request.status === 'confirmed') &&
    request.acceptedSupplierId === candidate.supplierId;

  return {
    ...candidate,
    pingStatus: ping?.status || 'not_pinged',
    supplier: isRevealed
      ? {
          revealed: true,
          name: supplier.name,
          area: supplier.area,
          contactName: supplier.contactName,
          phone: supplier.phone,
        }
      : {
          revealed: false,
          name: `Verified Supplier (${supplier.type})`,
          area: formatRoughDistance(candidate.distanceKm),
          contactName: null,
          phone: null,
        },
  };
}

/**
 * Estimates downtime saved in hours and INR compared to traditional 9-hour OEM sourcing.
 */
export function computeDowntimeSavings(chosenCandidate, factory) {
  if (!chosenCandidate || !factory) {
    return { hoursSaved: 0, rupeesSaved: 0 };
  }
  const baselineMinutes = 9 * 60; // 9 hours typical offline dealer/OEM sourcing
  const savedMinutes = Math.max(60, baselineMinutes - chosenCandidate.estimatedRestartMinutes);
  const hoursSaved = Math.round((savedMinutes / 60) * 10) / 10;
  const rupeesSaved = Math.round(hoursSaved * (factory.hourlyDowntimeCostInr || 18000));
  return { hoursSaved, rupeesSaved };
}
