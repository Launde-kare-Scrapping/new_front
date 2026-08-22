'use client';

import React, { useState, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera } from '@react-three/drei';
import { NebulaScene } from './NebulaScene';
import { ResearchCore3D } from './ResearchCore3D';
import { JobConstellation3D } from './JobConstellation3D';
import { GravitasAgent3D } from './GravitasAgent3D';
import { Header3D } from './Header3D';
import { JobListing } from '../JobCard';
import { Sparkles, Eye, Layers, Compass, Play, Flame } from 'lucide-react';

const API = 'http://localhost:4000';

export function ZeroGravityPortal({
  jobs,
  onTriggerScrape,
}: {
  jobs: JobListing[];
  onTriggerScrape?: () => void;
}) {
  const [selectedJob, setSelectedJob] = useState<JobListing | null>(null);
  const [cameraMode, setCameraMode] = useState<'orbit' | 'overview'>('orbit');

  return (
    <div className="relative w-full h-screen bg-[#05020a] overflow-hidden select-none">
      {/* 3D R3F Canvas Scene */}
      <Canvas
        gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
        className="w-full h-full cursor-grab active:cursor-grabbing"
      >
        <PerspectiveCamera makeDefault position={[0, 2, 28]} fov={55} />

        {/* Ambient & Dynamic Lighting */}
        <ambientLight intensity={0.6} />
        <directionalLight position={[10, 15, 10]} intensity={1.2} color="#c4b5fd" />
        <pointLight position={[-15, -10, -10]} intensity={2} color="#7c3aed" />

        {/* Orbit Camera Controls with Smooth Damping */}
        <OrbitControls
          enablePan={false}
          enableZoom={true}
          minDistance={14}
          maxDistance={42}
          maxPolarAngle={Math.PI / 1.7}
          minPolarAngle={Math.PI / 3.5}
          dampingFactor={0.05}
          rotateSpeed={0.6}
        />

        <Suspense fallback={null}>
          {/* Swirling Nebula and Distant Starfield */}
          <NebulaScene />

          {/* Floating Holographic Title & Nav Header */}
          <Header3D position={[0, 8.5, 0]} onTriggerScrape={onTriggerScrape} />

          {/* Central Pulsating Antigravity Research Core */}
          <ResearchCore3D position={[0, 0, 0]} />

          {/* Dynamic Orbiting Job Opportunities Constellation */}
          <JobConstellation3D
            jobs={jobs}
            selectedJob={selectedJob}
            onSelectJob={(j) => setSelectedJob(j)}
          />

          {/* Active 3D AI Chat Agent Entity (GRAVITAS) on the Right */}
          <GravitasAgent3D position={[11, 0.5, 0]} onTriggerScrape={onTriggerScrape} />
        </Suspense>
      </Canvas>

      {/* Floating 3D Navigation Overlay Controls (Bottom HUD) */}
      <div className="absolute bottom-6 left-6 right-6 z-30 pointer-events-none flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Spatial Instructions Pill */}
        <div className="pointer-events-auto flex items-center gap-3 px-4 py-2 rounded-full bg-[#0b041a]/85 backdrop-blur-xl border border-purple-400/30 text-xs font-mono text-purple-200 shadow-xl">
          <Compass className="w-4 h-4 text-teal-300 animate-spin" />
          <span>DRAG TO ROTATE 3D VOID • CLICK CRYSTALS TO INSPECT</span>
        </div>

        {/* Active Nodes Counter */}
        <div className="pointer-events-auto flex items-center gap-2 px-4 py-2 rounded-full bg-teal-500/15 border border-teal-400/40 text-xs font-mono text-teal-200 shadow-[0_0_20px_rgba(45,212,191,0.3)]">
          <Sparkles className="w-3.5 h-3.5 text-teal-300" />
          <span>{jobs.length} ORBITING JOB NODES ACTIVE</span>
        </div>
      </div>
    </div>
  );
}
