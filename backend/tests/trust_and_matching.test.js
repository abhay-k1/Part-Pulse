import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { computeTrustScore } from '../src/services/trust.service.js';
import { matchSupplierListings, normalizePartQuery } from '../src/services/matching.service.js';
import { DEMO_FACTORIES, DEMO_SUPPLIERS, buildSeedListings } from '../src/data/seedData.js';
import { classifyRing, haversineDistanceKm } from '../src/utils/geo.js';

describe('Trust score & matching engine', () => {
  it('computes T = 0.40*F + 0.30*R + 0.30*A and marks new suppliers neutral 50', () => {
    const now = Date.now();
    const newSup = DEMO_SUPPLIERS.find((s) => s.isNew);
    const freshListing = { lastVerifiedAt: new Date(now - 60 * 60 * 1000).toISOString() };
    const newTrust = computeTrustScore(newSup, freshListing, now);
    assert.equal(newTrust.isNew, true);
    assert.equal(newTrust.score, 50);

    const kulkarni = DEMO_SUPPLIERS.find((s) => s.id === 'sup-kulkarni');
    const kulkarniTrust = computeTrustScore(
      kulkarni,
      { lastVerifiedAt: new Date(now - 12 * 60 * 1000).toISOString() },
      now,
    );
    assert.equal(kulkarniTrust.isNew, false);
    assert.equal(kulkarniTrust.isStale, false);
    assert.ok(kulkarniTrust.score >= 95);
  });

  it('decays stale 31-day records and ranks nearby fresh safe equivalent ahead of stale exact match', () => {
    const now = Date.now();
    const factory = DEMO_FACTORIES[0]; // Bhosale Plant 2
    const listings = buildSeedListings(now);

    const { canonicalSpec, candidates } = matchSupplierListings({
      query: '6204-2RS',
      quantity: 4,
      factory,
      suppliers: DEMO_SUPPLIERS,
      listings,
      urgency: 'critical',
      nowMs: now,
    });

    assert.equal(canonicalSpec.partNumber, '6204-2RS');
    assert.ok(candidates.length >= 3);

    // #1 should be Kulkarni Bearing House (NBC 6204 ZZ, safe equivalent, 3 km, fresh)
    assert.equal(candidates[0].supplierId, 'sup-kulkarni');
    assert.equal(candidates[0].matchType, 'safe_equivalent');

    // Shree Ganesh (6204-2RS exact match, 31 days stale) should be penalized behind Kulkarni
    const ganesh = candidates.find((c) => c.supplierId === 'sup-ganesh');
    assert.ok(ganesh);
    assert.equal(ganesh.trust.isStale, true);
    assert.ok(candidates[0].estimatedRestartMinutes < ganesh.estimatedRestartMinutes);
  });

  it('normalizes messy queries and classifies 5 / 15 / 30 km rings accurately', () => {
    const { spec } = normalizePartQuery('skf 6204');
    assert.equal(spec.partNumber, '6204-2RS');

    assert.equal(classifyRing(3.1), 1);
    assert.equal(classifyRing(12.4), 2);
    assert.equal(classifyRing(24.0), 3);
    assert.equal(classifyRing(35.0), null);

    const dist = haversineDistanceKm(18.6298, 73.8476, 18.6415, 73.8732);
    assert.ok(dist > 2 && dist < 4);
  });
});
