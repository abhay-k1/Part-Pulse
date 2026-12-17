import { body, param } from 'express-validator';
import { REQUEST_URGENCIES } from '../models/request.model.js';

export const createRequestValidator = [
  body('partQuery')
    .trim()
    .isLength({ min: 2, max: 160 })
    .withMessage('Part name or number is required (2-160 characters)')
    .bail(),
  body('quantity')
    .isInt({ min: 1, max: 1000 })
    .withMessage('Quantity must be an integer between 1 and 1000')
    .toInt(),
  body('urgency')
    .optional()
    .isIn(REQUEST_URGENCIES)
    .withMessage('Urgency must be critical, high, or normal'),
  body('factoryId')
    .optional()
    .trim()
    .isLength({ min: 2, max: 60 })
    .withMessage('Invalid factoryId'),
  body('lineNote')
    .optional()
    .trim()
    .isLength({ max: 240 })
    .withMessage('Line note must be 240 characters or fewer'),
];

export const requestIdParamValidator = [
  param('requestId')
    .trim()
    .matches(/^[a-zA-Z0-9_-]{3,64}$/)
    .withMessage('Invalid request ID'),
];

export const acceptOfferValidator = [
  ...requestIdParamValidator,
  body('supplierId').trim().notEmpty().withMessage('supplierId is required'),
  body('listingId').trim().notEmpty().withMessage('listingId is required'),
  body('engineerApprovedRisky').optional().isBoolean(),
];

export const confirmDeliveryValidator = [
  ...requestIdParamValidator,
  body('wasAccurate').isBoolean().withMessage('wasAccurate boolean is required'),
];

export const widenRingValidator = [
  ...requestIdParamValidator,
  body('targetRing')
    .optional()
    .isInt({ min: 2, max: 3 })
    .withMessage('targetRing must be 2 or 3')
    .toInt(),
];
