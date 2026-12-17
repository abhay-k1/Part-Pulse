import { Router } from 'express';
import { partsController } from '../controllers/parts.controller.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

router.get('/catalog', asyncHandler(partsController.listCatalog));
router.get('/search', asyncHandler(partsController.search));
router.post('/identify-photo', asyncHandler(partsController.identifyPhoto));
router.post('/digitize-register', asyncHandler(partsController.digitizeRegister));

export default router;
