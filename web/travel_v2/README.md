# Journey Clips — Travel Map Recap Creator

Lightweight travel recap creator built with React 19 + Vite + TypeScript. Add cities, animate routes, drop photos, and export a vertical TikTok-style clip with background music.

## Features

- Add cities via search (OpenStreetMap Nominatim) or map click
- Animated dashed routes with a moving plane emoji
- Auto-zooming map and follow-along playback
- City photo thumbnails and names fade in as you travel
- Background music upload + player
- 45–90 second vertical animation (9:16 preview)
- Export video as WebM (MP4 if supported by your browser)

## Getting started

```bash
npm install
npm run dev
```

Open `http://localhost:5173`.

## How it works

- **Search:** Uses OpenStreetMap Nominatim (no API key required).
- **Animation:** Framer Motion drives UI transitions; Leaflet + CSS handles map path animations.
- **Export:** `html2canvas` snapshots the preview while `CCapture.js` compiles a WebM file. MP4 uses the browser `MediaRecorder` API if supported.

## Usage tips

- Add 3–7 cities for a clean 45–90s clip.
- Upload square photos for best thumbnail fit.
- Use WebM for the most reliable export; MP4 depends on browser support.

## Deploy for free

### Vercel

1. Push this repo to GitHub.
2. Import into Vercel.
3. Framework: **Vite**.
4. Build Command: `npm run build`
5. Output Directory: `dist`

### Netlify

1. Push this repo to GitHub.
2. New site from Git.
3. Build Command: `npm run build`
4. Publish Directory: `dist`

## Credits

- Map data & tiles: OpenStreetMap contributors.
- Built with React, Vite, Leaflet, Framer Motion, html2canvas, CCapture.js.
