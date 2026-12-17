import { AppError } from '../utils/AppError.js';
import { sendSuccess } from '../utils/apiResponse.js';
import {
  findFactoryById,
  listAllListings,
  listFactories,
  listFallbacks,
  listSuppliers,
  updateSupplierDeliveryStats,
} from '../repositories/supplier.repository.js';
import {
  appendWhatsappMessage,
  createRequest,
  findRequestById,
  listAllRequests,
  listWhatsappMessages,
} from '../repositories/request.repository.js';
import { matchSupplierListings } from '../services/matching.service.js';
import {
  buildInitialPings,
  computeDowntimeSavings,
  formatFactoryOfferView,
  widenPings,
} from '../services/ripple.service.js';

async function hydrateRequest(request) {
  const [factories, suppliers, listings, fallbacks] = await Promise.all([
    listFactories(),
    listSuppliers(),
    listAllListings(),
    listFallbacks(),
  ]);

  const factory = factories.find((f) => f.id === request.factoryId) || factories[0];
  const supplierById = new Map(suppliers.map((s) => [s.id, s]));
  const pingBySupplierId = new Map(request.pings.map((p) => [p.supplierId, p]));

  const { canonicalSpec, candidates } = matchSupplierListings({
    query: request.partQuery,
    quantity: request.quantity,
    factory,
    suppliers,
    listings,
    urgency: request.urgency,
  });

  const visibleCandidates = candidates.filter((c) => c.ring <= request.activeRing);
  const offers = visibleCandidates.map((candidate) =>
    formatFactoryOfferView({
      candidate,
      ping: pingBySupplierId.get(candidate.supplierId),
      request,
      supplier: supplierById.get(candidate.supplierId),
    }),
  );

  const chosenOffer =
    offers.find(
      (o) =>
        o.supplierId === request.acceptedSupplierId &&
        o.listingId === request.acceptedListingId,
    ) ||
    offers[0] ||
    null;

  const savings = computeDowntimeSavings(chosenOffer, factory);

  const ringStats = [1, 2, 3].map((ring) => {
    const ringKm = ring === 1 ? 5 : ring === 2 ? 15 : 30;
    const pinged = request.pings.filter((p) => p.ring === ring);
    return {
      ring,
      radiusKm: ringKm,
      active: request.activeRing >= ring,
      askedCount: pinged.length,
      acceptedCount: pinged.filter((p) => p.status === 'accepted').length,
      declinedCount: pinged.filter(
        (p) => p.status === 'declined' || p.status === 'not_in_stock',
      ).length,
    };
  });

  return {
    id: request.id,
    factory: {
      id: factory.id,
      name: factory.name,
      area: factory.area,
      lat: factory.lat,
      lon: factory.lon,
    },
    partQuery: request.partQuery,
    canonicalPartNumber: request.canonicalPartNumber,
    canonicalSpec,
    quantity: request.quantity,
    urgency: request.urgency,
    lineNote: request.lineNote,
    activeRing: request.activeRing,
    status: request.status,
    acceptedSupplierId: request.acceptedSupplierId,
    acceptedListingId: request.acceptedListingId,
    engineerApprovedRisky: request.engineerApprovedRisky,
    deliveryConfirmed: request.deliveryConfirmed,
    partWasActuallyThere: request.partWasActuallyThere,
    createdAt: request.createdAt,
    updatedAt: request.updatedAt,
    ringStats,
    offers,
    downtimeSavings: savings,
    fallbacks,
  };
}

export async function getOverview(_req, res) {
  const [factories, suppliers, requests] = await Promise.all([
    listFactories(),
    listSuppliers(),
    listAllRequests(),
  ]);
  return sendSuccess(res, 200, 'Cluster overview', {
    clusterName: 'Pune MIDC Pilot (Bhosari · Pimpri · Chakan · Talegaon)',
    factories,
    supplierCount: suppliers.length,
    activeRequestCount: requests.length,
  });
}

