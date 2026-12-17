/**
 * @typedef {Object} ApiErrorItem
 * @property {string} [field]
 * @property {string} message
 */

/**
 * @typedef {Object} ApiSuccessEnvelope
 * @property {true} success
 * @property {string} message
 * @property {Record<string, unknown>} data
 */

/**
 * @typedef {Object} ApiErrorEnvelope
 * @property {false} success
 * @property {string} message
 * @property {ApiErrorItem[]} errors
 */

export {};
