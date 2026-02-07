/**
 * App.jsx
 *
 * Root component that orchestrates the entire GPS Speedometer app.
 *
 * Responsibilities:
 * - Connects GPS data to trip tracking
 * - Manages theme (dark/light), speedometer type (analog/digital)
 * - Handles fullscreen driving mode
 * - Manages GPS permission states (loading, denied, unsupported, error)
 * - Coordinates settings and trip history
 */

import React, { useEffect, useState, useCallback } from 'react';
import { useGeolocation } from './hooks/useGeolocation';
import { useTripTracker } from './hooks/useTripTracker';
import { convertSpeed } from './utils/speed';
import {
  loadSettings,
  saveSettings,
  saveTripToHistory,
  loadTripHistory,
  clearTripHistory,
  exportTripAsJSON,
  exportTripAsCSV,
} from './utils/storage';

import AnalogSpeedometer from './components/AnalogSpeedometer';
import DigitalSpeedometer from './components/DigitalSpeedometer';
import TripStats from './components/TripStats';
import Controls from './components/Controls';
import SettingsPanel from './components/SettingsPanel';

export default function App() {
  // ─── Settings (persisted to localStorage) ───
  const [settings, setSettings] = useState(loadSettings);
  const [tripHistory, setTripHistory] = useState(loadTripHistory);
  const [showSettings, setShowSettings] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // ─── GPS & Trip Hooks ───
  const { position, status, errorMessage } = useGeolocation();
  const { trip, startTrip, pauseTrip, resumeTrip, resetTrip, updatePosition } =
    useTripTracker();

  // ─── Feed GPS positions into the trip tracker ───
  useEffect(() => {
    if (position) {
      updatePosition(position);
    }
  }, [position, updatePosition]);

  // ─── Persist settings on change ───
  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  // ─── Derived values ───
  const isDark = settings.theme === 'dark';
  const displaySpeed = convertSpeed(trip.currentSpeed, settings.unit);

  // ─── Handlers ───
  const toggleTheme = useCallback(() => {
    setSettings((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  }, []);

  const toggleSpeedometerType = useCallback(() => {
    setSettings((prev) => ({
      ...prev,
      speedometerType: prev.speedometerType === 'analog' ? 'digital' : 'analog',
    }));
  }, []);

  const toggleUnit = useCallback(() => {
    setSettings((prev) => ({
      ...prev,
      unit: prev.unit === 'kmh' ? 'mph' : 'kmh',
    }));
  }, []);

  const handleReset = useCallback(() => {
    // Save the trip to history before resetting (if there's meaningful data)
    if (trip.distance > 0.01 || trip.duration > 10) {
      saveTripToHistory({
        distance: trip.distance,
        maxSpeed: trip.maxSpeed,
        avgSpeed: trip.avgSpeed,
        duration: trip.duration,
      });
      setTripHistory(loadTripHistory());
    }
    resetTrip();
  }, [trip, resetTrip]);

  const handleClearHistory = useCallback(() => {
    clearTripHistory();
    setTripHistory([]);
  }, []);

  const handleExportTrip = useCallback((tripData, format) => {
    if (format === 'csv') {
      exportTripAsCSV(tripData);
    } else {
      exportTripAsJSON(tripData);
    }
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.().catch(() => {});
      setIsFullscreen(false);
    }
  }, []);

  // Listen for external fullscreen changes (e.g. Escape key)
  useEffect(() => {
    const handleChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleChange);
    return () => document.removeEventListener('fullscreenchange', handleChange);
  }, []);

  // ─── GPS Status Screens ───
  if (status === 'unsupported') {
    return <StatusScreen isDark={isDark} icon="🚫" title="GPS Not Supported" message="Your browser does not support the Geolocation API. Please use a modern browser on a device with GPS." />;
  }

  if (status === 'denied') {
    return <StatusScreen isDark={isDark} icon="🔒" title="Location Access Denied" message={errorMessage || 'Please enable location permissions in your browser settings and refresh the page.'} />;
  }

  // ─── Main App Layout ───
  return (
    <div
      className={`
        flex h-full flex-col
        ${isDark ? 'bg-slate-900 text-slate-100' : 'bg-gray-100 text-slate-900'}
        transition-colors duration-300
        ${isFullscreen ? 'fullscreen-mode' : ''}
      `}
    >
      {/* Header bar */}
      <header className="flex items-center justify-between px-4 py-3">
        <h1
          className={`text-sm font-bold tracking-wider uppercase ${
            isDark ? 'text-slate-400' : 'text-slate-500'
          }`}
        >
          GPS Speedometer
        </h1>

        <div className="flex items-center gap-2">
          {/* GPS status indicator */}
          <div className="flex items-center gap-1.5">
            <div
              className={`h-2 w-2 rounded-full ${
                status === 'active'
                  ? 'bg-emerald-400 gps-pulse'
                  : status === 'loading'
                  ? 'bg-amber-400 gps-pulse'
                  : 'bg-red-400'
              }`}
            />
            <span
              className={`text-xs ${
                isDark ? 'text-slate-500' : 'text-slate-400'
              }`}
            >
              {status === 'active'
                ? `±${Math.round(position?.accuracy || 0)}m`
                : status === 'loading'
                ? 'Locking...'
                : 'Error'}
            </span>
          </div>

          {/* Speedometer type toggle */}
          <button
            onClick={toggleSpeedometerType}
            className={`rounded-lg p-2 text-xs ${
              isDark ? 'hover:bg-slate-800' : 'hover:bg-slate-200'
            }`}
            title="Switch speedometer style"
          >
            {settings.speedometerType === 'analog' ? '🔵' : '🟢'}
          </button>

          {/* Theme toggle */}
          <button
            onClick={toggleTheme}
            className={`rounded-lg p-2 text-xs ${
              isDark ? 'hover:bg-slate-800' : 'hover:bg-slate-200'
            }`}
            title="Toggle dark/light mode"
          >
            {isDark ? '☀️' : '🌙'}
          </button>

          {/* Fullscreen toggle */}
          <button
            onClick={toggleFullscreen}
            className={`rounded-lg p-2 text-xs ${
              isDark ? 'hover:bg-slate-800' : 'hover:bg-slate-200'
            }`}
            title="Toggle fullscreen"
          >
            {isFullscreen ? '⬜' : '⛶'}
          </button>

          {/* Settings */}
          <button
            onClick={() => setShowSettings(true)}
            className={`rounded-lg p-2 text-xs ${
              isDark ? 'hover:bg-slate-800' : 'hover:bg-slate-200'
            }`}
            title="Settings"
          >
            ⚙️
          </button>
        </div>
      </header>

      {/* Main content - scrollable area */}
      <main className="flex flex-1 flex-col items-center justify-center gap-4 overflow-y-auto pb-4">
        {/* Loading overlay when GPS is still locking */}
        {status === 'loading' && (
          <div
            className={`mb-2 rounded-xl px-4 py-2 text-center text-sm ${
              isDark ? 'bg-amber-500/10 text-amber-400' : 'bg-amber-100 text-amber-700'
            }`}
          >
            📡 Acquiring GPS signal...
          </div>
        )}

        {/* GPS error banner (non-fatal, e.g. timeout) */}
        {status === 'error' && (
          <div
            className={`mb-2 rounded-xl px-4 py-2 text-center text-sm ${
              isDark ? 'bg-red-500/10 text-red-400' : 'bg-red-100 text-red-700'
            }`}
          >
            ⚠️ {errorMessage}
          </div>
        )}

        {/* Speedometer */}
        {settings.speedometerType === 'analog' ? (
          <AnalogSpeedometer
            speed={displaySpeed}
            maxSpeed={settings.maxSpeed}
            unit={settings.unit}
            isDark={isDark}
            speedLimit={settings.speedLimit}
          />
        ) : (
          <DigitalSpeedometer
            speed={displaySpeed}
            unit={settings.unit}
            isDark={isDark}
            speedLimit={settings.speedLimit}
            accuracy={position?.accuracy || null}
          />
        )}

        {/* Trip statistics */}
        <TripStats trip={trip} unit={settings.unit} isDark={isDark} />

        {/* Trip controls */}
        <Controls
          trip={trip}
          onStart={startTrip}
          onPause={pauseTrip}
          onResume={resumeTrip}
          onReset={handleReset}
          unit={settings.unit}
          onToggleUnit={toggleUnit}
          isDark={isDark}
        />
      </main>

      {/* Settings panel */}
      <SettingsPanel
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        settings={settings}
        onUpdateSettings={setSettings}
        tripHistory={tripHistory}
        onClearHistory={handleClearHistory}
        onExportTrip={handleExportTrip}
        isDark={isDark}
      />
    </div>
  );
}

/**
 * Reusable full-screen status message for GPS error states.
 */
function StatusScreen({ isDark, icon, title, message }) {
  return (
    <div
      className={`
        flex h-full flex-col items-center justify-center p-8 text-center
        ${isDark ? 'bg-slate-900 text-slate-100' : 'bg-gray-100 text-slate-900'}
      `}
    >
      <span className="text-6xl">{icon}</span>
      <h1 className="mt-4 text-2xl font-bold">{title}</h1>
      <p
        className={`mt-3 max-w-sm text-sm leading-relaxed ${
          isDark ? 'text-slate-400' : 'text-slate-500'
        }`}
      >
        {message}
      </p>
    </div>
  );
}
