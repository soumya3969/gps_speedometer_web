/**
 * Controls.jsx
 *
 * Trip control buttons: Start, Pause/Resume, Reset.
 * Also contains secondary actions like unit toggle and settings.
 *
 * Props:
 *   trip          - Trip state from useTripTracker
 *   onStart       - Start trip handler
 *   onPause       - Pause trip handler
 *   onResume      - Resume trip handler
 *   onReset       - Reset trip handler
 *   unit          - 'kmh' or 'mph'
 *   onToggleUnit  - Toggle unit handler
 *   isDark        - Dark mode flag
 */

import React, { useState } from 'react';

export default function Controls({
  trip,
  onStart,
  onPause,
  onResume,
  onReset,
  unit,
  onToggleUnit,
  isDark,
}) {
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const handleResetClick = () => {
    if (!trip.isRunning && trip.distance === 0) return;
    setShowResetConfirm(true);
  };

  const confirmReset = () => {
    setShowResetConfirm(false);
    onReset();
  };

  const cancelReset = () => {
    setShowResetConfirm(false);
  };

  // Common button styles
  const btnBase = `
    flex items-center justify-center gap-2
    rounded-xl px-6 py-3 text-sm font-bold
    uppercase tracking-wider
    transition-all duration-200
    active:scale-95
  `;

  return (
    <div className="flex flex-col items-center gap-3 px-4 w-full max-w-md">
      {/* Primary controls row */}
      <div className="flex w-full gap-3">
        {/* Start / Pause / Resume */}
        {!trip.isRunning ? (
          <button
            onClick={onStart}
            className={`${btnBase} flex-1 bg-emerald-500 text-white shadow-lg shadow-emerald-500/30 hover:bg-emerald-400`}
          >
            <PlayIcon />
            Start
          </button>
        ) : trip.isPaused ? (
          <button
            onClick={onResume}
            className={`${btnBase} flex-1 bg-sky-500 text-white shadow-lg shadow-sky-500/30 hover:bg-sky-400`}
          >
            <PlayIcon />
            Resume
          </button>
        ) : (
          <button
            onClick={onPause}
            className={`${btnBase} flex-1 bg-amber-500 text-white shadow-lg shadow-amber-500/30 hover:bg-amber-400`}
          >
            <PauseIcon />
            Pause
          </button>
        )}

        {/* Reset */}
        <button
          onClick={handleResetClick}
          disabled={!trip.isRunning && trip.distance === 0}
          className={`
            ${btnBase}
            ${
              !trip.isRunning && trip.distance === 0
                ? isDark
                  ? 'bg-slate-800 text-slate-600 cursor-not-allowed'
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                : isDark
                ? 'bg-slate-700 text-slate-200 hover:bg-slate-600'
                : 'bg-slate-300 text-slate-700 hover:bg-slate-400'
            }
          `}
        >
          <ResetIcon />
          Reset
        </button>
      </div>

      {/* Unit toggle */}
      <button
        onClick={onToggleUnit}
        className={`
          ${btnBase} w-full
          ${
            isDark
              ? 'bg-slate-800 text-slate-300 border border-slate-700 hover:bg-slate-700'
              : 'bg-white text-slate-600 border border-slate-300 hover:bg-slate-100'
          }
        `}
      >
        {unit === 'kmh' ? '🔄 Switch to MPH' : '🔄 Switch to KM/H'}
      </button>

      {/* Reset confirmation dialog */}
      {showResetConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div
            className={`
              mx-4 max-w-sm rounded-2xl p-6 shadow-xl
              ${isDark ? 'bg-slate-800 text-slate-100' : 'bg-white text-slate-900'}
            `}
          >
            <h3 className="text-lg font-bold">Reset Trip?</h3>
            <p
              className={`mt-2 text-sm ${
                isDark ? 'text-slate-400' : 'text-slate-500'
              }`}
            >
              This will clear all trip data including distance, speed, and duration.
              This action cannot be undone.
            </p>
            <div className="mt-5 flex gap-3">
              <button
                onClick={cancelReset}
                className={`
                  flex-1 rounded-xl px-4 py-2.5 text-sm font-semibold
                  ${
                    isDark
                      ? 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                      : 'bg-slate-200 text-slate-600 hover:bg-slate-300'
                  }
                `}
              >
                Cancel
              </button>
              <button
                onClick={confirmReset}
                className="flex-1 rounded-xl bg-red-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-400"
              >
                Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Inline SVG Icons (small, no dependency needed) ───

function PlayIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
      <path d="M8 5v14l11-7z" />
    </svg>
  );
}

function PauseIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
      <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
    </svg>
  );
}

function ResetIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
      <path d="M17.65 6.35A7.958 7.958 0 0012 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08A5.99 5.99 0 0112 18c-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z" />
    </svg>
  );
}
