/**
 * distance.js
 *
 * Provides geographic distance calculations using the Haversine formula.
 * The Haversine formula determines the great-circle distance between two
 * points on a sphere given their longitudes and latitudes.
 */

const EARTH_RADIUS_KM = 6371;

/**
 * Converts degrees to radians.
 * @param {number} degrees
 * @returns {number} radians
 */
function toRadians(degrees) {
  return (degrees * Math.PI) / 180;
}

/**
 * Calculates the distance between two GPS coordinates using the Haversine formula.
 *
 * Why Haversine? It accounts for the Earth's curvature, giving accurate
 * short-to-medium distance results — ideal for GPS trip tracking.
 *
 * @param {number} lat1 - Latitude of point A (degrees)
 * @param {number} lon1 - Longitude of point A (degrees)
 * @param {number} lat2 - Latitude of point B (degrees)
 * @param {number} lon2 - Longitude of point B (degrees)
 * @returns {number} Distance in kilometers
 */
export function haversineDistance(lat1, lon1, lat2, lon2) {
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return EARTH_RADIUS_KM * c;
}

/**
 * Minimum accuracy threshold (in meters). If GPS accuracy is worse than
 * this, we discard the reading to avoid GPS drift inflating distance.
 */
export const ACCURACY_THRESHOLD_METERS = 20;

/**
 * Minimum distance (in km) a position must change before we count it.
 * Prevents stationary GPS jitter from adding phantom distance.
 */
export const MIN_DISTANCE_KM = 0.003; // ~3 meters
