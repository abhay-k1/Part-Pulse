import { PARTS_CATALOG } from '../data/partsCatalog.js';
import {
  findFactoryById,
  listAllListings,
  listFactories,
  listSuppliers,
} from '../repositories/supplier.repository.js';
import { digitizeHandwrittenRegister, identifyPartFromPhoto } from '../services/ai.service.js';
import { matchSupplierListings, normalizePartQuery } from '../services/matching.service.js';
import { sendSuccess } from '../utils/apiResponse.js';

export function createPartsController({
  identifyPhotoFn = identifyPartFromPhoto,
  digitizeRegisterFn = digitizeHandwrittenRegister,
} = {}) {
  return {
    async listCatalog(_req, res) {
      return sendSuccess(res, 200, 'Parts catalog', {
        parts: PARTS_CATALOG,
        total: PARTS_CATALOG.length,
      });
    },

    async search(req, res) {
      const query = String(req.query.q || '').trim();
      const quantity = Number.parseInt(String(req.query.quantity || '1'), 10) || 1;
      const factoryId = String(req.query.factoryId || 'fac-bhosale');

      const [factories, suppliers, listings] = await Promise.all([
        listFactories(),
        listSuppliers(),
        listAllListings(),
      ]);
      const factory = (await findFactoryById(factoryId)) || factories[0];
      const { canonicalSpec, candidates } = matchSupplierListings({
        query,
        quantity,
        factory,
        suppliers,
        listings,
      });

      const normalized = normalizePartQuery(query);
      return sendSuccess(res, 200, 'Part matches', {
        query,
        confidence: normalized.confidence,
        canonicalSpec,
        matchCount: candidates.length,
        candidates: candidates.map((c) => ({
          ...c,
          supplierName: 'Verified Supplier (Hidden until accepted)',
        })),
      });
    },

    async identifyPhoto(req, res) {
      const { imageBase64 = '', hint = '' } = req.body || {};
      const result = await identifyPhotoFn({ imageBase64, hint });
      return sendSuccess(res, 200, 'Part identified from photo', {
        identification: result,
      });
    },

    async digitizeRegister(req, res) {
      const { imageBase64 = '', hint = '' } = req.body || {};
      const result = await digitizeRegisterFn({ imageBase64, hint });
      return sendSuccess(res, 200, 'Handwritten register digitized', result);
    },
  };
}

export const partsController = createPartsController();
