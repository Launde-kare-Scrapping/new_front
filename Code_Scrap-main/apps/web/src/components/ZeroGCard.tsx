'use client';

import React, { useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';

interface ZeroGCardProps {
  children: React.ReactNode;
  className?: string;
  glowColor?: 'cyan' | 'violet' | 'emerald' | 'amber' | 'rose';
  hoverOffsetY?: number;
  floatDelay?: number;
  floatDuration?: number;
  enableTilt?: boolean;
}

export function ZeroGCard({
  children,
  className = '',
  glowColor = 'cyan',
  hoverOffsetY = -8,
  floatDelay = 0,
  floatDuration = 5,
  enableTilt = true,
}: ZeroGCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);

  // Mouse coordinates relative to card center (-1 to 1)
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  // Smooth spring physics for rotation
  const mouseXSpring = useSpring(x, { stiffness: 260, damping: 25 });
  const mouseYSpring = useSpring(y, { stiffness: 260, damping: 25 });

  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ['10deg', '-10deg']);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ['-10deg', '10deg']);
  const glareX = useTransform(mouseXSpring, [-0.5, 0.5], ['0%', '100%']);
  const glareY = useTransform(mouseYSpring, [-0.5, 0.5], ['0%', '100%']);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!enableTilt || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const xPct = mouseX / width - 0.5;
    const yPct = mouseY / height - 0.5;

    x.set(xPct);
    y.set(yPct);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    x.set(0);
    y.set(0);
  };

  const glowStyles = {
    cyan: 'hover:border-cyan-500/40 hover:shadow-zero-g',
    violet: 'hover:border-purple-500/40 hover:shadow-zero-g-lg',
    emerald: 'hover:border-emerald-500/40 hover:shadow-[0_20px_50px_rgba(16,185,129,0.15)]',
    amber: 'hover:border-amber-500/40 hover:shadow-[0_20px_50px_rgba(245,158,11,0.15)]',
    rose: 'hover:border-rose-500/40 hover:shadow-alert-glow',
  };

  return (
    <div className="perspective-container">
      {/* Zero-G Natural Levitation Wrapper */}
      <motion.div
        animate={{
          y: isHovered ? [0, hoverOffsetY, 0] : [-5, 7, -5],
          rotateZ: isHovered ? 0 : [-0.4, 0.4, -0.4],
        }}
        transition={{
          duration: isHovered ? 3 : floatDuration,
          repeat: Infinity,
          ease: 'easeInOut',
          delay: floatDelay,
        }}
      >
        <motion.div
          ref={cardRef}
          onMouseMove={handleMouseMove}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={handleMouseLeave}
          style={{
            rotateX: enableTilt ? rotateX : 0,
            rotateY: enableTilt ? rotateY : 0,
            transformStyle: 'preserve-3d',
          }}
          className={`relative rounded-2xl glass-panel transition-colors duration-500 overflow-hidden ${glowStyles[glowColor]} ${className}`}
        >
          {/* Specular Holographic Glare Reflection */}
          {enableTilt && isHovered && (
            <motion.div
              className="pointer-events-none absolute -inset-full opacity-30 mix-blend-overlay transition-opacity duration-300"
              style={{
                background: 'radial-gradient(circle at center, rgba(255,255,255,0.6) 0%, transparent 65%)',
                transform: `translate(${glareX}, ${glareY})`,
              }}
            />
          )}

          {/* Card Content with 3D Depth Elevation */}
          <div style={{ transform: 'translateZ(25px)' }} className="relative z-10">
            {children}
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
