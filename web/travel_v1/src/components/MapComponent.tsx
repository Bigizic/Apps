import { useEffect, useRef } from "react";
import mapboxgl from "mapbox-gl";
import MapboxGeocoder from "@mapbox/mapbox-gl-geocoder";
import type { Stop, ThemeMode } from "../types";
import { buildGreatCircleRoute, reverseGeocode } from "../utils/geo";

type Props = {
  token: string;
  theme: ThemeMode;
  stops: Stop[];
  selectedStopId: string | null;
  onAddStop: (payload: { name: string; coords: [number, number] }) => void;
  onSelectStop: (id: string | null) => void;
  onMapReady: (map: mapboxgl.Map) => void;
};

const mapStyles = {
  dark: "mapbox://styles/mapbox/dark-v11",
  light: "mapbox://styles/mapbox/light-v11"
};

export default function MapComponent({
  token,
  theme,
  stops,
  selectedStopId,
  onAddStop,
  onSelectStop,
  onMapReady
}: Props) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const popupRef = useRef<mapboxgl.Popup | null>(null);
  const geocoderContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current || !token) {
      return;
    }
    mapboxgl.accessToken = token;
    const map = new mapboxgl.Map({
      container: containerRef.current,
      style: mapStyles[theme],
      center: [10, 25],
      zoom: 2.2,
      pitch: 30,
      attributionControl: false
    });
    mapRef.current = map;
    onMapReady(map);

    map.addControl(new mapboxgl.AttributionControl({ compact: true }));
    map.addControl(new mapboxgl.NavigationControl({ showCompass: false }));

    map.on("load", () => {
      const geocoder = new MapboxGeocoder({
        accessToken: token,
        mapboxgl,
        marker: false,
        placeholder: "Search city or airport",
        types: "place,locality,airport",
        flyTo: {
          zoom: 6,
          speed: 1.2,
          curve: 1.4
        }
      });
      if (geocoderContainerRef.current) {
        geocoderContainerRef.current.innerHTML = "";
        geocoderContainerRef.current.appendChild(geocoder.onAdd(map));
      }
      geocoder.on("result", (event) => {
        const { center, place_name, text } = event.result;
        if (center) {
          onAddStop({
            name: place_name || text || "New stop",
            coords: [center[0], center[1]]
          });
        }
      });

      map.on("click", async (event) => {
        const coords: [number, number] = [event.lngLat.lng, event.lngLat.lat];
        let name = "Custom stop";
        if (token) {
          const placeName = await reverseGeocode(token, coords);
          if (placeName) {
            name = placeName;
          }
        }
        onAddStop({ name, coords });
      });
    });

    return () => {
      map.remove();
    };
  }, [onAddStop, onMapReady, theme, token]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !token) {
      return;
    }
    map.setStyle(mapStyles[theme]);
  }, [theme, token]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) {
      return;
    }

    const ensureSources = () => {
      if (!map.getSource("stops")) {
        map.addSource("stops", {
          type: "geojson",
          data: {
            type: "FeatureCollection",
            features: []
          }
        });
      }

      if (!map.getLayer("stops-layer")) {
        map.addLayer({
          id: "stops-layer",
          type: "circle",
          source: "stops",
          paint: {
            "circle-radius": 6,
            "circle-color": "#ffffff",
            "circle-stroke-color": "#5b8def",
            "circle-stroke-width": 2
          }
        });
      }

      if (!map.getSource("route")) {
        map.addSource("route", {
          type: "geojson",
          data: {
            type: "FeatureCollection",
            features: []
          }
        });
      }

      if (!map.getLayer("route-line")) {
        map.addLayer({
          id: "route-line",
          type: "line",
          source: "route",
          layout: {
            "line-cap": "round",
            "line-join": "round"
          },
          paint: {
            "line-color": theme === "dark" ? "#76b1ff" : "#2c6cff",
            "line-width": 3,
            "line-opacity": 0.8
          }
        });
      }
    };

    const updateSources = () => {
      const stopFeatures = stops.map((stop) => ({
        type: "Feature",
        properties: { id: stop.id, name: stop.name },
        geometry: {
          type: "Point",
          coordinates: stop.coords
        }
      }));
      const stopsSource = map.getSource("stops") as mapboxgl.GeoJSONSource;
      if (stopsSource) {
        stopsSource.setData({
          type: "FeatureCollection",
          features: stopFeatures
        });
      }

      const routeSource = map.getSource("route") as mapboxgl.GeoJSONSource;
      if (routeSource) {
        const line = buildGreatCircleRoute(stops);
        routeSource.setData(
          line
            ? line
            : {
                type: "FeatureCollection",
                features: []
              }
        );
      }
    };

    const handleStyle = () => {
      ensureSources();
      updateSources();
    };

    const handleStopClick = (event: mapboxgl.MapLayerMouseEvent) => {
      const feature = event.features?.[0];
      const id = feature?.properties?.id;
      if (id) {
        onSelectStop(id);
      }
    };

    map.on("style.load", handleStyle);
    handleStyle();
    map.on("click", "stops-layer", handleStopClick);

    return () => {
      map.off("style.load", handleStyle);
      map.off("click", "stops-layer", handleStopClick);
    };
  }, [onSelectStop, stops, theme]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedStopId) {
      if (popupRef.current) {
        popupRef.current.remove();
      }
      return;
    }
    const stop = stops.find((item) => item.id === selectedStopId);
    if (!stop) {
      return;
    }
    if (popupRef.current) {
      popupRef.current.remove();
    }
    const photoMarkup =
      stop.photos.length > 0
        ? `<img src="${stop.photos[0]}" alt="stop photo" />`
        : "";
    const popup = new mapboxgl.Popup({ offset: 12, closeButton: false })
      .setLngLat(stop.coords)
      .setHTML(
        `<div class="map-popup">
          <strong>${stop.name}</strong>
          <span>${stop.date || ""}</span>
          ${photoMarkup}
        </div>`
      )
      .addTo(map);
    popupRef.current = popup;
  }, [selectedStopId, stops]);

  return (
    <div className="map-wrapper">
      <div className="geocoder-container" ref={geocoderContainerRef} />
      <div className="mapbox-container" ref={containerRef} />
      {!token ? (
        <div className="map-overlay">
          Add a Mapbox token to activate the interactive map.
        </div>
      ) : null}
    </div>
  );
}
