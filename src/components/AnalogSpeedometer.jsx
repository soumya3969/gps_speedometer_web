/**
 * AnalogSpeedometer.jsx
 *
 * A circular dial speedometer with an animated needle.
 * Uses SVG for the dial, tick marks, and labels.
 * The needle rotates smoothly based on the current speed value.
 *
 * Props:
 *   speed      - Current speed value (in display unit)
 *   maxSpeed   - Maximum speed on the dial (e.g. 200)
 *   unit       - 'kmh' or 'mph' (for label display)
 *   isDark     - Dark mode flag for color theming
 *   speedLimit - Optional speed limit for visual warning
 */

import React, { useMemo } from 'react';

const SIZE = 300;
const CENTER = SIZE / 2;
const RADIUS = 120;
const NEEDLE_LENGTH = 95;

// Dial arc goes from 225° (bottom-left) to -45° (bottom-right)
// That's a 270° sweep
const ARC_START_ANGLE = 225;
const ARC_END_ANGLE = -45;
const ARC_SWEEP = ARC_START_ANGLE - ARC_END_ANGLE; // 270°

/**
 * Converts a polar angle (degrees) to SVG cartesian coordinates.
 */
function polarToXY(angleDeg, radius) {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: CENTER + radius * Math.cos(rad),
    y: CENTER - radius * Math.sin(rad),
  };
}

/**
 * Generates tick marks and labels around the dial.
 */
function generateTicks(maxSpeed, isDark) {
  const ticks = [];
  const majorCount = 10;
  const minorPerMajor = 5;

  for (let i = 0; i <= majorCount; i++) {
    const speedValue = (maxSpeed / majorCount) * i;
    const angle = ARC_START_ANGLE - (ARC_SWEEP / majorCount) * i;

    // Major tick
    const outer = polarToXY(angle, RADIUS + 2);
    const inner = polarToXY(angle, RADIUS - 14);
    const labelPos = polarToXY(angle, RADIUS - 28);

    ticks.push(
      <line
        key={`major-${i}`}
        x1={outer.x}
        y1={outer.y}
        x2={inner.x}
        y2={inner.y}
        stroke={isDark ? '#94a3b8' : '#475569'}
        strokeWidth={2.5}
        strokeLinecap="round"
      />
    );

    ticks.push(
      <text
        key={`label-${i}`}
        x={labelPos.x}
        y={labelPos.y}
        textAnchor="middle"
        dominantBaseline="central"
        fill={isDark ? '#cbd5e1' : '#334155'}
        fontSize="11"
        fontWeight="600"
        fontFamily="system-ui, sans-serif"
      >
        {Math.round(speedValue)}
      </text>
    );

    // Minor ticks (skip after last major)
    if (i < majorCount) {
      for (let j = 1; j < minorPerMajor; j++) {
        const minorAngle = angle - (ARC_SWEEP / majorCount / minorPerMajor) * j;
        const mOuter = polarToXY(minorAngle, RADIUS + 2);
        const mInner = polarToXY(minorAngle, RADIUS - 7);

        ticks.push(
          <line
            key={`minor-${i}-${j}`}
            x1={mOuter.x}
            y1={mOuter.y}
            x2={mInner.x}
            y2={mInner.y}
            stroke={isDark ? '#475569' : '#94a3b8'}
            strokeWidth={1}
            strokeLinecap="round"
          />
        );
      }
    }
  }

  return ticks;
}

/**
 * Generates the colored arc segments of the dial.
 * Green (0-60%), Yellow (60-80%), Red (80-100%)
 */
function generateArc(isDark) {
  const segments = [
    { startPct: 0, endPct: 0.6, color: isDark ? '#22c55e' : '#16a34a' },
    { startPct: 0.6, endPct: 0.8, color: isDark ? '#f59e0b' : '#d97706' },
    { startPct: 0.8, endPct: 1, color: isDark ? '#ef4444' : '#dc2626' },
  ];

  return segments.map((seg, idx) => {
    const startAngle = ARC_START_ANGLE - ARC_SWEEP * seg.startPct;
    const endAngle = ARC_START_ANGLE - ARC_SWEEP * seg.endPct;

    const start = polarToXY(startAngle, RADIUS);
    const end = polarToXY(endAngle, RADIUS);

    const sweepDeg = startAngle - endAngle;
    const largeArc = sweepDeg > 180 ? 1 : 0;

    const d = `M ${start.x} ${start.y} A ${RADIUS} ${RADIUS} 0 ${largeArc} 1 ${end.x} ${end.y}`;

    return (
      <path
        key={`arc-${idx}`}
        d={d}
        fill="none"
        stroke={seg.color}
        strokeWidth={6}
        strokeLinecap="round"
        opacity={0.7}
      />
    );
  });
}

