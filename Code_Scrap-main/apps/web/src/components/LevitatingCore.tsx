'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Shield, Cpu, RefreshCw } from 'lucide-react';

interface LevitatingCoreProps {
  healthScore?: number;
  status?: string;
  activeJobsCount?: number;
  onPulse?: () => void;
}

export function LevitatingCore({
  healthScore = 96,
  status = 'STABLE ORBIT',
  activeJobsCount = 3,
  onPulse,
}: LevitatingCoreProps) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div className="relative flex items-center justify-center w-full max-w-[480px] h-[480px] mx-auto perspective-container select-none">
      {/* Outer Gyroscope Ring 1 - Cyan */}
      <motion.div
        animate={{ rotate: 360, rotateX: 65 }}
        transition={{ duration: 22, repeat: Infinity, ease: 'linear' }}
        className="absolute w-[420px] h-[420px] rounded-full border border-cyan-400/20 border-dashed pointer-events-none"
        style={{
          boxShadow: '0 0 35px rgba(0, 242, 254, 0.1)',
        }}
      />

      {/* Outer Gyroscope Ring 2 - Violet (Counter-rotating) */}
      <motion.div
        animate={{ rotate: -360, rotateY: 55 }}
        transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
        className="absolute w-[360px] h-[360px] rounded-full border border-purple-400/25 pointer-events-none"
        style={{
          boxShadow: '0 0 30px rgba(168, 85, 247, 0.12)',
        }}
      />

      {/* Inner Gravitational Orbit Ring */}
      <motion.div
        animate={{ rotate: 360, rotateZ: 35 }}
        transition={{ duration: 14, repeat: Infinity, ease: 'linear' }}
        className="absolute w-[280px] h-[280px] rounded-full border-2 border-t-cyan-400/60 border-r-transparent border-b-purple-400/60 border-l-transparent pointer-events-none"
      />

      {/* Orbiting Telemetry Satellite 1 */}
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
        className="absolute w-[340px] h-[340px] pointer-events-none"
      >
        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center gap-1.5 px-2.5 py-1 rounded-full glass-panel border border-cyan-400/30 text-[10px] text-cyan-300 font-mono tracking-wider shadow-quantum-glow pointer-events-auto">
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
          Z-GRAV: 0.00g
        </div>
      </motion.div>

      {/* Orbiting Telemetry Satellite 2 */}
      <motion.div
        animate={{ rotate: -360 }}
        transition={{ duration: 12, repeat: Infinity, ease: 'linear' }}
        className="absolute w-[440px] h-[440px] pointer-events-none"
      >
        <div className="absolute bottom-4 right-10 flex items-center gap-1.5 px-3 py-1 rounded-full glass-panel border border-purple-400/30 text-[10px] text-purple-300 font-mono tracking-wider shadow-heal-glow pointer-events-auto">
          <RefreshCw className="w-2.5 h-2.5 animate-spin" />
          AUTO-HEAL: ENGAGED
        </div>
      </motion.div>

      {/* Center Levitating Core Sphere */}
      <motion.div
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onClick={onPulse}
        animate={{
          y: [-12, 12, -12],
          scale: isHovered ? 1.06 : [1, 1.03, 1],
          boxShadow: isHovered
            ? '0 0 65px rgba(0, 242, 254, 0.45), inset 0 0 35px rgba(255, 255, 255, 0.3)'
            : '0 0 45px rgba(0, 242, 254, 0.25), inset 0 0 25px rgba(255, 255, 255, 0.15)',
        }}
        transition={{
          y: { duration: 4.5, repeat: Infinity, ease: 'easeInOut' },
          scale: { duration: 3, repeat: Infinity, ease: 'easeInOut' },
        }}
        className="relative w-48 h-48 rounded-full cursor-pointer flex flex-col items-center justify-center p-4 text-center glass-panel-glow border-2 border-cyan-400/40 z-20 backdrop-blur-2xl transition-all duration-300"
      >
        {/* Core Radial Plasma Glow */}
        <div className="absolute inset-2 rounded-full bg-gradient-to-tr from-cyan-500/20 via-purple-500/20 to-blue-500/30 blur-md -z-10" />

        <motion.div
          animate={{ rotate: [0, 180, 360] }}
          transition={{ duration: 16, repeat: Infinity, ease: 'linear' }}
          className="mb-1 text-cyan-300 opacity-90"
        >
          <Cpu className="w-7 h-7" />
        </motion.div>

        <div className="text-3xl font-black tracking-tight text-white drop-shadow-md">
          {healthScore}%
        </div>
        <div className="text-[10px] font-mono uppercase tracking-widest text-cyan-200/80 mt-0.5">
          {status}
        </div>

        <div className="mt-2 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-cyan-400/10 border border-cyan-400/30 text-[9px] text-cyan-300 font-mono">
          <Sparkles className="w-2.5 h-2.5" />
          {activeJobsCount} ACTIVE PIPES
        </div>
      </motion.div>
    </div>
  );
}
