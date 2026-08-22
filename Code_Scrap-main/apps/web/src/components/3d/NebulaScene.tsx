'use client';

import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export function NebulaScene() {
  const starsRef = useRef<THREE.Points | null>(null);
  const nebulaRef = useRef<THREE.Group | null>(null);

  // Distant glowing star cluster particles (2000 stars)
  const [starPositions, starColors] = useMemo(() => {
    const count = 2000;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    const palette = [
      new THREE.Color('#c4b5fd'), // lilac
      new THREE.Color('#a855f7'), // violet
      new THREE.Color('#38bdf8'), // cyan
      new THREE.Color('#ffffff'), // pure white
      new THREE.Color('#f43f5e'), // rose flare
    ];

    for (let i = 0; i < count; i++) {
      const radius = 80 + Math.random() * 280;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(Math.random() * 2 - 1);

      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = radius * Math.cos(phi);

      const color = palette[Math.floor(Math.random() * palette.length)];
      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;
    }

    return [positions, colors];
  }, []);

  // Swirling Cosmic Nebula Cloud Dust (600 glowing particles)
  const [nebulaPositions, nebulaColors] = useMemo(() => {
    const count = 600;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    const nebColor1 = new THREE.Color('#7c3aed'); // deep violet
    const nebColor2 = new THREE.Color('#2dd4bf'); // radiant teal
    const nebColor3 = new THREE.Color('#c084fc'); // lilac

    for (let i = 0; i < count; i++) {
      const arm = i % 3;
      const angle = (i / count) * Math.PI * 6 + (arm * Math.PI * 2) / 3;
      const dist = 25 + Math.random() * 95;
      const spread = (Math.random() - 0.5) * 22;

      positions[i * 3] = Math.cos(angle) * dist + spread;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 35;
      positions[i * 3 + 2] = Math.sin(angle) * dist + spread;

      const mix = Math.random();
      const color = mix < 0.45 ? nebColor1 : mix < 0.8 ? nebColor2 : nebColor3;
      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;
    }

    return [positions, colors];
  }, []);

  useFrame((state, delta) => {
    if (starsRef.current) {
      starsRef.current.rotation.y += delta * 0.015;
      starsRef.current.rotation.x += delta * 0.005;
    }
    if (nebulaRef.current) {
      nebulaRef.current.rotation.y += delta * 0.035;
      nebulaRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.2) * 0.08;
    }
  });

  return (
    <group>
      {/* Distant Starfield Clusters */}
      <points ref={starsRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={starPositions.length / 3}
            array={starPositions}
            itemSize={3}
          />
          <bufferAttribute
            attach="attributes-color"
            count={starColors.length / 3}
            array={starColors}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={1.2}
          vertexColors
          transparent
          opacity={0.85}
          sizeAttenuation
          blending={THREE.AdditiveBlending}
        />
      </points>

      {/* Swirling Nebula Gas Dust Cloud */}
      <group ref={nebulaRef}>
        <points>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              count={nebulaPositions.length / 3}
              array={nebulaPositions}
              itemSize={3}
            />
            <bufferAttribute
              attach="attributes-color"
              count={nebulaColors.length / 3}
              array={nebulaColors}
              itemSize={3}
            />
          </bufferGeometry>
          <pointsMaterial
            size={3.8}
            vertexColors
            transparent
            opacity={0.6}
            sizeAttenuation
            blending={THREE.AdditiveBlending}
          />
        </points>
      </group>
    </group>
  );
}
