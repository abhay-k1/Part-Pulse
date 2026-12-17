import { randomUUID } from 'node:crypto';
import { getStore } from './store.js';

export async function listFactories() {
  return getStore().factories;
}

export async function findFactoryById(factoryId) {
  return getStore().factories.find((f) => f.id === factoryId) || null;
}

export async function listSuppliers() {
  return getStore().suppliers;
}

export async function findSupplierById(supplierId) {
  return getStore().suppliers.find((s) => s.id === supplierId) || null;
}

export async function listAllListings() {
  return getStore().listings;
}

export async function listListingsBySupplier(supplierId) {
  return getStore().listings.filter((l) => l.supplierId === supplierId);
}

/**
 * Finds a single listing scoped strictly to its owning supplier.
 * @param {string} listingId
 * @param {string} supplierId
 */
export async function findListingByIdAndSupplier(listingId, supplierId) {
  return (
    getStore().listings.find((l) => l.id === listingId && l.supplierId === supplierId) || null
  );
}

export async function findListingById(listingId) {
  return getStore().listings.find((l) => l.id === listingId) || null;
}

/**
 * Creates a new supplier inventory listing.
 * @param {{ supplierId: string, partNumber: string, displayName: string, quantity: number, condition: string, priceInr: number }} input
 */
export async function createListing(input) {
  const listing = {
    id: `lst-${randomUUID().slice(0, 8)}`,
    supplierId: input.supplierId,
    partNumber: input.partNumber.trim().toUpperCase(),
    displayName: input.displayName.trim(),
    quantity: Number(input.quantity),
    condition: input.condition || 'New',
    priceInr: Number(input.priceInr),
    lastVerifiedAt: new Date().toISOString(),
  };
  getStore().listings.unshift(listing);
  return listing;
}

/**
 * One-tap stock confirmation/update scoped to owning supplier.
 * @param {string} listingId
 * @param {string} supplierId
 * @param {{ quantity?: number, priceInr?: number, condition?: string }} [patch]
 */
export async function confirmListingByIdAndSupplier(listingId, supplierId, patch = {}) {
  const listing = await findListingByIdAndSupplier(listingId, supplierId);
  if (!listing) return null;

  if (patch.quantity !== undefined) listing.quantity = Number(patch.quantity);
  if (patch.priceInr !== undefined) listing.priceInr = Number(patch.priceInr);
  if (patch.condition !== undefined) listing.condition = patch.condition;
  listing.lastVerifiedAt = new Date().toISOString();
  return listing;
}

export async function deleteListingByIdAndSupplier(listingId, supplierId) {
  const store = getStore();
  const idx = store.listings.findIndex((l) => l.id === listingId && l.supplierId === supplierId);
  if (idx === -1) return null;
  const [removed] = store.listings.splice(idx, 1);
  return removed;
}

export async function updateSupplierDeliveryStats(supplierId, { wasAccurate, replyMinutes }) {
  const supplier = await findSupplierById(supplierId);
  if (!supplier) return null;
  supplier.confirmedDeliveries += 1;
  if (wasAccurate) supplier.accurateDeliveries += 1;
  if (typeof replyMinutes === 'number' && replyMinutes > 0) {
    supplier.medianReplyMinutes = Math.round((supplier.medianReplyMinutes + replyMinutes) / 2);
  }
  supplier.isNew = false;
  return supplier;
}

export async function listFallbacks() {
  return getStore().fallbacks;
}
