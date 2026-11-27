# Haven — Industrial IoT Monitoring

A responsive dark-mode monitoring interface built with React, Vite, Tailwind CSS, and Lucide icons.

## Run locally

```sh
npm install
npm run dev
```

## Checks

```sh
npm run lint
npm run build
```

## Data and telemetry

- The app continues to load the device inventory from `/devices.json`.
- Overview counts, connection alerts, sensor readings, and device cards are derived from that response.
- Trend charts render timestamped points when a sensor includes a `history` array of `{ timestamp, value }` records. The current feed has no history or update timestamps, so the charts show an explicit unavailable state rather than invented telemetry.
- Light controls update the client-side view only. No live gateway command, authentication, or streaming connection is configured in this project.

## Project structure

- `src/components/` — responsive shell, device cards, status indicators, and telemetry visualizations
- `src/pages/` — overview, device inventory, gateway, and settings views
- `src/data/telemetry.js` — shared sensor-reading and timestamp helpers
- `src/index.css` — Tailwind CSS import, industrial color tokens, and global base styles
- `public/devices.json` — current sample inventory served by the existing device endpoint
