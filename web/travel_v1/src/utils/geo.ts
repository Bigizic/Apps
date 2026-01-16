import * as turf from "@turf/turf";
import type { Stop } from "../types";

export const buildGreatCircleRoute = (stops: Stop[]) => {
  if (stops.length < 2) {
    return null;
  }

  const coords: number[][] = [];
  stops.forEach((stop, index) => {
    if (index === 0) {
      coords.push(stop.coords);
      return;
    }
    const prev = stops[index - 1];
    const line = turf.greatCircle(prev.coords, stop.coords, {
      npoints: 80
    });
    line.geometry.coordinates.forEach((pt, ptIndex) => {
      if (index > 0 && ptIndex === 0) {
        return;
      }
      coords.push(pt);
    });
  });

  return {
    type: "Feature" as const,
    properties: {},
    geometry: {
      type: "LineString" as const,
      coordinates: coords
    }
  };
};

export const buildSegmentCoords = (from: Stop, to: Stop) => {
  const line = turf.greatCircle(from.coords, to.coords, { npoints: 120 });
  return line.geometry.coordinates as [number, number][];
};

export const reverseGeocode = async (
  token: string,
  coords: [number, number]
) => {
  const [lng, lat] = coords;
  const url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${lng},${lat}.json?types=place,locality,airport&access_token=${token}`;
  const response = await fetch(url);
  if (!response.ok) {
    return null;
  }
  const data = (await response.json()) as {
    features: Array<{ place_name: string }>;
  };
  return data.features?.[0]?.place_name ?? null;
};
