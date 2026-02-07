/**
 * SettingsPanel.jsx
 *
 * Slide-up panel for app settings:
 * - Speed limit alert
 * - Max speedometer dial value
 * - Trip history
 * - Export/clear data
 *
 * Props:
 *   isOpen          - Whether panel is visible
 *   onClose         - Close handler
 *   settings        - Current settings object
 *   onUpdateSettings - Settings update handler
 *   tripHistory     - Array of saved trips
 *   onClearHistory  - Clear history handler
 *   onExportTrip    - Export a trip handler (receives trip object and format)
 *   isDark          - Dark mode flag
 */

import React from 'react';
import { formatDuration, formatDistance } from '../utils/speed';

export default function SettingsPanel({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
  tripHistory = [],
  onClearHistory,
  onExportTrip,
  isDark,
}) {
  if (!isOpen) return null;

  const panelBg = isDark ? 'bg-slate-900' : 'bg-gray-50';
  const cardBg = isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200';
  const textPrimary = isDark ? 'text-slate-100' : 'text-slate-900';
  const textSecondary = isDark ? 'text-slate-400' : 'text-slate-500';
  const inputBg = isDark
    ? 'bg-slate-700 border-slate-600 text-slate-100'
    : 'bg-slate-100 border-slate-300 text-slate-900';

  return (
    <div className="fixed inset-0 z-50 flex flex-col">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Panel */}
      <div
        className={`
          relative mt-auto max-h-[85vh] w-full overflow-y-auto
          rounded-t-3xl ${panelBg} p-6 shadow-xl custom-scrollbar
        `}
      >
        {/* Handle */}
        <div className="mb-4 flex justify-center">
          <div
            className={`h-1 w-10 rounded-full ${
              isDark ? 'bg-slate-700' : 'bg-slate-300'
            }`}
          />
        </div>

        <h2 className={`mb-5 text-xl font-bold ${textPrimary}`}>Settings</h2>

        {/* Speed Limit */}
        <div className={`mb-4 rounded-xl border p-4 ${cardBg}`}>
          <label className={`text-sm font-semibold ${textPrimary}`}>
            Speed Limit Alert
          </label>
          <p className={`mt-0.5 text-xs ${textSecondary}`}>
            Set to 0 to disable. You'll see a warning when you exceed this speed.
          </p>
          <input
            type="number"
            min="0"
            max="999"
            value={settings.speedLimit}
            onChange={(e) =>
              onUpdateSettings({
                ...settings,
                speedLimit: Math.max(0, parseInt(e.target.value) || 0),
              })
            }
            className={`mt-2 w-full rounded-lg border px-3 py-2 text-sm ${inputBg}`}
            placeholder="e.g. 60"
          />
        </div>

        {/* Max Speedometer Value */}
        <div className={`mb-4 rounded-xl border p-4 ${cardBg}`}>
          <label className={`text-sm font-semibold ${textPrimary}`}>
            Speedometer Max
          </label>
          <p className={`mt-0.5 text-xs ${textSecondary}`}>
            Maximum speed shown on the analog dial.
          </p>
          <select
            value={settings.maxSpeed}
            onChange={(e) =>
              onUpdateSettings({
                ...settings,
                maxSpeed: parseInt(e.target.value),
              })
            }
            className={`mt-2 w-full rounded-lg border px-3 py-2 text-sm ${inputBg}`}
          >
            <option value={60}>60</option>
            <option value={100}>100</option>
            <option value={120}>120</option>
            <option value={160}>160</option>
            <option value={200}>200</option>
            <option value={240}>240</option>
            <option value={300}>300</option>
          </select>
        </div>

        {/* Trip History */}
        <div className={`mb-4 rounded-xl border p-4 ${cardBg}`}>
          <div className="flex items-center justify-between">
            <label className={`text-sm font-semibold ${textPrimary}`}>
              Trip History
            </label>
            {tripHistory.length > 0 && (
              <button
                onClick={onClearHistory}
                className="text-xs font-medium text-red-400 hover:text-red-300"
              >
                Clear All
              </button>
            )}
          </div>

          {tripHistory.length === 0 ? (
            <p className={`mt-2 text-xs ${textSecondary}`}>
              No saved trips yet. Complete a trip and it will appear here.
            </p>
          ) : (
            <div className="mt-3 space-y-2">
              {tripHistory.map((trip, idx) => (
                <div
                  key={idx}
                  className={`
                    flex items-center justify-between rounded-lg p-3
                    ${isDark ? 'bg-slate-700/50' : 'bg-slate-100'}
                  `}
                >
                  <div>
                    <p className={`text-xs font-medium ${textPrimary}`}>
                      {formatDistance(trip.distance, 'kmh')} •{' '}
                      {formatDuration(trip.duration)}
                    </p>
                    <p className={`text-xs ${textSecondary}`}>
                      {trip.savedAt
                        ? new Date(trip.savedAt).toLocaleDateString()
                        : 'Unknown date'}
                    </p>
                  </div>
                  <div className="flex gap-1">
                    <button
                      onClick={() => onExportTrip(trip, 'json')}
                      className={`rounded-md px-2 py-1 text-xs font-medium ${
                        isDark
                          ? 'bg-slate-600 text-slate-300 hover:bg-slate-500'
                          : 'bg-slate-200 text-slate-600 hover:bg-slate-300'
                      }`}
                    >
                      JSON
                    </button>
                    <button
                      onClick={() => onExportTrip(trip, 'csv')}
                      className={`rounded-md px-2 py-1 text-xs font-medium ${
                        isDark
                          ? 'bg-slate-600 text-slate-300 hover:bg-slate-500'
                          : 'bg-slate-200 text-slate-600 hover:bg-slate-300'
                      }`}
                    >
                      CSV
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Close button */}
        <button
          onClick={onClose}
          className={`
            mt-2 w-full rounded-xl py-3 text-sm font-bold
            ${
              isDark
                ? 'bg-slate-800 text-slate-300 border border-slate-700 hover:bg-slate-700'
                : 'bg-white text-slate-600 border border-slate-300 hover:bg-slate-100'
            }
          `}
        >
          Close
        </button>
      </div>
    </div>
  );
}
