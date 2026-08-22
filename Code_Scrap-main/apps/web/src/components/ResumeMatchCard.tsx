'use client';

import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MapPin,
  Building2,
  Sparkles,
  ExternalLink,
  Bookmark,
  Briefcase,
  ChevronRight,
  Zap,
  CheckCircle2,
} from 'lucide-react';
import { JobListing } from './JobCard';

interface ResumeMatchCardProps {
  job: JobListing;
  onAskAI?: (job: JobListing) => void;
  onBookmark?: (id: string) => void;
}

export function ResumeMatchCard({ job, onAskAI, onBookmark }: ResumeMatchCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [rotateX, setRotateX] = useState(0);
  const [rotateY, setRotateY] = useState(0);

  const matchScore = job.matchScore ?? 92;

  // 3D Perspective Tilt Calculation on Mouse Move
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rX = ((y - centerY) / centerY) * -7;
    const rY = ((x - centerX) / centerX) * 7;
    setRotateX(rX);
    setRotateY(rY);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setRotateX(0);
    setRotateY(0);
  };

  // Circular gauge calculation
  const radius = 22;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (matchScore / 100) * circumference;

  return (
    <motion.div
      layout
      ref={cardRef}
      initial={{ opacity: 0, scale: 0.96, y: 15 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.92, y: -15 }}
      transition={{
        layout: { type: 'spring', stiffness: 350, damping: 30 },
        opacity: { duration: 0.25 },
      }}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(${isHovered ? -6 : 0}px)`,
        transition: 'transform 0.15s ease-out, box-shadow 0.3s ease, border-color 0.3s ease',
      }}
      className="group relative rounded-3xl p-6 bg-gradient-to-br from-white/[0.08] via-white/[0.04] to-purple-950/20 backdrop-blur-2xl border border-purple-300/20 hover:border-purple-300/60 shadow-[0_15px_40px_rgba(0,0,0,0.3)] hover:shadow-[0_25px_60px_rgba(168,85,247,0.25),0_0_30px_rgba(56,189,248,0.15)] select-none overflow-hidden"
    >
      {/* 3D Specular Glare Flare on Hover */}
      <div
        className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-3xl"
        style={{
          background: `radial-gradient(circle at ${50 + rotateY * 4}% ${50 - rotateX * 4}%, rgba(255, 255, 255, 0.12), transparent 70%)`,
        }}
      />

      {/* Main Content */}
      <div className="relative z-10 space-y-4">
        {/* Top Header: Company Avatar + Title + Salary */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3.5">
            {/* Luminous Company Avatar */}
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-400/30 via-indigo-400/25 to-teal-400/25 border border-purple-200/40 flex items-center justify-center text-white font-extrabold text-lg shadow-[0_0_20px_rgba(168,85,247,0.3)]">
              {job.company.charAt(0)}
            </div>
            <div>
              <div className="text-xs font-semibold text-purple-200 tracking-wider uppercase flex items-center gap-1.5 font-mono">
                <Building2 className="w-3.5 h-3.5 text-teal-300" />
                {job.company}
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-white tracking-tight mt-0.5 group-hover:text-purple-100 transition-colors drop-shadow-sm">
                {job.title}
              </h3>
            </div>
          </div>

          <div className="text-right">
            <div className="text-lg sm:text-xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white via-purple-100 to-teal-200 tracking-tight drop-shadow">
              {job.salary}
            </div>
            <span className="text-[10px] font-mono uppercase px-3 py-0.5 rounded-full bg-teal-500/20 text-teal-200 border border-teal-400/30 font-semibold shadow-sm">
              {job.source}
            </span>
          </div>
        </div>

        {/* Meta Pills */}
        <div className="flex flex-wrap items-center gap-2 text-xs text-purple-100/90">
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-purple-950/40 border border-purple-300/20 text-purple-200 shadow-sm">
            <MapPin className="w-3.5 h-3.5 text-purple-300" />
            {job.location}
          </span>
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-purple-950/40 border border-purple-300/20 text-purple-200 shadow-sm">
            <Briefcase className="w-3.5 h-3.5 text-teal-300" />
            {job.type || 'Full-time'}
          </span>
          {job.postedAt && (
            <span className="text-xs text-purple-300/70 font-mono pl-1">
              • {job.postedAt}
            </span>
          )}
        </div>

        {/* Description */}
        {job.description && (
          <p className="text-xs sm:text-sm text-purple-100/85 font-light line-clamp-2 leading-relaxed">
            {job.description}
          </p>
        )}

        {/* Skill Tags */}
        {job.tags && job.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {job.tags.map((tag) => (
              <span
                key={tag}
                className="px-2.5 py-0.5 rounded-lg bg-gradient-to-r from-purple-500/15 to-teal-500/15 border border-purple-300/25 text-[11px] font-mono text-purple-100 shadow-sm"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* ─────────────────────────────────────────────────────────
            HOVER REVEAL: 3D Expanding Resume Match Probability Drawer
            ───────────────────────────────────────────────────────── */}
        <AnimatePresence>
          {isHovered && (
            <motion.div
              initial={{ opacity: 0, height: 0, marginTop: 0 }}
              animate={{ opacity: 1, height: 'auto', marginTop: 16 }}
              exit={{ opacity: 0, height: 0, marginTop: 0 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="overflow-hidden border-t border-purple-300/25 pt-4"
            >
              <div className="p-4 rounded-2xl bg-gradient-to-r from-purple-900/50 via-[#200d3d]/70 to-teal-950/50 border border-purple-300/40 shadow-inner flex flex-col sm:flex-row items-center justify-between gap-4">
                {/* Left: Circular Animated Percentage Gauge */}
                <div className="flex items-center gap-3.5">
                  <div className="relative w-14 h-14 flex items-center justify-center">
                    <svg className="w-full h-full transform -rotate-90" viewBox="0 0 54 54">
                      <circle
                        cx="27"
                        cy="27"
                        r={radius}
                        stroke="rgba(255, 255, 255, 0.15)"
                        strokeWidth="4"
                        fill="transparent"
                      />
                      <motion.circle
                        cx="27"
                        cy="27"
                        r={radius}
                        stroke="url(#matchGradLight)"
                        strokeWidth="4"
                        strokeDasharray={circumference}
                        initial={{ strokeDashoffset: circumference }}
                        animate={{ strokeDashoffset }}
                        transition={{ duration: 0.8, ease: 'easeOut' }}
                        strokeLinecap="round"
                        fill="transparent"
                      />
                      <defs>
                        <linearGradient id="matchGradLight" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#38bdf8" />
                          <stop offset="50%" stopColor="#c084fc" />
                          <stop offset="100%" stopColor="#2dd4bf" />
                        </linearGradient>
                      </defs>
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center text-xs font-black text-white font-mono">
                      {matchScore}%
                    </div>
                  </div>

                  <div>
                    <div className="text-xs font-bold text-white flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-teal-300 animate-pulse" />
                      Resume Match Probability
                    </div>
                    <p className="text-[11px] text-purple-200 font-light mt-0.5">
                      High alignment with your AI & Distributed Systems profile
                    </p>
                  </div>
                </div>

                {/* Right: Action Buttons */}
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <button
                    onClick={() => onAskAI && onAskAI(job)}
                    className="flex-1 sm:flex-initial px-3.5 py-2 rounded-xl bg-purple-500/25 hover:bg-purple-500/40 border border-purple-300/40 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-sm"
                  >
                    <span>Analyze Fit</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => alert(`Applying to ${job.title} at ${job.company}!`)}
                    className="flex-1 sm:flex-initial px-4 py-2 rounded-xl bg-gradient-to-r from-purple-500 via-indigo-500 to-teal-400 hover:from-purple-400 hover:to-teal-300 text-slate-950 font-black text-xs uppercase tracking-wider shadow-[0_0_20px_rgba(168,85,247,0.4)] transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>Apply</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
