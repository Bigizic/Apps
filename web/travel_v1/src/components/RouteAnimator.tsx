import { useRef, useState } from "react";
import mapboxgl from "mapbox-gl";
import { gsap } from "gsap";
import * as turf from "@turf/turf";
import type { Stop, ThemeMode } from "../types";
import { buildSegmentCoords } from "../utils/geo";

type Props = {
  map: mapboxgl.Map | null;
  stops: Stop[];
  theme: ThemeMode;
  audioSrc: string;
};

const airplaneSvg = (color: string) =>
  `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='28' height='28' viewBox='0 0 24 24' fill='${encodeURIComponent(
    color
  )}'><path d='M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9L2 14v2l8-2.5V19l-2 1.5V22l3-1 3 1v-1.5L13 19v-5.5l8 2.5z'/></svg>`;

export default function RouteAnimator({ map, stops, theme, audioSrc }: Props) {
  const markerRef = useRef<mapboxgl.Marker | null>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const play = () => {
    if (!map || stops.length < 2) {
      return;
    }
    timelineRef.current?.kill();
    const color = theme === "dark" ? "#d6e5ff" : "#1849b1";
    if (!markerRef.current) {
      const el = document.createElement("div");
      el.className = "airplane-marker";
      el.style.backgroundImage = `url("${airplaneSvg(color)}")`;
      markerRef.current = new mapboxgl.Marker({ element: el })
        .setLngLat(stops[0].coords)
        .addTo(map);
    }
    setIsPlaying(true);

    const timeline = gsap.timeline({
      onComplete: () => setIsPlaying(false)
    });

    stops.slice(1).forEach((stop, index) => {
      const from = stops[index];
      const to = stop;
      const segmentCoords = buildSegmentCoords(from, to);
      const line = turf.lineString(segmentCoords);
      const length = turf.length(line, { units: "kilometers" });
      const state = { dist: 0 };

      timeline.add(() => {
        map.flyTo({
          center: to.coords,
          zoom: Math.min(6.4, map.getZoom() + 1.2),
          speed: 0.6,
          curve: 1.6,
          essential: true
        });
      });

      timeline.to(state, {
        dist: length,
        duration: Math.max(1.8, length / 800),
        ease: "none",
        onUpdate: () => {
          const point = turf.along(line, state.dist, { units: "kilometers" });
          const coords = point.geometry.coordinates as [number, number];
          markerRef.current?.setLngLat(coords);
        }
      });
    });

    timelineRef.current = timeline;
  };

  const stop = () => {
    timelineRef.current?.kill();
    setIsPlaying(false);
  };

  return (
    <div className="glass-card">
      <h3>Route Animation</h3>
      <p>Play the cinematic route preview with camera flyovers.</p>
      <div className="row">
        <button className="pill" onClick={play} disabled={isPlaying}>
          Play Route
        </button>
        <button className="pill ghost" onClick={stop}>
          Stop
        </button>
      </div>
      {audioSrc ? (
        <audio className="audio-preview" src={audioSrc} controls />
      ) : null}
    </div>
  );
}
