# GPS Speedometer

A production-quality, mobile-friendly GPS speedometer web app built with **React + Vite + Tailwind CSS**. Designed for cyclists, drivers, and everyday users.

## Features

- **Real-time speed tracking** using the browser Geolocation API
- **Analog speedometer** with animated SVG needle dial
- **Digital speedometer** with large, distraction-free display
- **Trip tracking**: distance, avg speed, max speed, duration
- **Start / Pause / Resume / Reset** trip controls
- **km/h and mph** unit toggle
- **Dark / Light** theme
- **Fullscreen driving mode**
- **Speed limit alert** with visual warning
- **Trip history** (last 5 trips saved locally)
- **Export trip data** as JSON or CSV
- **PWA support** (installable, works offline)
- **GPS permission handling** (loading, denied, unsupported states)

## Run Locally

```bash
npm install
npm run dev
```

Open `http://localhost:5173` on a device with GPS (mobile recommended).

### Build for Production

```bash
npm run build
npm run preview
```

## Speed Calculation Logic

1. **Primary**: Uses `navigator.geolocation.watchPosition` which provides `coords.speed` in meters/second directly from the GPS chip
2. **Fallback**: When `coords.speed` is unavailable, calculates speed as `distance ÷ time` between consecutive GPS readings
3. **Smoothing**: A rolling average (window size 5) filters out GPS jitter and sudden spikes
4. **Spike filter**: Speeds above 300 km/h are rejected as GPS glitches
5. **Accuracy gate**: Readings with accuracy worse than 20 meters are discarded

## Distance Calculation

Uses the **Haversine formula** which calculates the great-circle distance between two GPS coordinates, accounting for Earth's curvature. This is the standard approach for short-to-medium distances in GPS tracking.

Additional filtering:
- Movements less than 3 meters are ignored (prevents GPS drift when stationary)
- Poor accuracy readings are discarded to prevent phantom distance

## GPS Error Handling

| State | Handling |
|---|---|
| Loading | Shows "Acquiring GPS signal" with pulsing indicator |
| Active | Shows accuracy in meters (e.g. ±5m) |
| Denied | Full-screen message asking user to enable permissions |
| Unsupported | Full-screen message recommending a modern browser |
| Timeout | Banner with retry message (GPS keeps trying) |
| Poor accuracy | Silently discards readings worse than 20m |

## Converting to Mobile App (Capacitor)

This app is structured for easy Capacitor conversion:

```bash
npm install @capacitor/core @capacitor/cli
npx cap init "GPS Speedometer" com.yourname.speedometer --web-dir dist
npm run build
npx cap add android
npx cap add ios
npx cap sync
npx cap open android  # or: npx cap open ios
```

Key notes:
- The app uses no backend — all data stays on-device
- The Geolocation API works natively in Capacitor
- For better background GPS tracking on mobile, install `@capacitor/geolocation`
- The PWA manifest and service worker are already configured

## Project Structure

```
src/
  components/
    AnalogSpeedometer.jsx   # SVG dial with animated needle
    DigitalSpeedometer.jsx  # Large numeric speed display
    TripStats.jsx           # Distance, avg/max speed, duration grid
    Controls.jsx            # Start/Pause/Resume/Reset buttons
    SettingsPanel.jsx       # Speed limit, dial max, trip history
  hooks/
    useGeolocation.js       # GPS wrapper (permission, error handling)
    useTripTracker.js       # Trip state machine (distance, speed, timer)
  utils/
    distance.js             # Haversine formula
    speed.js                # Conversion, smoothing, formatting
    storage.js              # localStorage persistence, export
  App.jsx                   # Root component (wires everything together)
  main.jsx                  # Entry point + PWA registration
  index.css                 # Tailwind imports + custom animations
public/
  manifest.json             # PWA manifest
  sw.js                     # Service worker for offline support
  favicon.svg               # App icon
```

## Tech Stack

- React 19 (Vite)
- JavaScript (JSX, no TypeScript)
- Tailwind CSS v4
- Browser Geolocation API
- localStorage
- No backend, no paid libraries
