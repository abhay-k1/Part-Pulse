/**
 * Sends a standardized JSON success envelope.
 * @param {import('express').Response} res
 * @param {number} statusCode
 * @param {string} message
 * @param {Record<string, unknown>} [data]
 */
export function sendSuccess(res, statusCode, message, data = {}) {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
}
