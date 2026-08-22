'use client';

import React, { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, Html } from '@react-three/drei';
import * as THREE from 'three';
import Link from 'next/link';
import { Sparkles, Radio, Layers, Database, ShieldAlert, Activity } from 'lucide-react';

export function Header3D({
  position = [0, 9, 0],
  onTriggerScrape,
}: {
  position?: [number, number, number];
  onTriggerScrape?: () => void;
}) {
  const [activeNav, setActiveNav] = useState('PORTAL');

  const navItems = [
    { label: 'RESEARCH CORE', href: '/' },
    { label: 'LABS & NODES', href: '/scrapers' },
    { label: 'ANOMALY RADAR', href: '/incidents' },
    { label: 'HEALING VAULT', href: '/healing' },
    { label: 'SYSTEM HUD', href: '/system' },
  ];

  return (
    <group position={position}>
      <Float speed={2} rotationIntensity={0.2} floatIntensity={0.5}>
        <Html center distanceFactor={22} className="pointer-events-auto select-none w-[90vw] max-w-6xl">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 p-4 sm:p-5 rounded-full bg-[#0a0418]/80 backdrop-blur-2xl border border-purple-400/35 shadow-[0_20px_60px_rgba(0,0,0,0.85),0_0_35px_rgba(168,85,247,0.25)]">
            {/* Holographic Glowing Title */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-purple-500 via-indigo-500 to-teal-400 p-[1px] shadow-[0_0_20px_rgba(168,85,247,0.6)]">
                <div className="w-full h-full bg-[#080214] rounded-[15px] flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-teal-300 animate-pulse" />
                </div>
              </div>
              <div>
                <h1 className="text-sm sm:text-base font-black tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-white via-purple-100 to-teal-200 uppercase font-sans">
                  ANTIGRAVITY RESEARCH PORTAL
                </h1>
                <p className="text-[10px] text-purple-300 font-mono tracking-wider">
                  ZERO-G DISTRIBUTED EXTRACTION MESH
                </p>
              </div>
            </div>

            {/* Floating Navigation Links */}
            <nav className="hidden lg:flex items-center gap-1">
              {navItems.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  className="px-4 py-1.5 rounded-full text-xs font-mono font-medium text-purple-200/80 hover:text-white hover:bg-purple-500/20 transition-all border border-transparent hover:border-purple-400/30"
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            {/* Live Status Beacon & Dispatch Trigger */}
            <div className="flex items-center gap-3">
              <div className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/15 border border-teal-400/30 text-teal-300 text-xs font-mono">
                <span className="w-2 h-2 rounded-full bg-teal-400 animate-ping" />
                <span>MICROGRAVITY NOMINAL</span>
              </div>

              {onTriggerScrape && (
                <button
                  onClick={onTriggerScrape}
                  className="px-4 py-2 rounded-full bg-gradient-to-r from-purple-600 via-indigo-600 to-teal-500 hover:from-purple-500 hover:to-teal-400 text-white text-xs font-bold uppercase tracking-wider shadow-[0_0_25px_rgba(147,51,234,0.6)] transition-all hover:scale-105 active:scale-95 cursor-pointer"
                >
                  Dispatch Pulse
                </button>
              )}
            </div>
          </div>
        </Html>
      </Float>
    </group>
  );
}
