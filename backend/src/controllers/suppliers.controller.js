import { AppError } from '../utils/AppError.js';
import { sendSuccess } from '../utils/apiResponse.js';
import {
  confirmListingByIdAndSupplier,
  createListing,
  deleteListingByIdAndSupplier,
  findFactoryById,
  findSupplierById,
  listAllListings,
  listListingsBySupplier,
  listSuppliers,
} from '../repositories/supplier.repository.js';
import { appendWhatsappMessage, listAllRequests } from '../repositories/request.repository.js';
import { computeTrustScore } from '../services/trust.service.js';
import { matchSupplierListings } from '../services/matching.service.js';
import { formatSupplierPingView } from '../services/ripple.service.js';

export async function getSuppliersList(_req, res) {
  const [suppliers, listings] = await Promise.all([listSuppliers(), listAllListings()]);
  const enriched = suppliers.map((s) => {
    const ownListings = listings.filter((l) => l.supplierId === s.id);
    const freshestListing = ownListings[0] || null;
    const trust = computeTrustScore(s, freshestListing);
    return {
      id: s.id,
      name: s.name,
      area: s.area,
      type: s.type,
      lat: s.lat,
      lon: s.lon,
      listingCount: ownListings.length,
      trust,
    };
  });

  return sendSuccess(res, 200, 'Suppliers list', { suppliers: enriched });
}

export async function getSupplierPortal(req, res) {
  const supplier = await findSupplierById(req.params.supplierId);
  if (!supplier) {
    throw new AppError(404, 'Supplier not found');
  }

  const [ownListings, requests, allSuppliers, allListings] = await Promise.all([
    listListingsBySupplier(supplier.id),
    listAllRequests(),
    listSuppliers(),
    listAllListings(),
  ]);

  const listingsWithTrust = ownListings.map((listing) => ({
    ...listing,
    trust: computeTrustScore(supplier, listing),
  }));

  const baseTrust = computeTrustScore(supplier, ownListings[0] || null);

  const inbox = [];
  for (const request of requests) {
    const ping = request.pings.find((p) => p.supplierId === supplier.id);
    if (!ping) continue;

    const factory = await findFactoryById(request.factoryId);
    const { candidates } = matchSupplierListings({
      query: request.partQuery,
      quantity: request.quantity,
      factory,
      suppliers: allSuppliers,
      listings: allListings,
      urgency: request.urgency,
    });
    const candidate = candidates.find((c) => c.supplierId === supplier.id);

    inbox.push(
      formatSupplierPingView({
        ping,
        request,
        factory,
        candidate,
      }),
    );
  }

  return sendSuccess(res, 200, 'Supplier portal loaded', {
    supplier: {
      id: supplier.id,
      name: supplier.name,
      area: supplier.area,
      type: supplier.type,
      medianReplyMinutes: supplier.medianReplyMinutes,
      confirmedDeliveries: supplier.confirmedDeliveries,
      accurateDeliveries: supplier.accurateDeliveries,
      isNew: supplier.isNew,
      trust: baseTrust,
    },
    listings: listingsWithTrust,
    inbox,
  });
}

export async function addListing(req, res) {
  const supplier = await findSupplierById(req.params.supplierId);
  if (!supplier) {
    throw new AppError(404, 'Supplier not found');
  }

  const listing = await createListing({
    supplierId: supplier.id,
    ...req.body,
  });

  return sendSuccess(res, 201, 'Inventory listing added', {
    listing: {
      ...listing,
      trust: computeTrustScore(supplier, listing),
    },
  });
}

export async function confirmListing(req, res) {
  const supplier = await findSupplierById(req.params.supplierId);
  if (!supplier) {
    throw new AppError(404, 'Supplier not found');
  }

  const updated = await confirmListingByIdAndSupplier(
    req.params.listingId,
    supplier.id,
    req.body || {},
  );
  if (!updated) {
    throw new AppError(404, 'Listing not found for this supplier');
  }

  return sendSuccess(res, 200, 'Stock confirmed', {
    listing: {
      ...updated,
      trust: computeTrustScore(supplier, updated),
    },
  });
}

export async function removeListing(req, res) {
  const removed = await deleteListingByIdAndSupplier(
    req.params.listingId,
    req.params.supplierId,
  );
  if (!removed) {
    throw new AppError(404, 'Listing not found for this supplier');
  }
  return sendSuccess(res, 200, 'Listing removed', { listingId: removed.id });
}

export async function uploadCsvListings(req, res) {
  const supplier = await findSupplierById(req.params.supplierId);
  if (!supplier) {
    throw new AppError(404, 'Supplier not found');
  }

  const lines = String(req.body.csvText || '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const created = [];
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (i === 0 && line.toLowerCase().includes('part')) continue; // skip header row

    const [partNumber, displayName, qtyRaw, conditionRaw, priceRaw] = line
      .split(',')
      .map((s) => s.trim());
    if (!partNumber) continue;

    const quantity = Math.max(0, Number.parseInt(qtyRaw || '1', 10) || 1);
    const condition = ['New', 'Used', 'Refurbished'].includes(conditionRaw)
      ? conditionRaw
      : 'New';
    const priceInr = Math.max(0, Number.parseFloat(priceRaw || '0') || 0);

    const listing = await createListing({
      supplierId: supplier.id,
      partNumber,
      displayName: displayName || partNumber,
      quantity,
      condition,
      priceInr,
    });
    created.push({
      ...listing,
      trust: computeTrustScore(supplier, listing),
    });
  }

  if (created.length === 0) {
    throw new AppError(422, 'No valid rows found in CSV');
  }

  return sendSuccess(res, 201, `Imported ${created.length} stock item(s)`, {
    importedCount: created.length,
    listings: created,
  });
}

export async function respondToPing(req, res) {
  const supplier = await findSupplierById(req.params.supplierId);
  if (!supplier) {
    throw new AppError(404, 'Supplier not found');
  }

  const allRequests = await listAllRequests();
  const request = allRequests.find((r) => r.id === req.params.requestId);
  if (!request) {
    throw new AppError(404, 'Request not found');
  }

  const ping = request.pings.find((p) => p.supplierId === supplier.id);
  if (!ping) {
    throw new AppError(404, 'Ping not found for this supplier');
  }

  const { action, quotedPriceInr, quotedQuantity } = req.body;
  const nowIso = new Date().toISOString();

  if (action === 'accept') {
    ping.status = 'accepted';
    ping.respondedAt = nowIso;
    if (quotedPriceInr !== undefined) ping.quotedPriceInr = quotedPriceInr;
    if (quotedQuantity !== undefined) ping.quotedQuantity = quotedQuantity;

    if (request.status === 'searching') {
      request.status = 'accepted';
      request.acceptedSupplierId = supplier.id;
      request.acceptedListingId = ping.listingId;
    }
    request.updatedAt = nowIso;

    await appendWhatsappMessage({
      sender: 'supplier',
      supplierId: supplier.id,
      text: `${supplier.name} accepted ping for ${request.canonicalPartNumber}. Identities unlocked.`,
    });
  } else {
    ping.status = action === 'not_in_stock' ? 'not_in_stock' : 'declined';
    ping.respondedAt = nowIso;
    request.updatedAt = nowIso;
  }

  return sendSuccess(res, 200, `Ping marked as ${ping.status}`, {
    requestId: request.id,
    pingStatus: ping.status,
    requestStatus: request.status,
  });
}
