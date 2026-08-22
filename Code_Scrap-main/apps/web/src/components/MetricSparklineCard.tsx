'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { LucideIcon } from 'lucide-react';

interface MetricSparklineCardProps {
  title: string;
  value: string;
  change: string;
  isPositive?: boolean;
  icon: LucideIcon;
  iconColor: string;
  gradientBg: string;
  strokeColor: string;
  sparklinePath: string;
}

export function MetricSparklineCard({
  title,
  value,
  change,
  isPositive = true,
  icon: Icon,
  iconColor,
  gradientBg,
  strokeColor,
  sparklinePath,
}: MetricSparklineCardProps) {
  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className={`relative rounded-3xl p-6 ${gradientBg} backdrop-blur-2xl border border-white/10 shadow-[0_15px_40px_rgba(0,0,0,0.4)] overflow-hidden select-none`}
    >
      {/* Top Header */}
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-slate-300 font-mono uppercase tracking-wider">
          {title}
        </span>
        <div className={`p-2 rounded-xl bg-white/5 ${iconColor}`}>
          <Icon className="w-4 h-4" />
        </div>
      </div>

      {/* Value & Change Badge */}
      <div className="mt-3 flex items-baseline gap-2">
        <span className="text-3xl font-black text-white tracking-tight">{value}</span>
        <span
          className={`text-xs font-bold font-mono ${
            isPositive ? 'text-emerald-300' : 'text-rose-300'
          }`}
        >
          {change}
        </span>
      </div>

      {/* Animated SVG Sparkline Wave */}
      <div className="mt-4 h-12 w-full">
        <svg viewBox="0 0 200 60" className="w-full h-full overflow-visible" preserveAspectRatio="none">
          <motion.path
            d={sparklinePath}
            fill="none"
            stroke={strokeColor}
            strokeWidth="3"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.2, ease: 'easeInOut' }}
          />
        </svg>
      </div>
    </motion.div>
  );
}
