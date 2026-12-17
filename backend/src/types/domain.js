/**
 * @typedef {'exact_match' | 'safe_equivalent' | 'risky_substitute'} MatchType
 * @typedef {'New' | 'Used' | 'Refurbished'} PartCondition
 * @typedef {'critical' | 'high' | 'normal'} RequestUrgency
 * @typedef {'searching' | 'accepted' | 'confirmed' | 'fallback' | 'cancelled'} RequestStatus
 * @typedef {'pending' | 'accepted' | 'declined' | 'not_in_stock'} PingResponseStatus
 *
 * @typedef {Object} PartSpec
 * @property {string} partNumber
 * @property {string} name
 * @property {string} category
 * @property {string} specSummary
 * @property {string} standard
 * @property {string[]} aliases
 * @property {Array<{ partNumber: string, type: 'safe_equivalent' | 'risky_substitute', reason: string, verifyMinutes: number }>} substitutes
 *
 * @typedef {Object} TrustBreakdown
 * @property {number} score
 * @property {number} freshness
 * @property {number} responsiveness
 * @property {number} accuracy
 * @property {boolean} isNew
 * @property {boolean} isStale
 * @property {number} daysSinceVerified
 */

export {};
