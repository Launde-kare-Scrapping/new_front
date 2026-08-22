'use client';

import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, Sphere, MeshDistortMaterial } from '@react-three/drei';
import * as THREE from 'three';

export function ResearchCore3D({ position = [0, 0, 0] }: { position?: [number, number, number] }) {
  const coreRef = useRef<THREE.Mesh | null>(null);
  const ring1Ref = useRef<THREE.Mesh | null>(null);
  const ring2Ref = useRef<THREE.Mesh | null>(null);
  const ring3Ref = useRef<THREE.Mesh | null>(null);
  const lightRef = useRef<THREE.PointLight | null>(null);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;

    if (coreRef.current) {
      coreRef.current.rotation.y += delta * 0.4;
      coreRef.current.rotation.z += delta * 0.2;
    }
    if (ring1Ref.current) {
      ring1Ref.current.rotation.x += delta * 0.6;
      ring1Ref.current.rotation.y += delta * 0.3;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.y -= delta * 0.5;
      ring2Ref.current.rotation.z += delta * 0.4;
    }
    if (ring3Ref.current) {
      ring3Ref.current.rotation.z += delta * 0.7;
      ring3Ref.current.rotation.x -= delta * 0.2;
    }
    if (lightRef.current) {
      lightRef.current.intensity = 3.5 + Math.sin(t * 3) * 1.2;
    }
  });

  return (
    <group position={position}>
      {/* Dynamic Point Light from Core */}
      <pointLight ref={lightRef} color="#2dd4bf" intensity={4} distance={60} decay={2} />
      <pointLight color="#a855f7" intensity={2.5} distance={40} position={[0, 2, 0]} />

      <Float speed={2} rotationIntensity={0.5} floatIntensity={1}>
        {/* Pulsating Internal Plasma Core */}
        <Sphere ref={coreRef} args={[2.2, 64, 64]}>
          <MeshDistortMaterial
            color="#2dd4bf"
            emissive="#a855f7"
            emissiveIntensity={1.8}
            roughness={0.1}
            metalness={0.9}
            distort={0.45}
            speed={3}
            transparent
            opacity={0.85}
          />
        </Sphere>

        {/* Inner Glowing Crystal Seed */}
        <mesh>
          <octahedronGeometry args={[1.2, 0]} />
          <meshStandardMaterial
            color="#ffffff"
            emissive="#38bdf8"
            emissiveIntensity={3}
            wireframe
          />
        </mesh>

        {/* Gyroscope Orbit Ring 1 - Cyan */}
        <mesh ref={ring1Ref}>
          <torusGeometry args={[4.2, 0.06, 16, 100]} />
          <meshStandardMaterial
            color="#2dd4bf"
            emissive="#2dd4bf"
            emissiveIntensity={2.5}
            transparent
            opacity={0.9}
          />
        </mesh>

        {/* Gyroscope Orbit Ring 2 - Violet */}
        <mesh ref={ring2Ref}>
          <torusGeometry args={[5.2, 0.06, 16, 100]} />
          <meshStandardMaterial
            color="#a855f7"
            emissive="#c084fc"
            emissiveIntensity={2.2}
            transparent
            opacity={0.85}
          />
        </mesh>

        {/* Gyroscope Orbit Ring 3 - Outer Dotted Filament */}
        <mesh ref={ring3Ref}>
          <torusGeometry args={[6.4, 0.04, 16, 100]} />
          <meshStandardMaterial
            color="#ffffff"
            emissive="#38bdf8"
            emissiveIntensity={2}
            wireframe
          />
        </mesh>
      </Float>
    </group>
  );
}
