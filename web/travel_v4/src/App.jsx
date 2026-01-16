import { useEffect, useMemo, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import { gsap } from 'gsap';
import 'mapbox-gl/dist/mapbox-gl.css';

const DEFAULT_STOPS = [
  {
    id: 'sfo',
    city: 'San Francisco',
    country: 'USA',
    coords: [-122.4194, 37.7749],
    photo:
      'https://images.unsplash.com/photo-1501594907352-04cda38ebc29?auto=format&fit=crop&w=1200&q=80',
    caption: 'Golden Gate at golden hour.',
  },
  {
    id: 'cdg',
    city: 'Paris',
    country: 'France',
    coords: [2.3522, 48.8566],
    photo:
      'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1200&q=80',
    caption: 'City lights along the Seine.',
  },
  {
    id: 'dxb',
    city: 'Dubai',
    country: 'UAE',
    coords: [55.2708, 25.2048],
    photo:
      'https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1200&q=80',
    caption: 'Desert tones and skyline glow.',
  },
  {
    id: 'hnd',
    city: 'Tokyo',
    country: 'Japan',
    coords: [139.6917, 35.6895],
    photo:
      'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=1200&q=80',
    caption: 'Neon nights in Shibuya.',
  },
];

const MAP_STYLE = 'mapbox://styles/mapbox/dark-v11';
const TOTAL_RECAP_SECONDS = 60;

const createPlaneElement = () => {
  const el = document.createElement('div');
  el.className = 'plane';
  el.innerHTML = `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M21.8 12.5 3.1 20.9c-.7.3-1.3-.4-1-1.1l3.7-6.8c.2-.3.2-.7 0-1l-3.7-6.8c-.3-.7.3-1.4 1-1.1l18.7 8.4c.7.3.7 1.2 0 1.5Z"/>
    </svg>
  `;
  return el;
};

const toRad = (value) => (value * Math.PI) / 180;

const haversineDistance = (a, b) => {
  const R = 6371000;
  const dLat = toRad(b[1] - a[1]);
  const dLng = toRad(b[0] - a[0]);
  const lat1 = toRad(a[1]);
  const lat2 = toRad(b[1]);

  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
};

const buildPath = (start, end, steps = 180, curveDirection = 1) => {
  const coords = [];
  const mid = [(start[0] + end[0]) / 2, (start[1] + end[1]) / 2];
  const dx = end[0] - start[0];
  const dy = end[1] - start[1];
  const dist = Math.hypot(dx, dy);
  const norm = dist === 0 ? [0, 0] : [-dy / dist, dx / dist];
  const curveOffset = Math.min(12, Math.max(3, dist * 0.55));
  const control = [mid[0] + norm[0] * curveOffset * curveDirection, mid[1] + norm[1] * curveOffset * curveDirection];

  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const oneMinus = 1 - t;
    coords.push([
      oneMinus * oneMinus * start[0] + 2 * oneMinus * t * control[0] + t * t * end[0],
      oneMinus * oneMinus * start[1] + 2 * oneMinus * t * control[1] + t * t * end[1],
    ]);
  }
  const distances = [0];
  let total = 0;
  for (let i = 1; i < coords.length; i += 1) {
    total += haversineDistance(coords[i - 1], coords[i]);
    distances.push(total);
  }
  return { coords, distances, total };
};

const pointAlongPath = (path, t) => {
  if (t <= 0) return path.coords[0];
  if (t >= 1) return path.coords[path.coords.length - 1];
  const target = path.total * t;
  for (let i = 1; i < path.coords.length; i += 1) {
    if (path.distances[i] >= target) {
      const prev = path.coords[i - 1];
      const next = path.coords[i];
      const segmentLength = path.distances[i] - path.distances[i - 1];
      const localT = segmentLength === 0 ? 0 : (target - path.distances[i - 1]) / segmentLength;
      return [prev[0] + (next[0] - prev[0]) * localT, prev[1] + (next[1] - prev[1]) * localT];
    }
  }
  return path.coords[path.coords.length - 1];
};

