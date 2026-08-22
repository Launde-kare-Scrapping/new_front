'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Play, Pause, Sparkles, Activity } from 'lucide-react';

export function HeroPreviewCard({
  onTriggerPulse,
}: {
  onTriggerPulse?: () => void;
}) {
  const [isPlaying, setIsPlaying] = useState(true);
  const [activeStep, setActiveStep] = useState(0);

  const steps = [
    { label: 'Ingestion', sub: 'Bright Data Scraper' },
    { label: 'Zod Gate', sub: 'Runtime Schema Validation' },
    { label: 'AI Healing', sub: 'Prompt Auto-Repair' },
    { label: 'DB Commit', sub: 'PostgreSQL Normalized' },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 30, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.9, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className="relative w-full max-w-[380px] sm:max-w-[420px] rounded-3xl p-5 bg-gradient-to-br from-[#bba7fc]/30 via-[#9d68f7]/25 to-[#6b21a8]/20 backdrop-blur-2xl border border-purple-300/35 shadow-[0_25px_60px_-10px_rgba(147,51,234,0.45),0_0_35px_rgba(192,132,252,0.3)] overflow-hidden select-none"
    >
      {/* Ambient Inner Glow */}
      <div className="absolute -right-16 -top-16 w-48 h-48 rounded-full bg-purple-400/40 blur-2xl pointer-events-none" />

      {/* Top Header (Matching 1910 Style) */}
      <div className="flex items-center justify-between pb-3 border-b border-purple-200/20">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-[11px] font-mono tracking-wider text-purple-100 uppercase font-semibold">
            Autonomous Pipeline Stream
          </span>
        </div>
        <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-purple-500/30 text-purple-100 border border-purple-300/40 shadow-sm">
          LIVE
        </span>
      </div>

      {/* Interactive Pipeline Thumbnail Screen with Central Play Button */}
      <div className="relative mt-4 h-48 rounded-2xl bg-[#090314]/90 border border-purple-400/25 overflow-hidden flex flex-col justify-between p-4 shadow-inner">
        {/* Animated Background Mesh Stream */}
        <div className="absolute inset-0 bg-gradient-to-tr from-purple-950/80 via-[#0a0416]/95 to-indigo-950/60" />

        {/* Dynamic Waveform Graph */}
        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-purple-300" />
            <span className="text-xs font-mono text-purple-200">
              {steps[activeStep].label} • <span className="text-white font-medium">{steps[activeStep].sub}</span>
            </span>
          </div>
          <span className="text-[10px] font-mono text-purple-300">0{activeStep + 1} / 04</span>
        </div>

        {/* Central Circular Pulse Controller (Exact Match to 1910 Image Controller) */}
        <div className="relative z-10 flex items-center justify-center my-auto">
          <button
            onClick={() => {
              setIsPlaying(!isPlaying);
              setActiveStep((prev) => (prev + 1) % steps.length);
              if (onTriggerPulse) onTriggerPulse();
            }}
            className="group relative w-16 h-16 rounded-full bg-white text-slate-950 flex items-center justify-center shadow-[0_0_35px_rgba(255,255,255,0.7)] transition-transform hover:scale-110 active:scale-95 cursor-pointer"
          >
            {isPlaying ? (
              <Play className="w-6 h-6 fill-slate-950 translate-x-0.5 text-slate-950" />
            ) : (
              <Pause className="w-6 h-6 fill-slate-950 text-slate-950" />
            )}
            <span className="absolute -inset-2 rounded-full border border-purple-200 animate-ping pointer-events-none opacity-40" />
          </button>
        </div>

        {/* Bottom Metrics Bar */}
        <div className="relative z-10 flex items-center justify-between text-[11px] font-mono text-purple-200 pt-2 border-t border-purple-400/20">
          <span className="flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-purple-300" />
            Integrity: <span className="text-white font-bold">99.4%</span>
          </span>
          <span className="text-purple-300">BullMQ: 12ms</span>
        </div>
      </div>

      {/* Bottom Footer Label */}
      <div className="mt-4 flex items-center justify-between text-xs text-purple-200 font-mono">
        <span className="font-semibold text-white">1910™ AI Platform</span>
        <span className="text-purple-300">v2.4 Core</span>
      </div>
    </motion.div>
  );
}
