import { Router } from 'express';
import {
  addListing,
  confirmListing,
  getSupplierPortal,
  getSuppliersList,
  removeListing,
  respondToPing,
  uploadCsvListings,
} from '../controllers/suppliers.controller.js';
import { validate } from '../middleware/validate.middleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  bulkCsvValidator,
  confirmListingValidator,
  createListingValidator,
  listingIdParamValidator,
  respondPingValidator,
  supplierIdParamValidator,
} from '../validators/suppliers.validator.js';

const router = Router();

router.get('/', asyncHandler(getSuppliersList));
router.get('/:supplierId/portal', supplierIdParamValidator, validate, asyncHandler(getSupplierPortal));
router.post('/:supplierId/listings', createListingValidator, validate, asyncHandler(addListing));
router.post('/:supplierId/listings/csv', bulkCsvValidator, validate, asyncHandler(uploadCsvListings));
router.patch(
  '/:supplierId/listings/:listingId/confirm',
  confirmListingValidator,
  validate,
  asyncHandler(confirmListing),
);
router.delete(
  '/:supplierId/listings/:listingId',
  listingIdParamValidator,
  validate,
  asyncHandler(removeListing),
);
router.post(
  '/:supplierId/pings/:requestId/respond',
  respondPingValidator,
  validate,
  asyncHandler(respondToPing),
);

export default router;