export default function AnalogSpeedometer({
  speed = 0,
  maxSpeed = 200,
  unit = 'kmh',
  isDark = true,
  speedLimit = 0,
}) {
  // Clamp speed to max for needle positioning
  const clampedSpeed = Math.min(Math.max(speed, 0), maxSpeed);

  // Calculate needle angle
  // Map speed (0 → maxSpeed) to angle (225° → -45°)
  const needleAngle = ARC_START_ANGLE - (clampedSpeed / maxSpeed) * ARC_SWEEP;

  // Pre-compute needle endpoint
  const needleTip = polarToXY(needleAngle, NEEDLE_LENGTH);
  const needleBack = polarToXY(needleAngle + 180, 12);

  // Check if speed exceeds limit
  const isOverLimit = speedLimit > 0 && speed > speedLimit;

  // Memoize ticks since they only change with maxSpeed or theme
  const ticks = useMemo(() => generateTicks(maxSpeed, isDark), [maxSpeed, isDark]);
  const arcs = useMemo(() => generateArc(isDark), [isDark]);

  const unitLabel = unit === 'mph' ? 'MPH' : 'KM/H';

  return (
    <div className="flex flex-col items-center justify-center">
      <svg
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        className="w-full max-w-[320px] drop-shadow-lg"
      >
        {/* Background circle */}
        <circle
          cx={CENTER}
          cy={CENTER}
          r={RADIUS + 15}
          fill={isDark ? '#1e293b' : '#f1f5f9'}
          stroke={isDark ? '#334155' : '#cbd5e1'}
          strokeWidth={2}
        />

        {/* Colored arc segments */}
        {arcs}

        {/* Tick marks and labels */}
        {ticks}

        {/* Speed limit marker (if set) */}
        {speedLimit > 0 && speedLimit <= maxSpeed && (
          (() => {
            const limitAngle = ARC_START_ANGLE - (speedLimit / maxSpeed) * ARC_SWEEP;
            const outer = polarToXY(limitAngle, RADIUS + 10);
            const inner = polarToXY(limitAngle, RADIUS - 16);
            return (
              <line
                x1={outer.x}
                y1={outer.y}
                x2={inner.x}
                y2={inner.y}
                stroke="#ef4444"
                strokeWidth={3}
                strokeLinecap="round"
                strokeDasharray="4,3"
              />
            );
          })()
        )}

        {/* Needle with smooth CSS transition */}
        <line
          x1={needleBack.x}
          y1={needleBack.y}
          x2={needleTip.x}
          y2={needleTip.y}
          stroke={isOverLimit ? '#ef4444' : '#f43f5e'}
          strokeWidth={3}
          strokeLinecap="round"
          className="needle-transition"
          style={{
            filter: `drop-shadow(0 0 4px ${isOverLimit ? '#ef4444' : '#f43f5e80'})`,
          }}
        />

        {/* Center hub */}
        <circle
          cx={CENTER}
          cy={CENTER}
          r={8}
          fill={isOverLimit ? '#ef4444' : '#f43f5e'}
          stroke={isDark ? '#0f172a' : '#ffffff'}
          strokeWidth={2}
        />

        {/* Digital speed readout in center */}
        <text
          x={CENTER}
          y={CENTER + 35}
          textAnchor="middle"
          fill={isOverLimit ? '#ef4444' : (isDark ? '#f8fafc' : '#0f172a')}
          fontSize="32"
          fontWeight="700"
          fontFamily="system-ui, sans-serif"
          className={isOverLimit ? 'speed-alert' : ''}
        >
          {Math.round(speed)}
        </text>

        {/* Unit label */}
        <text
          x={CENTER}
          y={CENTER + 55}
          textAnchor="middle"
          fill={isDark ? '#64748b' : '#94a3b8'}
          fontSize="12"
          fontWeight="500"
          fontFamily="system-ui, sans-serif"
        >
          {unitLabel}
        </text>
      </svg>
    </div>
  );
}
