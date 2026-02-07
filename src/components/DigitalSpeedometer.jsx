/**
 * DigitalSpeedometer.jsx
 *
 * A clean, minimal digital speed display.
 * Shows the current speed as a large number with unit label.
 * Designed for distraction-free driving use.
 *
 * Props:
 *   speed      - Current speed value (in display unit)
 *   unit       - 'kmh' or 'mph'
 *   isDark     - Dark mode flag
 *   speedLimit - Optional speed limit for visual warning
 *   accuracy   - GPS accuracy in meters (for display)
 */

import React from 'react';
import { formatSpeed } from '../utils/speed';

export default function DigitalSpeedometer({
  speed = 0,
  unit = 'kmh',
  isDark = true,
  speedLimit = 0,
  accuracy = null,
}) {
  const isOverLimit = speedLimit > 0 && speed > speedLimit;
  const unitLabel = unit === 'mph' ? 'MPH' : 'KM/H';

  // Determine speed color based on magnitude and limit
  const getSpeedColor = () => {
    if (isOverLimit) return 'text-red-500';
    if (speed > 100) return isDark ? 'text-amber-400' : 'text-amber-600';
    if (speed > 0.5) return isDark ? 'text-emerald-400' : 'text-emerald-600';
    return isDark ? 'text-slate-300' : 'text-slate-600';
  };

  return (
    <div className="flex flex-col items-center justify-center py-6">
      {/* Speed limit warning banner */}
      {isOverLimit && (
        <div className="speed-alert mb-4 rounded-xl bg-red-500/20 px-6 py-2 text-center">
          <span className="text-sm font-bold text-red-400">
            SPEED LIMIT EXCEEDED ({speedLimit} {unitLabel})
          </span>
        </div>
      )}

      {/* Main speed display */}
      <div className={`${isOverLimit ? 'speed-alert' : ''}`}>
        <span
          className={`
            block text-center font-mono leading-none
            text-[7rem] font-extrabold tracking-tighter
            ${getSpeedColor()}
            transition-colors duration-300
          `}
        >
          {Math.round(speed)}
        </span>
      </div>

      {/* Decimal portion */}
      <span
        className={`
          -mt-2 block text-center font-mono text-3xl font-light
          ${isDark ? 'text-slate-500' : 'text-slate-400'}
        `}
      >
        .{formatSpeed(speed).split('.')[1] || '0'}
      </span>

      {/* Unit label */}
      <span
        className={`
          mt-2 text-lg font-semibold tracking-widest
          ${isDark ? 'text-slate-400' : 'text-slate-500'}
        `}
      >
        {unitLabel}
      </span>

      {/* GPS accuracy indicator */}
      {accuracy !== null && (
        <div className="mt-4 flex items-center gap-2">
          <div
            className={`h-2 w-2 rounded-full ${
              accuracy < 10
                ? 'bg-emerald-400 gps-pulse'
                : accuracy < 20
                ? 'bg-amber-400'
                : 'bg-red-400'
            }`}
          />
          <span
            className={`text-xs ${
              isDark ? 'text-slate-500' : 'text-slate-400'
            }`}
          >
            GPS ±{Math.round(accuracy)}m
          </span>
        </div>
      )}
    </div>
  );
}
