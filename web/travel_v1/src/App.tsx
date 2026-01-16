import { useMemo, useState } from "react";
import type { Stop, ThemeMode } from "./types";
import MapComponent from "./components/MapComponent";
import RouteAnimator from "./components/RouteAnimator";
import TimelinePanel from "./components/TimelinePanel";
import PhotoManager from "./components/PhotoManager";
import AudioPicker from "./components/AudioPicker";
import VideoExporter from "./components/VideoExporter";
import AISuggester from "./components/AISuggester";
import mapboxgl from "mapbox-gl";

const defaultStops: Stop[] = [
  {
    id: "demo-1",
    name: "Lisbon, Portugal",
    coords: [-9.1393, 38.7223],
    date: "2026-07-10",
    note: "Sunrise cliffs",
    photos: []
  },
  {
    id: "demo-2",
    name: "Marrakesh, Morocco",
    coords: [-7.9811, 31.6295],
    date: "2026-07-14",
    note: "Souk wander",
    photos: []
  }
];

const getId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `stop-${Date.now()}`;

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>("dark");
  const [mapboxToken, setMapboxToken] = useState(
    import.meta.env.VITE_MAPBOX_TOKEN ?? ""
  );
  const [mapInstance, setMapInstance] = useState<mapboxgl.Map | null>(null);
  const [stops, setStops] = useState<Stop[]>(defaultStops);
  const [selectedStopId, setSelectedStopId] = useState<string | null>(
    defaultStops[0]?.id ?? null
  );
  const [audioSrc, setAudioSrc] = useState<string>("");

  const selectedStop = useMemo(
    () => stops.find((stop) => stop.id === selectedStopId) ?? null,
    [stops, selectedStopId]
  );

  const handleAddStop = (payload: {
    name: string;
    coords: [number, number];
  }) => {
    const newStop: Stop = {
      id: getId(),
      name: payload.name,
      coords: payload.coords,
      date: new Date().toISOString().slice(0, 10),
      note: "",
      photos: []
    };
    setStops((prev) => [...prev, newStop]);
    setSelectedStopId(newStop.id);
  };

  const handleUpdateStop = (id: string, updates: Partial<Stop>) => {
    setStops((prev) =>
      prev.map((stop) => (stop.id === id ? { ...stop, ...updates } : stop))
    );
  };

  const handleRemoveStop = (id: string) => {
    setStops((prev) => prev.filter((stop) => stop.id !== id));
    if (selectedStopId === id) {
      setSelectedStopId(null);
    }
  };

  const handleMoveStop = (id: string, direction: "up" | "down") => {
    setStops((prev) => {
      const index = prev.findIndex((stop) => stop.id === id);
      if (index === -1) {
        return prev;
      }
      const newIndex = direction === "up" ? index - 1 : index + 1;
      if (newIndex < 0 || newIndex >= prev.length) {
        return prev;
      }
      const clone = [...prev];
      const [moved] = clone.splice(index, 1);
      clone.splice(newIndex, 0, moved);
      return clone;
    });
  };

  const handleApplyStops = (nextStops: Stop[]) => {
    setStops(nextStops);
    setSelectedStopId(nextStops[0]?.id ?? null);
  };

  return (
    <div className={`app app--${theme}`}>
      <aside className="sidebar">
        <div className="glass-card hero-card">
          <h1>Travel Route Studio</h1>
          <p>
            Build cinematic travel recaps with animated routes, photos, and
            music.
          </p>
          <div className="row">
            <button
              className="pill"
              onClick={() =>
                setTheme((prev) => (prev === "dark" ? "light" : "dark"))
              }
            >
              {theme === "dark" ? "Light Mode" : "Dark Mode"}
            </button>
            <button
              className="pill ghost"
              onClick={() => {
                setStops([]);
                setSelectedStopId(null);
              }}
            >
              Clear Stops
            </button>
          </div>
        </div>

        <div className="glass-card">
          <h3>Mapbox Token</h3>
          <input
            value={mapboxToken}
            onChange={(event) => setMapboxToken(event.target.value)}
            placeholder="pk.eyJ1Ijoi..."
          />
          <small>
            Stored locally in memory. Set VITE_MAPBOX_TOKEN for persistence.
          </small>
        </div>

        <TimelinePanel
          stops={stops}
          selectedStopId={selectedStopId}
          onSelect={setSelectedStopId}
          onMove={handleMoveStop}
          onRemove={handleRemoveStop}
          onUpdate={handleUpdateStop}
        />

        <PhotoManager stop={selectedStop} onUpdate={handleUpdateStop} />

        <AudioPicker audioSrc={audioSrc} onChange={setAudioSrc} />

        <AISuggester onApplyStops={handleApplyStops} />

        <RouteAnimator
          map={mapInstance}
          stops={stops}
          theme={theme}
          audioSrc={audioSrc}
        />

        <VideoExporter map={mapInstance} />
      </aside>

      <main className="map-area">
        <MapComponent
          token={mapboxToken}
          theme={theme}
          stops={stops}
          selectedStopId={selectedStopId}
          onAddStop={handleAddStop}
          onSelectStop={setSelectedStopId}
          onMapReady={setMapInstance}
        />
      </main>
    </div>
  );
}
