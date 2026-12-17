import { PARTS_CATALOG } from '../data/partsCatalog.js';
import { classifyRing, estimatePickupEtaMinutes, haversineDistanceKm } from '../utils/geo.js';
import { computeTrustScore } from './trust.service.js';

function tokenize(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

/**
 * Resolves a messy/partial part query to the best canonical PartSpec in the catalog.
 * @param {string} query
 * @returns {{ spec: import('../types/domain.js').PartSpec | null, confidence: number }}
 */
export function normalizePartQuery(query) {
  const raw = String(query || '').trim().toLowerCase();
  if (!raw) return { spec: null, confidence: 0 };

  // 1. Exact partNumber or exact alias match
  for (const spec of PARTS_CATALOG) {
    if (spec.partNumber.toLowerCase() === raw) {
      return { spec, confidence: 1 };
    }
    if (spec.aliases.some((alias) => alias.toLowerCase() === raw)) {
      return { spec, confidence: 0.96 };
    }
  }

  // 2. Substring or token-overlap fuzzy match
  const queryTokens = tokenize(raw);
  let bestSpec = null;
  let bestScore = 0;

  for (const spec of PARTS_CATALOG) {
    const haystack = [
      spec.partNumber,
      spec.name,
      spec.specSummary,
      spec.category,
      ...spec.aliases,
    ]
      .join(' ')
      .toLowerCase();

    if (haystack.includes(raw)) {
      const score = 0.9;
      if (score > bestScore) {
        bestScore = score;
        bestSpec = spec;
      }
      continue;
    }

    const haystackTokens = new Set(tokenize(haystack));
    const matches = queryTokens.filter(
      (t) => haystackTokens.has(t) || [...haystackTokens].some((h) => h.includes(t)),
    ).length;
    const score = queryTokens.length > 0 ? matches / queryTokens.length : 0;

    if (score > bestScore) {
      bestScore = score;
      bestSpec = spec;
    }
  }

  if (bestScore >= 0.45 && bestSpec) {
    return { spec: bestSpec, confidence: Math.round(bestScore * 100) / 100 };
  }
  return { spec: null, confidence: 0 };
}

/**
 * Matches all supplier listings against a canonical part or query, labels exact/safe/risky,
 * computes trust + estimated line restart time, and sorts fastest restart first.
 */
export function matchSupplierListings({
  query,
  quantity = 1,
  factory,
  suppliers,
  listings,
  urgency = 'critical',
  nowMs = Date.now(),
}) {
  const { spec } = normalizePartQuery(query);
  const supplierById = new Map(suppliers.map((s) => [s.id, s]));
  const substituteMap = new Map();

  if (spec) {
    for (const sub of spec.substitutes) {
      substituteMap.set(sub.partNumber.toUpperCase(), sub);
    }
  }

  const normalizedRaw = String(query || '').trim().toUpperCase();
  const candidates = [];

  for (const listing of listings) {
    if (listing.quantity <= 0) continue;

    const supplier = supplierById.get(listing.supplierId);
    if (!supplier) continue;

    const listingPart = listing.partNumber.toUpperCase();
    let matchType = null;
    let matchReason = '';
    let verifyMinutes = 0;

    if (spec && listingPart === spec.partNumber.toUpperCase()) {
      matchType = 'exact_match';
      matchReason = `Exact match · ${spec.specSummary}`;
      verifyMinutes = 0;
    } else if (spec && substituteMap.has(listingPart)) {
      const sub = substituteMap.get(listingPart);
      matchType = sub.type;
      matchReason = sub.reason;
      verifyMinutes = sub.verifyMinutes;
    } else if (!spec && normalizedRaw && listingPart.includes(normalizedRaw)) {
      matchType = 'exact_match';
      matchReason = 'Direct part number match';
      verifyMinutes = 0;
    }

    if (!matchType) continue;

    const distanceKm = haversineDistanceKm(
      factory.lat,
      factory.lon,
      supplier.lat,
      supplier.lon,
    );
    const ring = classifyRing(distanceKm);
    if (!ring) continue;

    const trust = computeTrustScore(supplier, listing, nowMs);
    const pickupEtaMinutes = estimatePickupEtaMinutes(distanceKm, urgency);

    // Stale stock (>14 days unconfirmed) adds phone-verification & re-check time
    const staleVerifyPenaltyMinutes = trust.isStale ? 200 : 0;
    const estimatedRestartMinutes =
      pickupEtaMinutes + verifyMinutes + staleVerifyPenaltyMinutes;

    candidates.push({
      listingId: listing.id,
      supplierId: supplier.id,
      partNumber: listing.partNumber,
      displayName: listing.displayName,
      quantityAvailable: listing.quantity,
      meetsQuantity: listing.quantity >= quantity,
      condition: listing.condition,
      priceInr: listing.priceInr,
      lastVerifiedAt: listing.lastVerifiedAt,
      matchType,
      matchReason,
      requiresEngineerApproval: matchType === 'risky_substitute',
      distanceKm,
      ring,
      pickupEtaMinutes,
      verifyMinutes: verifyMinutes + staleVerifyPenaltyMinutes,
      estimatedRestartMinutes,
      trust,
    });
  }

  // Primary sort: fastest estimated restart time; tie-breaker: highest trust score
  candidates.sort((a, b) => {
    if (a.estimatedRestartMinutes !== b.estimatedRestartMinutes) {
      return a.estimatedRestartMinutes - b.estimatedRestartMinutes;
    }
    return b.trust.score - a.trust.score;
  });

  return {
    canonicalSpec: spec,
    candidates,
  };
}
