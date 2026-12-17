import { env } from '../config/env.js';

/**
 * Centralized Express error handler producing the standard failure JSON envelope.
 */
export function errorHandler(err, _req, res, _next) {
  let statusCode = err.statusCode || 500;
  let message = err.isOperational ? err.message : 'Internal server error';
  let errors = Array.isArray(err.errors) ? err.errors : [];

  if (err.type === 'entity.parse.failed') {
    statusCode = 400;
    message = 'Malformed JSON request body';
  } else if (err.type === 'entity.too.large') {
    statusCode = 413;
    message = 'Request payload exceeds size limit';
  } else if (err.code === 11000) {
    statusCode = 409;
    const dupField = Object.keys(err.keyPattern || {})[0] || 'resource';
    message = `Duplicate value for ${dupField}`;
    errors = [{ field: dupField, message }];
  } else if (err.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid identifier format';
  } else if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Invalid or expired token';
  }

  if (statusCode >= 500 && !env.isTest) {
    console.error('[PartPulse Error]', err.message);
  }

  const payload = {
    success: false,
    message,
    errors,
  };

  if (!env.isProduction && err.stack) {
    payload.stack = err.stack;
  }

  return res.status(statusCode).json(payload);
}
