import { validationResult } from 'express-validator';
import { AppError } from '../utils/AppError.js';

/**
 * Converts express-validator failures into a 422 AppError.
 */
export function validate(req, _res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) return next();

  const errors = result.array().map((err) => ({
    field: err.path,
    message: err.msg,
  }));

  return next(new AppError(422, 'Validation failed', errors));
}

/**
 * Collapses login validation failures into a generic 401 to prevent enumeration.
 */
export function validateLogin(req, _res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) return next();
  return next(new AppError(401, 'Invalid credentials'));
}
