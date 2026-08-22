'use client';

import React from 'react';
import { motion } from 'framer-motion';

interface IsometricScalabilityCardProps {
  index?: string;
  title?: string;
  description?: string;
  className?: string;
}

export function IsometricScalabilityCard({
  index = '05 / 08',
  title = 'Scalability',
  description = 'Build for the future with a platform that grows alongside your project.',
  className = '',
}: IsometricScalabilityCardProps) {
  return (
    <motion.div
      whileHover={{ y: -6 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className={`relative w-full rounded-3xl p-7 bg-[#0b0c10]/80 backdrop-blur-xl border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.7)] overflow-hidden group select-none ${className}`}
    >
      {/* Background Ambient Glow */}
      <div className="absolute top-10 right-10 w-48 h-48 rounded-full bg-white/5 blur-3xl pointer-events-none group-hover:bg-cyan-500/10 transition-colors duration-700" />

      {/* 3D Isometric Stepped Block Illustration (Matches Image 2) */}
      <div className="relative h-60 w-full flex items-center justify-center">
        <svg
          viewBox="0 0 340 320"
          className="w-full h-full max-w-[280px] drop-shadow-2xl overflow-visible"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Base Dark Wireframe Blocks */}
          <g stroke="rgba(255, 255, 255, 0.12)" strokeWidth="1.2" fill="#12131a">
            {/* Bottom Row Blocks */}
            <path d="M 60 210 L 110 180 L 160 210 L 110 240 Z" fill="#14161f" />
            <path d="M 60 210 L 60 250 L 110 280 L 110 240 Z" fill="#0d0e14" />
            <path d="M 160 210 L 160 250 L 110 280 L 110 240 Z" fill="#090a0e" />

            <path d="M 160 210 L 210 180 L 260 210 L 210 240 Z" fill="#14161f" />
            <path d="M 160 210 L 160 250 L 210 280 L 210 240 Z" fill="#0d0e14" />
            <path d="M 260 210 L 260 250 L 210 280 L 210 240 Z" fill="#090a0e" />

            {/* Mid Row Blocks */}
            <path d="M 90 150 L 140 120 L 190 150 L 140 180 Z" fill="#181a24" />
            <path d="M 90 150 L 90 190 L 140 220 L 140 180 Z" fill="#101117" />
            <path d="M 190 150 L 190 190 L 140 220 L 140 180 Z" fill="#0a0b0f" />

            <path d="M 190 150 L 240 120 L 290 150 L 240 180 Z" fill="#181a24" />
            <path d="M 190 150 L 190 190 L 240 220 L 240 180 Z" fill="#101117" />
            <path d="M 290 150 L 290 190 L 240 220 L 240 180 Z" fill="#0a0b0f" />

            {/* Back Upper Blocks */}
            <path d="M 140 90 L 190 60 L 240 90 L 190 120 Z" fill="#1a1c29" />
            <path d="M 140 90 L 140 130 L 190 160 L 190 120 Z" fill="#12131a" />
            <path d="M 240 90 L 240 130 L 190 160 L 190 120 Z" fill="#0b0c12" />

            {/* Stud Cylinders on Dark Blocks */}
            <ellipse cx="110" cy="205" rx="14" ry="7" fill="#1a1c29" stroke="rgba(255,255,255,0.15)" />
            <ellipse cx="210" cy="205" rx="14" ry="7" fill="#1a1c29" stroke="rgba(255,255,255,0.15)" />
            <ellipse cx="140" cy="145" rx="14" ry="7" fill="#1e202f" stroke="rgba(255,255,255,0.18)" />
            <ellipse cx="240" cy="145" rx="14" ry="7" fill="#1e202f" stroke="rgba(255,255,255,0.18)" />
          </g>

          {/* Glowing Luminous Block #1 (Mid Layer) */}
          <g className="animate-pulse" style={{ filter: 'drop-shadow(0 0 16px rgba(255, 255, 255, 0.75))' }}>
            {/* Top Face */}
            <path
              d="M 160 115 L 210 85 L 260 115 L 210 145 Z"
              fill="url(#glowGradientTop)"
              stroke="#ffffff"
              strokeWidth="1.5"
            />
            {/* Left Face */}
            <path
              d="M 160 115 L 160 165 L 210 195 L 210 145 Z"
              fill="url(#glowGradientLeft)"
              stroke="#ffffff"
              strokeWidth="1.5"
            />
            {/* Right Face */}
            <path
              d="M 260 115 L 260 165 L 210 195 L 210 145 Z"
              fill="url(#glowGradientRight)"
              stroke="#ffffff"
              strokeWidth="1.5"
            />
            {/* Top Stud Cylinder */}
            <ellipse cx="210" cy="112" rx="14" ry="7" fill="#ffffff" stroke="rgba(255,255,255,0.9)" />
            <ellipse cx="210" cy="110" rx="9" ry="4.5" fill="#d4d4d8" />
          </g>

          {/* Glowing Luminous Block #2 (Peak Apex) */}
          <g className="animate-pulse" style={{ animationDelay: '1.2s', filter: 'drop-shadow(0 0 20px rgba(255, 255, 255, 0.9))' }}>
            {/* Top Face */}
            <path
              d="M 135 45 L 185 15 L 235 45 L 185 75 Z"
              fill="url(#glowGradientTop)"
              stroke="#ffffff"
              strokeWidth="1.5"
            />
            {/* Left Face */}
            <path
              d="M 135 45 L 135 95 L 185 125 L 185 75 Z"
              fill="url(#glowGradientLeft)"
              stroke="#ffffff"
              strokeWidth="1.5"
            />
            {/* Right Face */}
            <path
              d="M 235 45 L 235 95 L 185 125 L 185 75 Z"
              fill="url(#glowGradientRight)"
              stroke="#ffffff"
              strokeWidth="1.5"
            />
            {/* Top Stud Cylinder */}
            <ellipse cx="185" cy="42" rx="14" ry="7" fill="#ffffff" stroke="rgba(255,255,255,0.9)" />
            <ellipse cx="185" cy="40" rx="9" ry="4.5" fill="#d4d4d8" />
          </g>

          {/* Gradients */}
          <defs>
            <linearGradient id="glowGradientTop" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#e4e4e7" stopOpacity="0.85" />
            </linearGradient>
            <linearGradient id="glowGradientLeft" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#e4e4e7" stopOpacity="0.75" />
              <stop offset="100%" stopColor="#71717a" stopOpacity="0.6" />
            </linearGradient>
            <linearGradient id="glowGradientRight" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#d4d4d8" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#52525b" stopOpacity="0.5" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      {/* Card Content (Matching Image 2) */}
      <div className="mt-4 space-y-2">
        <div className="text-xs font-mono tracking-widest text-slate-500 uppercase">
          {index}
        </div>
        <h3 className="text-2xl font-bold text-white tracking-tight">
          {title}
        </h3>
        <p className="text-sm text-slate-400 font-light leading-relaxed">
          {description}
        </p>
      </div>
    </motion.div>
  );
}
