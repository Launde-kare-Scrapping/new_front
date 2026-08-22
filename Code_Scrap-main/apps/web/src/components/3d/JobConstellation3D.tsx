'use client';

import React, { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, Html } from '@react-three/drei';
import * as THREE from 'three';
import { JobListing } from '../JobCard';
import { Sparkles, MapPin, Building2, ExternalLink, X, Briefcase, DollarSign } from 'lucide-react';

interface JobNodeProps {
  job: JobListing;
  index: number;
  total: number;
  radius?: number;
  onSelect: (job: JobListing) => void;
  isSelected: boolean;
}

function JobNode({ job, index, total, radius = 14, onSelect, isSelected }: JobNodeProps) {
  const meshRef = useRef<THREE.Mesh | null>(null);
  const groupRef = useRef<THREE.Group | null>(null);
  const [hovered, setHovered] = useState(false);

  // Position on spherical orbit around central core
  const phi = Math.acos(-1 + (2 * index) / total);
  const theta = Math.sqrt(total * Math.PI) * phi + index * 0.8;

  const baseX = radius * Math.cos(theta) * Math.sin(phi);
  const baseY = (radius * Math.sin(theta) * Math.sin(phi)) * 0.6;
  const baseZ = radius * Math.cos(phi);

  useFrame((state, delta) => {
    if (groupRef.current && !isSelected) {
      // Orbital drift in zero gravity
      const orbitSpeed = 0.08 + (index % 3) * 0.03;
      const angle = state.clock.elapsedTime * orbitSpeed + (index * Math.PI * 2) / total;
      groupRef.current.position.x = Math.cos(angle) * radius;
      groupRef.current.position.z = Math.sin(angle) * radius;
      groupRef.current.position.y = baseY + Math.sin(state.clock.elapsedTime * 0.8 + index) * 1.2;
    }

    if (meshRef.current) {
      meshRef.current.rotation.x += delta * 0.5;
      meshRef.current.rotation.y += delta * 0.7;
    }
  });

  return (
    <group ref={groupRef} position={[baseX, baseY, baseZ]}>
      <Float speed={2.5} rotationIntensity={0.6} floatIntensity={0.8}>
        {/* Holographic Geometric Crystal/Cube Mesh */}
        <mesh
          ref={meshRef}
          onPointerOver={(e) => {
            e.stopPropagation();
            setHovered(true);
            document.body.style.cursor = 'pointer';
          }}
          onPointerOut={() => {
            setHovered(false);
            document.body.style.cursor = 'auto';
          }}
          onClick={(e) => {
            e.stopPropagation();
            onSelect(job);
          }}
          scale={hovered ? 1.4 : isSelected ? 1.6 : 1}
        >
          {index % 2 === 0 ? (
            <octahedronGeometry args={[1.2, 0]} />
          ) : (
            <dodecahedronGeometry args={[1.1, 0]} />
          )}
          <meshPhysicalMaterial
            color={hovered ? '#2dd4bf' : '#c084fc'}
            emissive={hovered ? '#2dd4bf' : '#7c3aed'}
            emissiveIntensity={hovered ? 2.5 : 1.2}
            roughness={0.15}
            metalness={0.8}
            transmission={0.65}
            thickness={1.5}
            transparent
            opacity={0.9}
            wireframe={!hovered && !isSelected}
          />
        </mesh>

        {/* Floating Holographic HTML Badge Tag attached to node */}
        <Html
          position={[0, 1.8, 0]}
          center
          distanceFactor={22}
          className="pointer-events-auto select-none"
        >
          <div
            onClick={() => onSelect(job)}
            className={`cursor-pointer px-3.5 py-1.5 rounded-2xl backdrop-blur-xl border transition-all duration-300 whitespace-nowrap shadow-lg flex items-center gap-2 ${
              hovered || isSelected
                ? 'bg-purple-950/90 border-teal-400/80 shadow-[0_0_25px_rgba(45,212,191,0.5)] scale-110'
                : 'bg-[#0a0418]/80 border-purple-400/30 text-purple-200 hover:border-purple-300'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-teal-400 animate-ping" />
            <div className="text-left">
              <div className="text-[11px] font-bold text-white tracking-tight leading-none">
                {job.title}
              </div>
              <div className="text-[9px] font-mono text-teal-300 mt-0.5">
                {job.company} • <span className="text-emerald-300 font-bold">{job.salary}</span>
              </div>
            </div>
          </div>
        </Html>
      </Float>
    </group>
  );
}

export function JobConstellation3D({
  jobs,
  onSelectJob,
  selectedJob,
}: {
  jobs: JobListing[];
  onSelectJob: (job: JobListing | null) => void;
  selectedJob: JobListing | null;
}) {
  return (
    <group>
      {/* Orbiting Nodes Cloud */}
      {jobs.map((job, idx) => (
        <JobNode
          key={job.id}
          job={job}
          index={idx}
          total={jobs.length}
          radius={13 + (idx % 2) * 3.5}
          onSelect={(j) => onSelectJob(j)}
          isSelected={selectedJob?.id === job.id}
        />
      ))}

      {/* Expanded Floating 3D Detail Glass Panel Overlay (When Node Clicked) */}
      {selectedJob && (
        <group position={[0, 0, 8]}>
          <Html center distanceFactor={18} className="pointer-events-auto select-none">
            <div className="w-[360px] sm:w-[440px] p-6 sm:p-7 rounded-3xl bg-gradient-to-br from-[#1c0c3d]/95 via-[#100526]/95 to-[#080214]/98 backdrop-blur-2xl border border-teal-400/50 shadow-[0_30px_90px_rgba(0,0,0,0.9),0_0_50px_rgba(45,212,191,0.35)] text-white space-y-5 animate-in fade-in zoom-in-95 duration-300">
              {/* Header with Close Button */}
              <div className="flex items-start justify-between gap-4 pb-4 border-b border-purple-400/20">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-teal-400/30 to-purple-600/40 border border-teal-300/40 flex items-center justify-center text-teal-200 font-extrabold text-lg shadow-[0_0_15px_rgba(45,212,191,0.3)]">
                    {selectedJob.company.charAt(0)}
                  </div>
                  <div>
                    <h4 className="text-xs font-mono text-teal-300 uppercase tracking-wider flex items-center gap-1">
                      <Building2 className="w-3.5 h-3.5" />
                      {selectedJob.company}
                    </h4>
                    <h3 className="text-xl font-bold text-white tracking-tight mt-0.5">
                      {selectedJob.title}
                    </h3>
                  </div>
                </div>

                <button
                  onClick={() => onSelectJob(null)}
                  className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Compensation Highlight */}
              <div className="p-3.5 rounded-2xl bg-purple-950/50 border border-purple-400/30 flex items-center justify-between">
                <div>
                  <div className="text-[10px] font-mono text-purple-300/80 uppercase">
                    COMPENSATION RATE
                  </div>
                  <div className="text-xl font-black text-white">{selectedJob.salary}</div>
                </div>
                <div className="px-3 py-1 rounded-full bg-teal-500/20 text-teal-300 border border-teal-400/40 text-xs font-mono font-bold">
                  {selectedJob.matchScore}% Match
                </div>
              </div>

              {/* Meta */}
              <div className="flex flex-wrap gap-2 text-xs">
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-slate-200">
                  <MapPin className="w-3.5 h-3.5 text-teal-400" />
                  {selectedJob.location}
                </span>
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-slate-200">
                  <Briefcase className="w-3.5 h-3.5 text-purple-400" />
                  {selectedJob.type || 'Full-time'}
                </span>
              </div>

              {/* Description */}
              {selectedJob.description && (
                <p className="text-xs sm:text-sm text-purple-100/80 font-light leading-relaxed">
                  {selectedJob.description}
                </p>
              )}

              {/* Tags */}
              {selectedJob.tags && (
                <div className="flex flex-wrap gap-1.5">
                  {selectedJob.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2.5 py-0.5 rounded-md bg-purple-500/20 border border-purple-400/30 text-[11px] font-mono text-purple-200"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              {/* Actions */}
              <div className="pt-2 flex items-center gap-3">
                <button
                  onClick={() => alert(`Applying for ${selectedJob.title} at ${selectedJob.company}!`)}
                  className="flex-1 py-3 rounded-full bg-gradient-to-r from-teal-400 via-cyan-500 to-purple-600 hover:from-teal-300 hover:to-purple-500 text-slate-950 font-extrabold text-xs uppercase tracking-wider shadow-[0_0_25px_rgba(45,212,191,0.6)] transition-all hover:scale-105 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Apply Now</span>
                  <ExternalLink className="w-4 h-4" />
                </button>
              </div>
            </div>
          </Html>
        </group>
      )}
    </group>
  );
}
