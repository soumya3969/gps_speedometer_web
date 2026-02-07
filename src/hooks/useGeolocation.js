/**
 * useGeolocation.js
 *
 * Custom hook that wraps the browser Geolocation API.
 * Handles permission states, error conditions, and provides
 * a clean interface for consuming GPS position data.
 *
 * States:
 *   - 'loading'      → Waiting for GPS to lock on
 *   - 'active'       → Receiving GPS data
 *   - 'denied'       → User denied permission
 *   - 'unsupported'  → Browser doesn't support Geolocation
 *   - 'error'        → Other GPS error
 */

import { useState, useEffect, useRef, useCallback } from 'react';

/**
 * GPS configuration tuned for battery-friendly, accurate tracking.
 * enableHighAccuracy: true → uses GPS chip (not just cell towers)
 * maximumAge: 2000 → accepts cached positions up to 2s old
 * timeout: 10000 → gives GPS 10s to respond before error
 */
const GPS_OPTIONS = {
  enableHighAccuracy: true,
  maximumAge: 2000,
  timeout: 10000,
};

export function useGeolocation() {
  const [position, setPosition] = useState(null);
  const [status, setStatus] = useState('loading');  // loading | active | denied | unsupported | error
  const [errorMessage, setErrorMessage] = useState('');
  const watchIdRef = useRef(null);

  const handleSuccess = useCallback((pos) => {
    setPosition({
      latitude: pos.coords.latitude,
      longitude: pos.coords.longitude,
      altitude: pos.coords.altitude,
      accuracy: pos.coords.accuracy,
      speed: pos.coords.speed,  // m/s or null
      heading: pos.coords.heading,
      timestamp: pos.timestamp,
    });
    setStatus('active');
    setErrorMessage('');
  }, []);

  const handleError = useCallback((error) => {
    switch (error.code) {
      case error.PERMISSION_DENIED:
        setStatus('denied');
        setErrorMessage('Location permission denied. Please enable GPS in your browser settings.');
        break;
      case error.POSITION_UNAVAILABLE:
        setStatus('error');
        setErrorMessage('GPS position unavailable. Make sure you are outdoors with GPS signal.');
        break;
      case error.TIMEOUT:
        setStatus('error');
        setErrorMessage('GPS request timed out. Retrying...');
        break;
      default:
        setStatus('error');
        setErrorMessage('An unknown GPS error occurred.');
        break;
    }
  }, []);

  const startWatching = useCallback(() => {
    // Guard: check browser support
    if (!navigator.geolocation) {
      setStatus('unsupported');
      setErrorMessage('Your browser does not support GPS/Geolocation.');
      return;
    }

    setStatus('loading');
    setErrorMessage('');

    // Start continuous GPS tracking
    watchIdRef.current = navigator.geolocation.watchPosition(
      handleSuccess,
      handleError,
      GPS_OPTIONS
    );
  }, [handleSuccess, handleError]);

  const stopWatching = useCallback(() => {
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
  }, []);

  // Start watching on mount, clean up on unmount
  useEffect(() => {
    startWatching();

    return () => {
      stopWatching();
    };
  }, [startWatching, stopWatching]);

  return {
    position,
    status,
    errorMessage,
    startWatching,
    stopWatching,
  };
}
