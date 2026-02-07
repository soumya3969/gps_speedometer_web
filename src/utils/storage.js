/**
 * storage.js
 *
 * localStorage wrapper for persisting trip data and app settings.
 * All reads/writes are wrapped in try-catch to handle
 * storage-unavailable environments (private browsing, etc.)
 */

const KEYS = {
  LAST_TRIP: 'gps_speedometer_last_trip',
  SAVED_TRIPS: 'gps_speedometer_saved_trips',
  SETTINGS: 'gps_speedometer_settings',
};

const MAX_SAVED_TRIPS = 5;

/**
 * Safely reads and parses a JSON value from localStorage.
 * @param {string} key
 * @returns {any|null}
 */
function safeGet(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

/**
 * Safely writes a JSON value to localStorage.
 * @param {string} key
 * @param {any} value
 */
function safeSet(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage full or unavailable — silently ignore
  }
}

// ─── Last Trip ───

export function saveLastTrip(tripData) {
  safeSet(KEYS.LAST_TRIP, tripData);
}

export function loadLastTrip() {
  return safeGet(KEYS.LAST_TRIP);
}

// ─── Saved Trips (last 5) ───

export function saveTripToHistory(tripData) {
  const trips = loadTripHistory();

  trips.unshift({
    ...tripData,
    savedAt: new Date().toISOString(),
  });

  // Keep only the most recent trips
  while (trips.length > MAX_SAVED_TRIPS) {
    trips.pop();
  }

  safeSet(KEYS.SAVED_TRIPS, trips);
}

export function loadTripHistory() {
  return safeGet(KEYS.SAVED_TRIPS) || [];
}

export function clearTripHistory() {
  safeSet(KEYS.SAVED_TRIPS, []);
}

// ─── Settings (unit, theme, speed limit, etc.) ───

const DEFAULT_SETTINGS = {
  unit: 'kmh',
  theme: 'dark',
  speedometerType: 'analog',
  speedLimit: 0, // 0 = no limit
  maxSpeed: 200,
};

export function saveSettings(settings) {
  safeSet(KEYS.SETTINGS, settings);
}

export function loadSettings() {
  return { ...DEFAULT_SETTINGS, ...safeGet(KEYS.SETTINGS) };
}

// ─── Export trip data ───

/**
 * Exports trip data as a downloadable JSON file.
 * @param {object} tripData
 */
export function exportTripAsJSON(tripData) {
  const blob = new Blob([JSON.stringify(tripData, null, 2)], {
    type: 'application/json',
  });
  downloadBlob(blob, `trip-${Date.now()}.json`);
}

/**
 * Exports trip data as a downloadable CSV file.
 * @param {object} tripData
 */
export function exportTripAsCSV(tripData) {
  const headers = ['Metric', 'Value'];
  const rows = [
    ['Distance (km)', tripData.distance?.toFixed(3) ?? '0'],
    ['Max Speed (km/h)', tripData.maxSpeed?.toFixed(1) ?? '0'],
    ['Average Speed (km/h)', tripData.avgSpeed?.toFixed(1) ?? '0'],
    ['Duration (seconds)', tripData.duration?.toString() ?? '0'],
    ['Date', tripData.savedAt || new Date().toISOString()],
  ];

  const csv = [headers, ...rows].map((row) => row.join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  downloadBlob(blob, `trip-${Date.now()}.csv`);
}

/**
 * Triggers a file download in the browser.
 * @param {Blob} blob
 * @param {string} filename
 */
function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
