const EARTH_RADIUS_KM = 6371;

export const RING_RADII_KM = Object.freeze([5, 15, 30]);

/**
 * Computes great-circle distance in kilometres using the Haversine formula.
 * @param {number} lat1
 * @param {number} lon1
 * @param {number} lat2
 * @param {number} lon2
 * @returns {number}
 */
export function haversineDistanceKm(lat1, lon1, lat2, lon2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(EARTH_RADIUS_KM * c * 10) / 10;
}

/**
 * Maps distance in km to its PartPulse ripple ring (1 = 0-5 km, 2 = <=15 km, 3 = <=30 km).
 * @param {number} distanceKm
 * @returns {1 | 2 | 3 | null}
 */
export function classifyRing(distanceKm) {
  if (distanceKm <= 5) return 1;
  if (distanceKm <= 15) return 2;
  if (distanceKm <= 30) return 3;
  return null;
}

/**
 * Estimates pickup/delivery ETA in minutes for Pune industrial corridors.
 * Includes dispatch prep (25 min) + travel at ~22 km/h urban industrial speed.
 * @param {number} distanceKm
 * @param {'critical' | 'high' | 'normal'} [urgency]
 * @returns {number}
 */
export function estimatePickupEtaMinutes(distanceKm, urgency = 'critical') {
  const prepMinutes = urgency === 'critical' ? 20 : urgency === 'high' ? 35 : 60;
  const travelMinutes = Math.round((distanceKm / 12) * 60) + 20;
  return prepMinutes + travelMinutes;
}

/**
 * Formats a rough distance label for anonymous supplier pings (e.g. "About 3 km").
 * @param {number} distanceKm
 * @returns {string}
 */
export function formatRoughDistance(distanceKm) {
  if (distanceKm < 1) return 'Under 1 km';
  return `About ${Math.round(distanceKm)} km`;
}
