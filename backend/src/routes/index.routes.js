import { Router } from 'express';
import authRoutes from './auth.routes.js';
import partsRoutes from './parts.routes.js';
import requestsRoutes from './requests.routes.js';
import suppliersRoutes from './suppliers.routes.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/parts', partsRoutes);
router.use('/requests', requestsRoutes);
router.use('/suppliers', suppliersRoutes);

export default router;
