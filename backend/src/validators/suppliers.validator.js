import { body, param } from 'express-validator';
import { PART_CONDITIONS } from '../models/supplier.model.js';

export const supplierIdParamValidator = [
  param('supplierId')
    .trim()
    .matches(/^[a-zA-Z0-9_-]{3,64}$/)
    .withMessage('Invalid supplier ID'),
];

export const listingIdParamValidator = [
  ...supplierIdParamValidator,
  param('listingId')
    .trim()
    .matches(/^[a-zA-Z0-9_-]{3,64}$/)
    .withMessage('Invalid listing ID'),
];

export const createListingValidator = [
  ...supplierIdParamValidator,
  body('partNumber')
    .trim()
    .isLength({ min: 2, max: 60 })
    .withMessage('Part number is required (2-60 chars)'),
  body('displayName')
    .trim()
    .isLength({ min: 2, max: 140 })
    .withMessage('Display name is required (2-140 chars)'),
  body('quantity')
    .isInt({ min: 0, max: 100000 })
    .withMessage('Quantity must be a non-negative integer')
    .toInt(),
  body('condition')
    .isIn(PART_CONDITIONS)
    .withMessage('Condition must be New, Used, or Refurbished'),
  body('priceInr')
    .isFloat({ min: 0, max: 10000000 })
    .withMessage('Price must be a non-negative number')
    .toFloat(),
];

export const confirmListingValidator = [
  ...listingIdParamValidator,
  body('quantity').optional().isInt({ min: 0, max: 100000 }).toInt(),
  body('priceInr').optional().isFloat({ min: 0, max: 10000000 }).toFloat(),
  body('condition').optional().isIn(PART_CONDITIONS),
];

export const bulkCsvValidator = [
  ...supplierIdParamValidator,
  body('csvText')
    .isString()
    .isLength({ min: 5, max: 50000 })
    .withMessage('csvText is required'),
];

export const respondPingValidator = [
  ...supplierIdParamValidator,
  param('requestId')
    .trim()
    .matches(/^[a-zA-Z0-9_-]{3,64}$/)
    .withMessage('Invalid request ID'),
  body('action')
    .isIn(['accept', 'decline', 'not_in_stock'])
    .withMessage('action must be accept, decline, or not_in_stock'),
  body('quotedPriceInr').optional().isFloat({ min: 0 }).toFloat(),
  body('quotedQuantity').optional().isInt({ min: 1 }).toInt(),
];
