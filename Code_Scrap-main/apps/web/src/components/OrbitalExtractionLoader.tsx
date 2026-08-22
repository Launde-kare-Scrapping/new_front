'use client';

import React from 'react';
import { motion } from 'framer-motion';

interface OrbitalExtractionLoaderProps {
  label?: string;
  sublabel?: string;
  className?: string;
}

export function OrbitalExtractionLoader({
  label = 'science',
  sublabel = 'Autonomous Extraction in Orbit',
  className = '',
}: OrbitalExtractionLoaderProps) {
  // 3 Concentric orbital rings of dots matching Image 1
  const outerRingDots = 8;
  const midRingDots = 8;
  const innerRingDots = 6;

  return (
    <div className={`flex flex-col items-center justify-center p-8 select-none ${className}`}>
      <div className="relative w-48 h-48 flex items-center justify-center">
        {/* Ambient background glow */}
        <div className="absolute inset-4 rounded-full bg-gradient-to-tr from-purple-500/10 via-cyan-500/10 to-indigo-500/10 blur-xl animate-pulse" />

        {/* Center Black/White Nucleus Node */}
        <motion.div
          animate={{ scale: [1, 1.25, 1], opacity: [0.8, 1, 0.8] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
          className="relative z-10 w-3.5 h-3.5 rounded-full bg-white shadow-[0_0_12px_rgba(255,255,255,0.9)]"
        />

        {/* Inner Ring (Radius ~30px) */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
          className="absolute w-20 h-20 pointer-events-none"
        >
          {Array.from({ length: innerRingDots }).map((_, i) => {
            const angle = (i * 2 * Math.PI) / innerRingDots;
            const r = 34;
            const x = r * Math.cos(angle);
            const y = r * Math.sin(angle);
            const isHighlight = i % 2 === 0;

            return (
              <motion.div
                key={`inner-${i}`}
                animate={{
                  opacity: isHighlight ? [0.4, 0.95, 0.4] : [0.15, 0.5, 0.15],
                  scale: isHighlight ? [1, 1.3, 1] : [0.9, 1.1, 0.9],
                }}
                transition={{
                  duration: 2.5,
                  repeat: Infinity,
                  ease: 'easeInOut',
                  delay: i * 0.2,
                }}
                className={`absolute w-2 h-2 rounded-full -translate-x-1/2 -translate-y-1/2 ${
                  isHighlight ? 'bg-white shadow-[0_0_8px_rgba(255,255,255,0.8)]' : 'bg-slate-500/40'
                }`}
                style={{ left: `calc(50% + ${x}px)`, top: `calc(50% + ${y}px)` }}
              />
            );
          })}
        </motion.div>

        {/* Mid Ring (Radius ~55px) */}
        <motion.div
          animate={{ rotate: -360 }}
          transition={{ duration: 24, repeat: Infinity, ease: 'linear' }}
          className="absolute w-32 h-32 pointer-events-none"
        >
          {Array.from({ length: midRingDots }).map((_, i) => {
            const angle = (i * 2 * Math.PI) / midRingDots;
            const r = 58;
            const x = r * Math.cos(angle);
            const y = r * Math.sin(angle);
            const isKeyNode = i === 1 || i === 5;

            return (
              <motion.div
                key={`mid-${i}`}
                animate={{
                  opacity: isKeyNode ? [0.6, 1, 0.6] : [0.15, 0.45, 0.15],
                  scale: isKeyNode ? [1, 1.4, 1] : [0.9, 1.1, 0.9],
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: 'easeInOut',
                  delay: i * 0.3,
                }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full ${
                  isKeyNode
                    ? 'w-2.5 h-2.5 bg-white shadow-[0_0_10px_rgba(255,255,255,0.9)]'
                    : 'w-1.5 h-1.5 bg-slate-400/30'
                }`}
                style={{ left: `calc(50% + ${x}px)`, top: `calc(50% + ${y}px)` }}
              />
            );
          })}
        </motion.div>

        {/* Outer Ring (Radius ~80px) - Prominent Black/White Atoms */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 32, repeat: Infinity, ease: 'linear' }}
          className="absolute w-44 h-44 pointer-events-none"
        >
          {Array.from({ length: outerRingDots }).map((_, i) => {
            const angle = (i * 2 * Math.PI) / outerRingDots;
            const r = 82;
            const x = r * Math.cos(angle);
            const y = r * Math.sin(angle);
            // Prominent dark/solid nodes at 90-degree axes matching reference image
            const isMajorAxis = i % 2 === 0;

            return (
              <motion.div
                key={`outer-${i}`}
                animate={{
                  scale: isMajorAxis ? [1, 1.2, 1] : [0.85, 1.1, 0.85],
                  opacity: isMajorAxis ? [0.85, 1, 0.85] : [0.2, 0.5, 0.2],
                }}
                transition={{
                  duration: 2.8,
                  repeat: Infinity,
                  ease: 'easeInOut',
                  delay: i * 0.25,
                }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full ${
                  isMajorAxis
                    ? 'w-3 h-3 bg-white shadow-[0_0_12px_rgba(255,255,255,0.85)]'
                    : 'w-2 h-2 bg-slate-400/30'
                }`}
                style={{ left: `calc(50% + ${x}px)`, top: `calc(50% + ${y}px)` }}
              />
            );
          })}
        </motion.div>
      </div>

      {/* Science Typographic Label (Matching Image 1) */}
      <motion.div
        initial={{ opacity: 0, y: 5 }}
        animate={{ opacity: 1, y: 0 }}
        className="mt-3 text-center"
      >
        <span className="text-sm font-medium tracking-[0.25em] text-white/90 uppercase font-sans">
          {label}
        </span>
        {sublabel && (
          <p className="text-[11px] font-mono text-slate-400 mt-1">
            {sublabel}
          </p>
        )}
      </motion.div>
    </div>
  );
}
