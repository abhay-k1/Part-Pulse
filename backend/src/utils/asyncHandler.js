/**
 * Wraps an async Express route handler so rejected promises forward to errorHandler.
 * @param {Function} fn
 * @returns {import('express').RequestHandler}
 */
export function asyncHandler(fn) {
  return function wrappedHandler(req, res, next) {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
