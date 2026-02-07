/**
 * TripStats.jsx
 *
 * Displays trip metrics in a grid layout:
 * distance, average speed, max speed, and trip duration.
 *
 * Props:
 *   trip     - Trip data object from useTripTracker
 *   unit     - 'kmh' or 'mph'
 *   isDark   - Dark mode flag
 */

import React from 'react';
import { convertSpeed, formatSpeed, formatDuration, formatDistance } from '../utils/speed';

export default function TripStats({ trip, unit = 'kmh', isDark = true }) {
  const unitLabel = unit === 'mph' ? 'mph' : 'km/h';

  const stats = [
    {
      label: 'Distance',
      value: formatDistance(trip.distance, unit),
      icon: '📍',
    },
    {
      label: 'Avg Speed',
      value: `${formatSpeed(convertSpeed(trip.avgSpeed, unit))} ${unitLabel}`,
      icon: '📊',
    },
    {
      label: 'Max Speed',
      value: `${formatSpeed(convertSpeed(trip.maxSpeed, unit))} ${unitLabel}`,
      icon: '🏁',
    },
    {
      label: 'Duration',
      value: formatDuration(trip.duration),
      icon: '⏱️',
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 px-4 w-full max-w-md">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className={`
            flex flex-col items-center rounded-xl p-3
            ${
              isDark
                ? 'bg-slate-800/70 border border-slate-700/50'
                : 'bg-white/70 border border-slate-200'
            }
            backdrop-blur-sm
          `}
        >
          <span className="text-lg">{stat.icon}</span>
          <span
            className={`mt-1 text-xs font-medium uppercase tracking-wider ${
              isDark ? 'text-slate-400' : 'text-slate-500'
            }`}
          >
            {stat.label}
          </span>
          <span
            className={`mt-0.5 text-base font-bold ${
              isDark ? 'text-slate-100' : 'text-slate-800'
            }`}
          >
            {stat.value}
          </span>
        </div>
      ))}
    </div>
  );
}