const partialPath = (path, t) => {
  if (t <= 0) return [path.coords[0]];
  if (t >= 1) return path.coords;
  const target = path.total * t;
  const coords = [];
  for (let i = 1; i < path.coords.length; i += 1) {
    coords.push(path.coords[i - 1]);
    if (path.distances[i] >= target) {
      const prev = path.coords[i - 1];
      const next = path.coords[i];
      const segmentLength = path.distances[i] - path.distances[i - 1];
      const localT = segmentLength === 0 ? 0 : (target - path.distances[i - 1]) / segmentLength;
      coords.push([prev[0] + (next[0] - prev[0]) * localT, prev[1] + (next[1] - prev[1]) * localT]);
      return coords;
    }
  }
  return path.coords;
};

const bearingBetween = (start, end) => {
  const startLat = toRad(start[1]);
  const startLng = toRad(start[0]);
  const endLat = toRad(end[1]);
  const endLng = toRad(end[0]);
  const y = Math.sin(endLng - startLng) * Math.cos(endLat);
  const x =
    Math.cos(startLat) * Math.sin(endLat) -
    Math.sin(startLat) * Math.cos(endLat) * Math.cos(endLng - startLng);
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
};

export default function App() {
  const [token, setToken] = useState(import.meta.env.VITE_MAPBOX_TOKEN || '');
  const [stops, setStops] = useState(DEFAULT_STOPS);
  const [photoCard, setPhotoCard] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingUrl, setRecordingUrl] = useState('');
  const [mapReady, setMapReady] = useState(false);
  const [newStop, setNewStop] = useState({
    city: '',
    country: '',
    lat: '',
    lng: '',
    photo: '',
    caption: '',
  });

  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const planeRef = useRef(null);
  const timelineRef = useRef(null);
  const photoRef = useRef(null);
  const pastRoutesRef = useRef([]);
  const recorderRef = useRef(null);

  const isTokenReady = useMemo(() => Boolean(token && token.trim().length > 10), [token]);

  useEffect(() => {
    if (!isTokenReady || mapRef.current) return;

    mapboxgl.accessToken = token.trim();
    const map = new mapboxgl.Map({
      container: mapContainerRef.current,
      style: MAP_STYLE,
      center: stops[0]?.coords ?? [0, 20],
      zoom: 1.7,
      pitch: 45,
      bearing: -10,
      antialias: true,
    });

    map.on('load', () => {
      map.setProjection('globe');
      map.setFog({
        range: [0.4, 10],
        color: 'rgb(8, 12, 26)',
        'high-color': 'rgb(15, 24, 52)',
        'space-color': 'rgb(4, 7, 18)',
        'horizon-blend': 0.02,
        'star-intensity': 0.2,
      });

      map.addSource('route-active', {
        type: 'geojson',
        data: {
          type: 'Feature',
          geometry: { type: 'LineString', coordinates: [stops[0]?.coords ?? [0, 0]] },
        },
      });

      map.addSource('route-past', {
        type: 'geojson',
        data: { type: 'FeatureCollection', features: [] },
      });

      map.addLayer({
        id: 'route-past',
        type: 'line',
        source: 'route-past',
        paint: {
          'line-color': '#4bd4ff',
          'line-opacity': 0.35,
          'line-width': 2.5,
        },
      });

      map.addLayer({
        id: 'route-active',
        type: 'line',
        source: 'route-active',
        paint: {
          'line-color': '#baf5ff',
          'line-opacity': 0.95,
          'line-width': 3.6,
        },
      });

      const planeMarker = new mapboxgl.Marker({
        element: createPlaneElement(),
        rotationAlignment: 'map',
      })
        .setLngLat(stops[0]?.coords ?? [0, 0])
        .addTo(map);
      planeRef.current = planeMarker;

      setMapReady(true);
      mapRef.current = map;
    });

    return () => {
      timelineRef.current?.kill();
      map.remove();
      mapRef.current = null;
      setMapReady(false);
    };
  }, [isTokenReady, stops]);

  useEffect(() => {
    const handleResize = () => mapRef.current?.resize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const updateActiveLine = (coords) => {
    const map = mapRef.current;
    if (!map) return;
    const source = map.getSource('route-active');
    if (source) {
      source.setData({
        type: 'Feature',
        geometry: { type: 'LineString', coordinates: coords },
      });
    }
  };

  const updatePastLines = (lines) => {
    const map = mapRef.current;
    if (!map) return;
    const source = map.getSource('route-past');
    if (source) {
      source.setData({
        type: 'FeatureCollection',
        features: lines.map((coords) => ({
          type: 'Feature',
          geometry: { type: 'LineString', coordinates: coords },
        })),
      });
    }
  };

  const focusCamera = (start, end) => {
    const map = mapRef.current;
    if (!map) return;
    const bounds = new mapboxgl.LngLatBounds(start, start);
    bounds.extend(end);
    map.fitBounds(bounds, {
      padding: { top: 160, bottom: 140, left: 80, right: 80 },
      duration: 1800,
    });
  };

  const buildTimeline = () => {
    if (!mapRef.current || stops.length < 2) return;
    timelineRef.current?.kill();
    pastRoutesRef.current = [];
    updatePastLines([]);
    setPhotoCard(null);

    const tl = gsap.timeline({
      paused: true,
      defaults: { ease: 'power2.inOut' },
      onComplete: () => setIsPlaying(false),
    });

    const legs = stops.length - 1;
    const legSeconds = TOTAL_RECAP_SECONDS / legs;
    const drawSeconds = legSeconds * 0.6;
    const lingerSeconds = legSeconds * 0.4;

    for (let i = 0; i < legs; i += 1) {
      const from = stops[i];
      const to = stops[i + 1];
      const curveDirection = i % 2 === 0 ? 1 : -1;
      const path = buildPath(from.coords, to.coords, 180, curveDirection);
      const heading = bearingBetween(from.coords, to.coords);

      tl.add(() => {
        focusCamera(from.coords, to.coords);
        planeRef.current?.setRotation(heading);
        updateActiveLine([from.coords]);
      });

      tl.to(
        { progress: 0 },
        {
          progress: 1,
          duration: drawSeconds,
          onUpdate() {
            const progress = this.targets()[0].progress;
            const partial = partialPath(path, progress);
            updateActiveLine(partial);
            const point = pointAlongPath(path, progress);
            planeRef.current?.setLngLat(point);
          },
        }
      );

      tl.add(() => {
        pastRoutesRef.current = [...pastRoutesRef.current, path.coords];
        updatePastLines(pastRoutesRef.current);
        setPhotoCard({
          city: to.city,
          country: to.country,
          photo: to.photo,
          caption: to.caption,
        });
      });

      tl.add(() => {
        requestAnimationFrame(() => {
          if (photoRef.current) {
            gsap.fromTo(
              photoRef.current,
              { autoAlpha: 0, y: 24, scale: 0.97 },
              { autoAlpha: 1, y: 0, scale: 1, duration: 0.7, ease: 'power3.out' }
            );
          }
        });
      });

      tl.to({}, { duration: Math.max(0.1, lingerSeconds - 0.7) });
      tl.add(() => setPhotoCard(null));
    }

    timelineRef.current = tl;
  };

  const handlePlay = () => {
    if (!mapRef.current) return;
    setIsPlaying(true);
    buildTimeline();
    timelineRef.current?.play(0);
  };

  const handleStop = () => {
    timelineRef.current?.pause(0);
    setIsPlaying(false);
  };

  const handleAddStop = (event) => {
    event.preventDefault();
    const lat = Number.parseFloat(newStop.lat);
    const lng = Number.parseFloat(newStop.lng);
    if (!newStop.city || Number.isNaN(lat) || Number.isNaN(lng)) return;

    setStops((prev) => [
      ...prev,
      {
        id: `${newStop.city}-${Date.now()}`,
        city: newStop.city.trim(),
        country: newStop.country.trim() || 'Unknown',
        coords: [lng, lat],
        photo: newStop.photo.trim() || DEFAULT_STOPS[0].photo,
        caption: newStop.caption.trim() || 'New memory unlocked.',
      },
    ]);

    setNewStop({ city: '', country: '', lat: '', lng: '', photo: '', caption: '' });
  };

  const startRecording = () => {
    if (!mapRef.current || isRecording) return;
    const canvas = mapRef.current.getCanvas();
    const stream = canvas.captureStream(30);
    const preferred = 'video/webm;codecs=vp9';
    const options = MediaRecorder.isTypeSupported(preferred) ? { mimeType: preferred } : undefined;
    const recorder = new MediaRecorder(stream, options);
    const chunks = [];
    recorder.ondataavailable = (event) => chunks.push(event.data);
    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: 'video/webm' });
      const url = URL.createObjectURL(blob);
      setRecordingUrl(url);
    };
    recorder.start();
    recorderRef.current = recorder;
    setIsRecording(true);
  };

  const stopRecording = () => {
    if (!recorderRef.current) return;
    recorderRef.current.stop();
    recorderRef.current = null;
    setIsRecording(false);
  };

  return (
    <div className="app">
      <header className="header">
        <div>
          <p className="eyebrow">Travel Recap Studio</p>
          <h1>Animated routes that feel cinematic.</h1>
          <p className="subhead">
            Build 60-second travel stories with curved lines, a moving plane, and photo moments.
          </p>
        </div>
        <div className="actions">
          <button
            className="primary"
            onClick={handlePlay}
            disabled={!isTokenReady || !mapReady || isPlaying}
          >
            {isPlaying ? 'Playing...' : 'Play recap'}
          </button>
          <button className="ghost" onClick={handleStop} disabled={!isPlaying}>
            Stop
          </button>
          <button
            className="ghost"
            onClick={isRecording ? stopRecording : startRecording}
            disabled={!mapReady}
          >
            {isRecording ? 'Stop export' : 'Export video'}
          </button>
        </div>
      </header>

      <main className="layout">
        <section className="panel">
          <div className="card">
            <h2>1. Mapbox access</h2>
            <p>Paste a token or set <span className="mono">VITE_MAPBOX_TOKEN</span> in a .env file.</p>
            <input
              type="password"
              placeholder="Mapbox public token"
              value={token}
              onChange={(event) => setToken(event.target.value)}
            />
            {!isTokenReady && <p className="hint">Need a token to load the map.</p>}
          </div>

          <div className="card">
            <h2>2. Route stops</h2>
            <p>Add a city → animate route → add photo → repeat.</p>
            <form className="form" onSubmit={handleAddStop}>
              <input
                type="text"
                placeholder="City"
                value={newStop.city}
                onChange={(event) => setNewStop((prev) => ({ ...prev, city: event.target.value }))}
              />
              <input
                type="text"
                placeholder="Country"
                value={newStop.country}
                onChange={(event) => setNewStop((prev) => ({ ...prev, country: event.target.value }))}
              />
              <div className="grid">
                <input
                  type="number"
                  step="0.0001"
                  placeholder="Lat"
                  value={newStop.lat}
                  onChange={(event) => setNewStop((prev) => ({ ...prev, lat: event.target.value }))}
                />
                <input
                  type="number"
                  step="0.0001"
                  placeholder="Lng"
                  value={newStop.lng}
                  onChange={(event) => setNewStop((prev) => ({ ...prev, lng: event.target.value }))}
                />
              </div>
              <input
                type="text"
                placeholder="Photo URL"
                value={newStop.photo}
                onChange={(event) => setNewStop((prev) => ({ ...prev, photo: event.target.value }))}
              />
              <input
                type="text"
                placeholder="Caption"
                value={newStop.caption}
                onChange={(event) => setNewStop((prev) => ({ ...prev, caption: event.target.value }))}
              />
              <button className="primary" type="submit">
                Add city
              </button>
            </form>
            <div className="stops">
              {stops.map((stop, index) => (
                <div key={stop.id} className="stop">
                  <span>{String(index + 1).padStart(2, '0')}</span>
                  <div>
                    <strong>{stop.city}</strong>
                    <p>{stop.country}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <h2>3. Export</h2>
            <p>Records the Mapbox canvas (MVP). Use an editor to add overlays if needed.</p>
            {recordingUrl && (
              <a className="download" href={recordingUrl} download="travel-recap.webm">
                Download last recording
              </a>
            )}
          </div>
        </section>

        <section className="preview">
          <div className="phone">
            <div className="map" ref={mapContainerRef} />
            <div className="overlay">
              <div className="title">
                <span className="badge">60 sec</span>
                <h3>Travel Recap</h3>
              </div>
              {photoCard && (
                <div className="photo-card" ref={photoRef}>
                  <img src={photoCard.photo} alt={photoCard.city} />
                  <div className="photo-info">
                    <strong>
                      {photoCard.city}, {photoCard.country}
                    </strong>
                    <p>{photoCard.caption}</p>
                  </div>
                </div>
              )}
            </div>
            {!isTokenReady && (
              <div className="overlay empty">
                <p>Enter a Mapbox token to preview the recap.</p>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
