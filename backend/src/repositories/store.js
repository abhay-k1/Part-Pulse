import {
  DEMO_FACTORIES,
  DEMO_SUPPLIERS,
  FALLBACK_OPTIONS,
  buildSeedListings,
  buildSeedUsers,
} from '../data/seedData.js';

/**
 * In-memory seeded repository store.
 * Keeps hackathon/local runs zero-config while providing atomic, test-resettable state.
 */
function createInitialState() {
  const now = Date.now();
  return {
    users: buildSeedUsers(),
    factories: structuredClone(DEMO_FACTORIES),
    suppliers: structuredClone(DEMO_SUPPLIERS),
    listings: buildSeedListings(now),
    fallbacks: structuredClone(FALLBACK_OPTIONS),
    requests: [],
    whatsappMessages: [
      {
        id: 'wa-1',
        sender: 'system',
        supplierId: null,
        text: 'PartPulse WhatsApp Bridge ready. Suppliers can reply ACCEPT, DECLINE, or OUT OF STOCK to any anonymous ping.',
        timestamp: new Date(now - 5 * 60 * 1000).toISOString(),
      },
    ],
  };
}

let state = createInitialState();

export function getStore() {
  return state;
}

export function resetStore() {
  state = createInitialState();
  return state;
}
