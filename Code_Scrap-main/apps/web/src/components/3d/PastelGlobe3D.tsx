'use client';

import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Sphere, MeshDistortMaterial, Float, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';

interface LocationNode {
  id: string;
  position: [number, number, number];
  color: string;
  size: number;
}

function OrganicGlobe({
  hoveredJobId,
}: {
  hoveredJobId?: string | null;
}) {
  const meshRef = useRef<THREE.Mesh | null>(null);
  const wireframeRef = useRef<THREE.Mesh | null>(null);
  const nodesGroupRef = useRef<THREE.Group | null>(null);

  // Soft Warm Palette for Nodes: Blush Pink, Warm Peach, Muted Violet, Dusty Rose
  const nodes: LocationNode[] = useMemo(() => {
    const palette = ['#f43f5e', '#fb7185', '#c084fc', '#f97316', '#e879f9', '#a855f7'];
    const list: LocationNode[] = [];
    const count = 28;

    for (let i = 0; i < count; i++) {
      const phi = Math.acos(-1 + (2 * i) / count);
      const theta = Math.sqrt(count * Math.PI) * phi;
      const r = 2.45;

      const x = r * Math.sin(phi) * Math.cos(theta);
      const y = r * Math.sin(phi) * Math.sin(theta);
      const z = r * Math.cos(phi);

      list.push({
        id: `node-${i}`,
        position: [x, y, z],
        color: palette[i % palette.length],
        size: 0.08 + (i % 3) * 0.04,
      });
    }

    return list;
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;

    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 0.22;
      meshRef.current.rotation.x = Math.sin(t * 0.25) * 0.08;
    }
    if (wireframeRef.current) {
      wireframeRef.current.rotation.y += delta * 0.22;
      wireframeRef.current.rotation.x = Math.sin(t * 0.25) * 0.08;
    }
    if (nodesGroupRef.current) {
      nodesGroupRef.current.rotation.y += delta * 0.22;
      nodesGroupRef.current.rotation.x = Math.sin(t * 0.25) * 0.08;
    }
  });

  return (
    <Float speed={1.8} rotationIntensity={0.25} floatIntensity={0.4}>
      {/* 1. Translucent Amorphous Jelly-like Sphere (Warm Blush Pink & Muted Lilac) */}
      <Sphere ref={meshRef} args={[2.4, 64, 64]}>
        <MeshDistortMaterial
          color="#fce7ef"
          emissive="#e9d5ff"
          emissiveIntensity={0.5}
          roughness={0.1}
          metalness={0.1}
          transmission={0.88}
          thickness={1.3}
          transparent
          opacity={0.85}
          distort={0.38}
          speed={2.0}
        />
      </Sphere>

      {/* 2. Soft Delicate Wireframe Gridlines */}
      <Sphere ref={wireframeRef} args={[2.44, 28, 28]}>
        <meshStandardMaterial
          color="#d8b4fe"
          emissive="#e9d5ff"
          emissiveIntensity={0.4}
          wireframe
          transparent
          opacity={0.28}
        />
      </Sphere>

      {/* 3. Glowing Location Dots (Blush Pink, Dusty Rose, Peach, Muted Violet) */}
      <group ref={nodesGroupRef}>
        {nodes.map((node) => (
          <mesh key={node.id} position={node.position}>
            <sphereGeometry args={[node.size, 16, 16]} />
            <meshStandardMaterial
              color={node.color}
              emissive={node.color}
              emissiveIntensity={hoveredJobId ? 3.5 : 2.2}
            />
          </mesh>
        ))}
      </group>
    </Float>
  );
}

export function PastelGlobe3D({
  hoveredJobId,
  isBackground = false,
}: {
  hoveredJobId?: string | null;
  isBackground?: boolean;
}) {
  return (
    <div
      className={
        isBackground
          ? 'absolute top-12 left-1/2 -translate-x-1/2 w-[520px] h-[520px] pointer-events-none select-none z-0 opacity-70'
          : 'relative w-full h-64 sm:h-72 select-none overflow-hidden rounded-3xl bg-gradient-to-b from-white/95 via-[#fcf6f7]/60 to-[#f9f3f7]/50 border border-[#ede2dc] shadow-[0_8px_30px_rgba(180,150,160,0.06)] backdrop-blur-xl'
      }
    >
      {/* Subtle Warm Background Grid Mesh */}
      <div
        className="absolute inset-0 opacity-20 pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(216, 180, 254, 0.25) 1px, transparent 1px), linear-gradient(to bottom, rgba(251, 113, 133, 0.2) 1px, transparent 1px)',
          backgroundSize: '32px 32px',
        }}
      />

      {/* Canvas */}
      <Canvas
        camera={{ position: [0, 0, 6.5], fov: 45 }}
        className="w-full h-full cursor-grab active:cursor-grabbing"
      >
        <ambientLight intensity={1.4} />
        <directionalLight position={[5, 10, 5]} intensity={1.6} color="#ffffff" />
        <pointLight position={[-5, -5, -2]} intensity={1} color="#f472b6" />
        <pointLight position={[5, 5, 2]} intensity={1.2} color="#c084fc" />

        <OrbitControls
          enableZoom={false}
          enablePan={false}
          autoRotate={false}
          maxPolarAngle={Math.PI / 1.8}
          minPolarAngle={Math.PI / 2.3}
          dampingFactor={0.05}
        />

        <OrganicGlobe hoveredJobId={hoveredJobId} />
      </Canvas>

      {!isBackground && (
        <div className="absolute bottom-3.5 left-4 z-10 flex items-center gap-2 px-3 py-1 rounded-full bg-[#fde8ee]/90 backdrop-blur-md border border-[#fbcfe8] text-[11px] font-mono text-[#863854] shadow-xs">
          <span className="w-2 h-2 rounded-full bg-[#f43f5e] animate-pulse" />
          <span className="font-bold tracking-wide">INDIAN EXTRACTION NODES ACTIVE</span>
        </div>
      )}
    </div>
  );
}
