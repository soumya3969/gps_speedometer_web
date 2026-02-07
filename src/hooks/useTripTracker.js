/**
 * useTripTracker.js
 *
 * Custom hook that manages trip state: distance, speed, duration, max/avg speed.
 *
 * How it works:
 * 1. Receives GPS position updates from useGeolocation
 * 2. Calculates distance between consecutive valid points (Haversine)
 * 3. Derives speed from GPS data (or fallback: distance/time)
 * 4. Applies rolling average smoothing to reduce jitter
 * 5. Manages trip lifecycle: start, pause, resume, reset
 */

import { useState, useRef, useCallback, useEffect } from 'react';
import { haversineDistance, ACCURACY_THRESHOLD_METERS, MIN_DISTANCE_KM } from '../utils/distance';
import { msToKmh, rollingAverage } from '../utils/speed';
import { saveLastTrip } from '../utils/storage';

const INITIAL_TRIP = {
  distance: 0,         // km
  currentSpeed: 0,     // km/h (smoothed)
  rawSpeed: 0,         // km/h (unsmoothed, for debugging)
  maxSpeed: 0,         // km/h
  avgSpeed: 0,         // km/h
  duration: 0,         // seconds
  isRunning: false,
  isPaused: false,
};

export function useTripTracker() {
  const [trip, setTrip] = useState(INITIAL_TRIP);

  // Refs persist across renders without causing re-renders
  const lastPositionRef = useRef(null);
  const speedBufferRef = useRef([]);
  const timerRef = useRef(null);
  const speedSamplesRef = useRef({ total: 0, count: 0 }); // for avg speed

  /**
   * Start the trip timer. Increments duration every second.
   */
  const startTimer = useCallback(() => {
    if (timerRef.current) return; // prevent duplicate timers

    timerRef.current = setInterval(() => {
      setTrip((prev) => ({
        ...prev,
        duration: prev.duration + 1,
      }));
    }, 1000);
  }, []);

  /**
   * Stop the trip timer.
   */
  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  /**
   * Start a new trip. Resets all metrics and begins tracking.
   */
  const startTrip = useCallback(() => {
    lastPositionRef.current = null;
    speedBufferRef.current = [];
    speedSamplesRef.current = { total: 0, count: 0 };

    setTrip({
      ...INITIAL_TRIP,
      isRunning: true,
      isPaused: false,
    });

    startTimer();
  }, [startTimer]);

  /**
   * Pause the current trip. Stops timer and distance tracking.
   */
  const pauseTrip = useCallback(() => {
    stopTimer();
    setTrip((prev) => ({
      ...prev,
      isPaused: true,
      currentSpeed: 0,
    }));
  }, [stopTimer]);

  /**
   * Resume a paused trip.
   */
  const resumeTrip = useCallback(() => {
    // Reset last position so we don't calculate a huge jump
    // from the paused location to the resumed location
    lastPositionRef.current = null;
    speedBufferRef.current = [];

    setTrip((prev) => ({
      ...prev,
      isPaused: false,
    }));

    startTimer();
  }, [startTimer]);

  /**
   * Reset trip back to initial state.
   */
  const resetTrip = useCallback(() => {
    stopTimer();
    lastPositionRef.current = null;
    speedBufferRef.current = [];
    speedSamplesRef.current = { total: 0, count: 0 };
    setTrip(INITIAL_TRIP);
  }, [stopTimer]);

  /**
   * Process a new GPS position and update trip metrics.
   *
   * This is the core tracking logic:
   * 1. Validate accuracy (discard poor readings)
   * 2. Calculate distance from previous point
   * 3. Get speed from GPS or calculate from distance/time
   * 4. Apply smoothing
   * 5. Update running metrics
   *
   * @param {object} position - GPS position from useGeolocation
   */
  const updatePosition = useCallback((position) => {
    if (!position) return;

    setTrip((prev) => {
      // Don't process if trip isn't active
      if (!prev.isRunning || prev.isPaused) return prev;

      const { latitude, longitude, accuracy, speed: gpsSpeed, timestamp } = position;

      // ─── Accuracy Gate ───
      // Discard readings with poor accuracy to prevent GPS drift
      if (accuracy > ACCURACY_THRESHOLD_METERS) {
        return prev;
      }

      const lastPos = lastPositionRef.current;

      // First valid reading — just store it, no distance to calculate yet
      if (!lastPos) {
        lastPositionRef.current = { latitude, longitude, timestamp };
        return prev;
      }

      // ─── Distance Calculation ───
      const distKm = haversineDistance(
        lastPos.latitude,
        lastPos.longitude,
        latitude,
        longitude
      );

      // Ignore tiny movements (GPS jitter when stationary)
      if (distKm < MIN_DISTANCE_KM) {
        // Still update speed to show 0 when stationary
        const smoothedSpeed = rollingAverage(speedBufferRef.current, 0);
        return {
          ...prev,
          currentSpeed: smoothedSpeed,
          rawSpeed: 0,
        };
      }

      // ─── Speed Calculation ───
      // Prefer GPS-provided speed, fall back to distance/time
      let rawSpeedKmh = 0;

      if (gpsSpeed !== null && gpsSpeed >= 0) {
        // GPS provides speed in m/s
        rawSpeedKmh = msToKmh(gpsSpeed);
      } else {
        // Fallback: calculate speed from distance and time delta
        const timeDeltaSeconds = (timestamp - lastPos.timestamp) / 1000;
        if (timeDeltaSeconds > 0) {
          rawSpeedKmh = (distKm / timeDeltaSeconds) * 3600;
        }
      }

      // ─── Spike Filter ───
      // Reject unreasonably high speeds (>300 km/h likely GPS glitch)
      if (rawSpeedKmh > 300) {
        return prev;
      }

      // ─── Smoothing ───
      const smoothedSpeed = rollingAverage(speedBufferRef.current, rawSpeedKmh);

      // ─── Running Averages ───
      speedSamplesRef.current.total += rawSpeedKmh;
      speedSamplesRef.current.count += 1;
      const avgSpeed =
        speedSamplesRef.current.total / speedSamplesRef.current.count;

      // Update last known position
      lastPositionRef.current = { latitude, longitude, timestamp };

      const newDistance = prev.distance + distKm;
      const newMaxSpeed = Math.max(prev.maxSpeed, smoothedSpeed);

      // Persist trip to localStorage for recovery
      const updatedTrip = {
        ...prev,
        distance: newDistance,
        currentSpeed: smoothedSpeed,
        rawSpeed: rawSpeedKmh,
        maxSpeed: newMaxSpeed,
        avgSpeed,
      };

      saveLastTrip({
        distance: newDistance,
        maxSpeed: newMaxSpeed,
        avgSpeed,
        duration: prev.duration,
      });

      return updatedTrip;
    });
  }, []);

  // Clean up timer on unmount
  useEffect(() => {
    return () => stopTimer();
  }, [stopTimer]);

  return {
    trip,
    startTrip,
    pauseTrip,
    resumeTrip,
    resetTrip,
    updatePosition,
  };
}
