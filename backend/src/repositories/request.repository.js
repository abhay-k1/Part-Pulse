import { randomUUID } from 'node:crypto';
import { getStore } from './store.js';

export async function createRequest(input) {
  const request = {
    id: `req-${randomUUID().slice(0, 8)}`,
    factoryId: input.factoryId,
    partQuery: input.partQuery,
    canonicalPartNumber: input.canonicalPartNumber,
    quantity: input.quantity,
    urgency: input.urgency || 'critical',
    lineNote: input.lineNote || '',
    activeRing: input.activeRing || 1,
    status: 'searching',
    acceptedSupplierId: null,
    acceptedListingId: null,
    engineerApprovedRisky: false,
    deliveryConfirmed: false,
    partWasActuallyThere: null,
    pings: input.pings || [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  getStore().requests.unshift(request);
  return request;
}

export async function listRequestsByFactory(factoryId) {
  return getStore().requests.filter((r) => r.factoryId === factoryId);
}

export async function listAllRequests() {
  return getStore().requests;
}

export async function findRequestById(requestId) {
  return getStore().requests.find((r) => r.id === requestId) || null;
}

export async function findRequestByIdAndFactory(requestId, factoryId) {
  return (
    getStore().requests.find((r) => r.id === requestId && r.factoryId === factoryId) || null
  );
}

export async function appendWhatsappMessage({ sender, supplierId = null, text }) {
  const msg = {
    id: `wa-${randomUUID().slice(0, 8)}`,
    sender,
    supplierId,
    text,
    timestamp: new Date().toISOString(),
  };
  getStore().whatsappMessages.push(msg);
  return msg;
}

export async function listWhatsappMessages() {
  return getStore().whatsappMessages;
}