export async function createEmergencyRequest(req, res) {
  const {
    partQuery,
    quantity,
    urgency = 'critical',
    factoryId = 'fac-bhosale',
    lineNote = '',
  } = req.body;

  const factory = await findFactoryById(factoryId);
  if (!factory) {
    throw new AppError(404, 'Factory not found');
  }

  const [suppliers, listings] = await Promise.all([listSuppliers(), listAllListings()]);
  const { canonicalSpec, candidates } = matchSupplierListings({
    query: partQuery,
    quantity,
    factory,
    suppliers,
    listings,
    urgency,
  });

  const { activeRing, pings } = buildInitialPings(candidates);
  const request = await createRequest({
    factoryId: factory.id,
    partQuery,
    canonicalPartNumber: canonicalSpec?.partNumber || partQuery.toUpperCase(),
    quantity,
    urgency,
    lineNote,
    activeRing,
    pings,
  });

  await appendWhatsappMessage({
    sender: 'system',
    text: `New anonymous ping [${request.id}]: ${request.canonicalPartNumber} · qty ${request.quantity} · Ring ${activeRing} (${activeRing === 1 ? '0-5 km' : activeRing === 2 ? '0-15 km' : '0-30 km'}) · ${pings.length} supplier(s) asked.`,
  });

  const hydrated = await hydrateRequest(request);
  return sendSuccess(res, 201, 'Emergency request dispatched', { request: hydrated });
}

export async function listRequests(_req, res) {
  const requests = await listAllRequests();
  const hydrated = await Promise.all(requests.map((r) => hydrateRequest(r)));
  return sendSuccess(res, 200, 'Requests list', { requests: hydrated });
}

export async function getRequest(req, res) {
  const request = await findRequestById(req.params.requestId);
  if (!request) {
    throw new AppError(404, 'Request not found');
  }
  const hydrated = await hydrateRequest(request);
  return sendSuccess(res, 200, 'Request details', { request: hydrated });
}

export async function widenRequest(req, res) {
  const request = await findRequestById(req.params.requestId);
  if (!request) {
    throw new AppError(404, 'Request not found');
  }

  const nextRing = req.body.targetRing || Math.min(3, request.activeRing + 1);
  if (nextRing <= request.activeRing) {
    const hydrated = await hydrateRequest(request);
    return sendSuccess(res, 200, 'Ring already active', { request: hydrated });
  }

  const [factory, suppliers, listings] = await Promise.all([
    findFactoryById(request.factoryId),
    listSuppliers(),
    listAllListings(),
  ]);

  const { candidates } = matchSupplierListings({
    query: request.partQuery,
    quantity: request.quantity,
    factory,
    suppliers,
    listings,
    urgency: request.urgency,
  });

  request.activeRing = nextRing;
  request.pings = widenPings(request.pings, candidates, nextRing);
  request.updatedAt = new Date().toISOString();

  await appendWhatsappMessage({
    sender: 'system',
    text: `Ripple widened to Ring ${nextRing} (${nextRing === 2 ? '15 km' : '30 km'}) for ${request.canonicalPartNumber}. Total suppliers asked: ${request.pings.length}.`,
  });

  const hydrated = await hydrateRequest(request);
  return sendSuccess(res, 200, `Widened search to Ring ${nextRing}`, { request: hydrated });
}

export async function acceptOffer(req, res) {
  const request = await findRequestById(req.params.requestId);
  if (!request) {
    throw new AppError(404, 'Request not found');
  }

  const { supplierId, listingId, engineerApprovedRisky = false } = req.body;
  const [factory, suppliers, listings] = await Promise.all([
    findFactoryById(request.factoryId),
    listSuppliers(),
    listAllListings(),
  ]);

  const { candidates } = matchSupplierListings({
    query: request.partQuery,
    quantity: request.quantity,
    factory,
    suppliers,
    listings,
    urgency: request.urgency,
  });

  const chosen = candidates.find(
    (c) => c.supplierId === supplierId && c.listingId === listingId,
  );
  if (!chosen) {
    throw new AppError(404, 'Matching offer not found');
  }

  if (chosen.matchType === 'risky_substitute' && !engineerApprovedRisky) {
    throw new AppError(
      422,
      'Risky substitute requires explicit engineer approval before acceptance',
      [{ field: 'engineerApprovedRisky', message: 'Engineer approval required' }],
    );
  }

  let ping = request.pings.find((p) => p.supplierId === supplierId);
  if (!ping) {
    ping = {
      supplierId,
      listingId,
      ring: chosen.ring,
      status: 'accepted',
      pingedAt: new Date().toISOString(),
      respondedAt: new Date().toISOString(),
      quotedPriceInr: chosen.priceInr,
      quotedQuantity: chosen.quantityAvailable,
    };
    request.pings.push(ping);
  } else {
    ping.status = 'accepted';
    ping.respondedAt = ping.respondedAt || new Date().toISOString();
  }

  request.acceptedSupplierId = supplierId;
  request.acceptedListingId = listingId;
  request.engineerApprovedRisky = Boolean(engineerApprovedRisky);
  request.status = 'accepted';
  request.updatedAt = new Date().toISOString();

  await appendWhatsappMessage({
    sender: 'system',
    supplierId,
    text: `Offer accepted for ${request.canonicalPartNumber}. Identities unlocked for both ${factory.name} and the supplier.`,
  });

  const hydrated = await hydrateRequest(request);
  return sendSuccess(res, 200, 'Offer accepted and identities unlocked', { request: hydrated });
}

