"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Line } from "@react-three/drei";
import { Suspense, useMemo, useRef } from "react";
import * as THREE from "three";
import { buildRouteCurve } from "../lib/routes";

const demoRoutes = [
  {
    from: { lat: 37.7749, lng: -122.4194 },
    to: { lat: 35.6895, lng: 139.6917 },
  },
  {
    from: { lat: -33.8688, lng: 151.2093 },
    to: { lat: 48.8566, lng: 2.3522 },
  },
];

function GlobeMesh() {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((_state, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 0.08;
    }
  });

  return (
    <mesh ref={meshRef}>
      <sphereGeometry args={[1, 64, 64]} />
      <meshStandardMaterial
        color="#0c1b3a"
        emissive="#1b3b72"
        emissiveIntensity={0.35}
        metalness={0.2}
        roughness={0.8}
      />
    </mesh>
  );
}

function Atmosphere() {
  return (
    <mesh>
      <sphereGeometry args={[1.07, 64, 64]} />
      <meshStandardMaterial
        color="#3b82f6"
        transparent
        opacity={0.12}
        emissive="#1d4ed8"
        emissiveIntensity={0.4}
      />
    </mesh>
  );
}

function Routes() {
  const curves = useMemo(
    () => demoRoutes.map((route) => buildRouteCurve(route.from, route.to)),
    []
  );

  return (
    <group>
      {curves.map((curve, index) => (
        <Line
          key={index}
          points={curve.getPoints(220)}
          color="#60a5fa"
          lineWidth={1.5}
          transparent
          opacity={0.9}
        />
      ))}
    </group>
  );
}

export default function Globe() {
  return (
    <Canvas camera={{ position: [0, 0, 2.8], fov: 42 }}>
      <Suspense fallback={null}>
        <ambientLight intensity={0.3} />
        <directionalLight position={[5, 5, 5]} intensity={1} />
        <pointLight position={[-4, -3, -2]} intensity={0.6} />
        <GlobeMesh />
        <Atmosphere />
        <Routes />
        <OrbitControls enableZoom={false} autoRotate autoRotateSpeed={0.6} />
      </Suspense>
    </Canvas>
  );
}
