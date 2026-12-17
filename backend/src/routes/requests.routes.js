import { Router } from 'express';
import {
  acceptOffer,
  confirmDelivery,
  createEmergencyRequest,
  getOverview,
  getRequest,
  getWhatsappFeed,
  listRequests,
  postWhatsappMessage,
  widenRequest,
} from '../controllers/requests.controller.js';
import { validate } from '../middleware/validate.middleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  acceptOfferValidator,
  confirmDeliveryValidator,
  createRequestValidator,
  requestIdParamValidator,
  widenRingValidator,
} from '../validators/requests.validator.js';

const router = Router();

router.get('/overview', asyncHandler(getOverview));
router.get('/whatsapp/feed', asyncHandler(getWhatsappFeed));
router.post('/whatsapp/messages', asyncHandler(postWhatsappMessage));

router.get('/', asyncHandler(listRequests));
router.post('/', createRequestValidator, validate, asyncHandler(createEmergencyRequest));
router.get('/:requestId', requestIdParamValidator, validate, asyncHandler(getRequest));
router.post('/:requestId/widen', widenRingValidator, validate, asyncHandler(widenRequest));
router.post('/:requestId/accept', acceptOfferValidator, validate, asyncHandler(acceptOffer));
router.post(
  '/:requestId/confirm-delivery',
  confirmDeliveryValidator,
  validate,
  asyncHandler(confirmDelivery),
);

export default router;