export async function confirmDelivery(req, res) {
  const request = await findRequestById(req.params.requestId);
  if (!request) {
    throw new AppError(404, 'Request not found');
  }
  if (!request.acceptedSupplierId) {
    throw new AppError(400, 'Cannot confirm delivery before accepting a supplier');
  }

  const { wasAccurate } = req.body;
  request.deliveryConfirmed = true;
  request.partWasActuallyThere = Boolean(wasAccurate);
  request.status = 'confirmed';
  request.updatedAt = new Date().toISOString();

  await updateSupplierDeliveryStats(request.acceptedSupplierId, {
    wasAccurate: Boolean(wasAccurate),
    replyMinutes: 4,
  });

  const hydrated = await hydrateRequest(request);
  return sendSuccess(res, 200, 'Delivery confirmed and trust score updated', {
    request: hydrated,
  });
}

export async function getWhatsappFeed(_req, res) {
  const messages = await listWhatsappMessages();
  return sendSuccess(res, 200, 'WhatsApp simulation feed', { messages });
}

export async function postWhatsappMessage(req, res) {
  const { text = '', requestId = null, supplierId = 'sup-kulkarni' } = req.body || {};
  const trimmed = String(text).trim();
  if (!trimmed) {
    throw new AppError(422, 'Message text is required');
  }

  await appendWhatsappMessage({ sender: 'supplier', supplierId, text: trimmed });

  const upper = trimmed.toUpperCase();
  const allReqs = await listAllRequests();
  const targetReq =
    (requestId ? allReqs.find((r) => r.id === requestId) : allReqs[0]) || null;

  if (targetReq && (upper.includes('ACCEPT') || upper === 'YES')) {
    const ping = targetReq.pings.find((p) => p.supplierId === supplierId);
    if (ping) {
      ping.status = 'accepted';
      ping.respondedAt = new Date().toISOString();
    }
    targetReq.acceptedSupplierId = supplierId;
    targetReq.acceptedListingId = ping?.listingId || targetReq.acceptedListingId;
    targetReq.status = 'accepted';
    targetReq.updatedAt = new Date().toISOString();

    await appendWhatsappMessage({
      sender: 'bot',
      supplierId,
      text: `Confirmed! Request ${targetReq.id} marked ACCEPTED. Factory contact details are now unlocked on your dashboard.`,
    });
  } else if (targetReq && (upper.includes('DECLINE') || upper.includes('OUT OF STOCK'))) {
    const ping = targetReq.pings.find((p) => p.supplierId === supplierId);
    if (ping) {
      ping.status = upper.includes('OUT') ? 'not_in_stock' : 'declined';
      ping.respondedAt = new Date().toISOString();
    }
    await appendWhatsappMessage({
      sender: 'bot',
      supplierId,
      text: `Noted (${upper.includes('OUT') ? 'Out of stock' : 'Declined'}). PartPulse will not ask you again for this request.`,
    });
  } else {
    await appendWhatsappMessage({
      sender: 'bot',
      text: 'PartPulse Bot: Reply ACCEPT, DECLINE, or OUT OF STOCK on an active ping, or open the Request screen to start a 5/15/30 km ripple search.',
    });
  }

  const messages = await listWhatsappMessages();
  return sendSuccess(res, 200, 'WhatsApp message processed', { messages });
}
