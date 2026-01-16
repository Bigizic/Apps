import * as THREE from "three";

export type LatLng = { lat: number; lng: number };

export function latLngToVector3(lat: number, lng: number, radius = 1) {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  const x = -(radius * Math.sin(phi) * Math.cos(theta));
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);
  return new THREE.Vector3(x, y, z);
}

export function greatCirclePoints(
  start: LatLng,
  end: LatLng,
  segments = 128,
  radius = 1.03
) {
  const startVec = latLngToVector3(start.lat, start.lng, radius).normalize();
  const endVec = latLngToVector3(end.lat, end.lng, radius).normalize();
  const angle = startVec.angleTo(endVec);
  const points: THREE.Vector3[] = [];

  for (let i = 0; i <= segments; i += 1) {
    const t = i / segments;
    const sinA = Math.sin((1 - t) * angle);
    const sinB = Math.sin(t * angle);
    const sinAngle = Math.sin(angle) || 1;
    const vec = new THREE.Vector3()
      .copy(startVec)
      .multiplyScalar(sinA)
      .add(endVec.clone().multiplyScalar(sinB))
      .divideScalar(sinAngle)
      .normalize()
      .multiplyScalar(radius + Math.sin(Math.PI * t) * 0.08);
    points.push(vec);
  }

  return points;
}

export function buildRouteCurve(start: LatLng, end: LatLng) {
  const points = greatCirclePoints(start, end);
  return new THREE.CatmullRomCurve3(points);
}
