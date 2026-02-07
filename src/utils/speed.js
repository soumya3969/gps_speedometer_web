/**
 * speed.js
 *
 * Speed conversion, smoothing, and formatting utilities.
 */

// ─── Conversion Constants ───
const MS_TO_KMH = 3.6;
const KMH_TO_MPH = 0.621371;

/**
 * Converts meters/second to km/h.
 * @param {number} ms - Speed in meters per second
 * @returns {number} Speed in km/h
 */
export function msToKmh(ms) {
  return ms * MS_TO_KMH;
}

/**
 * Converts km/h to mph.
 * @param {number} kmh - Speed in km/h
 * @returns {number} Speed in mph
 */
export function kmhToMph(kmh) {
  return kmh * KMH_TO_MPH;
}

/**
 * Converts speed to the selected unit.
 * @param {number} speedKmh - Speed in km/h
 * @param {'kmh' | 'mph'} unit - Target unit
 * @returns {number} Converted speed
 */
export function convertSpeed(speedKmh, unit) {
  if (unit === 'mph') return kmhToMph(speedKmh);
  return speedKmh;
}

/**
 * Formats a speed number for display (1 decimal place).
 * @param {number} speed
 * @returns {string}
 */
export function formatSpeed(speed) {
  if (speed < 0.5) return '0.0';
  return speed.toFixed(1);
}

/**
 * Rolling average smoother for speed values.
 *
 * Keeps a fixed-size window of recent readings and returns their average.
 * This filters out GPS jitter and sudden spikes that would make
 * the speedometer jittery and unreadable.
 *
 * @param {number[]} buffer - Array of recent speed values (mutated)
 * @param {number} newValue - New speed reading to add
 * @param {number} windowSize - Max number of readings to keep (default 5)
 * @returns {number} Smoothed speed value
 */
export function rollingAverage(buffer, newValue, windowSize = 5) {
  buffer.push(newValue);

  // Keep only the most recent readings within the window
  while (buffer.length > windowSize) {
    buffer.shift();
  }

  const sum = buffer.reduce((acc, val) => acc + val, 0);
  return sum / buffer.length;
}

/**
 * Formats seconds into HH:MM:SS for trip duration display.
 * @param {number} totalSeconds
 * @returns {string} Formatted duration string
 */
export function formatDuration(totalSeconds) {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = Math.floor(totalSeconds % 60);

  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
}

/**
 * Formats distance for display.
 * Shows meters if less than 1 km, otherwise km with 2 decimal places.
 * @param {number} distanceKm - Distance in kilometers
 * @param {'kmh' | 'mph'} unit - Current unit preference
 * @returns {string} Formatted distance with unit label
 */
export function formatDistance(distanceKm, unit) {
  if (unit === 'mph') {
    const miles = distanceKm * KMH_TO_MPH;
    if (miles < 0.1) return `${(miles * 5280).toFixed(0)} ft`;
    return `${miles.toFixed(2)} mi`;
  }

  if (distanceKm < 1) return `${(distanceKm * 1000).toFixed(0)} m`;
  return `${distanceKm.toFixed(2)} km`;
}
