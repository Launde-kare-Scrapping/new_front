'use client';

import React, { useEffect, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

export function BackgroundCosmos() {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const { scrollY } = useScroll();
  const yParallax = useTransform(scrollY, [0, 1000], [0, 180]);
  const yParallaxSlow = useTransform(scrollY, [0, 1000], [0, 80]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({
        x: (e.clientX / window.innerWidth) * 2 - 1,
        y: (e.clientY / window.innerHeight) * 2 - 1,
      });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // Floating stardust particles
  const particles = Array.from({ length: 35 }).map((_, i) => ({
    id: i,
    x: (i * 2.8) % 100,
    y: (i * 3.4) % 100,
    size: (i % 3) + 1.2,
    duration: 6 + (i % 8),
    delay: (i % 5) * 0.7,
    glow: i % 2 === 0 ? 'bg-cyan-400' : 'bg-purple-400',
  }));

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0 bg-[#02040a]">
      {/* Dynamic Grid Mesh with subtle Zero-G distortion */}
      <motion.div
        className="absolute inset-0 grid-mesh opacity-40"
        style={{
          transform: `perspective(1000px) rotateX(${mousePos.y * 3}deg) rotateY(${mousePos.x * -3}deg)`,
          transition: 'transform 0.4s cubic-bezier(0.1, 0.9, 0.2, 1)',
        }}
      />

      {/* Ambient Cosmic Vortex Gradients */}
      <motion.div
        style={{ y: yParallaxSlow }}
        className="absolute -top-[15%] left-[10%] w-[800px] h-[800px] rounded-full radial-vortex opacity-80 animate-nebula-drift"
      />
      <motion.div
        style={{ y: yParallax }}
        className="absolute top-[35%] -right-[10%] w-[700px] h-[700px] rounded-full radial-nebula-violet opacity-60 animate-pulse-glow"
      />
      <div className="absolute -bottom-[20%] left-[20%] w-[900px] h-[900px] rounded-full radial-nebula-cyan opacity-50" />

      {/* Mouse-reactive Ambient Quantum Cursor Flare */}
      <div
        className="absolute w-[600px] h-[600px] rounded-full pointer-events-none transition-all duration-700 ease-out"
        style={{
          background: 'radial-gradient(circle, rgba(0,242,254,0.06) 0%, rgba(168,85,247,0.03) 40%, transparent 70%)',
          left: `calc(50% + ${mousePos.x * 250}px - 300px)`,
          top: `calc(50% + ${mousePos.y * 250}px - 300px)`,
        }}
      />

      {/* Stardust floating particles */}
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className={`absolute rounded-full ${p.glow} opacity-60`}
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: `${p.size}px`,
            height: `${p.size}px`,
            boxShadow: `0 0 ${p.size * 3}px currentColor`,
          }}
          animate={{
            y: [-12, 14, -12],
            x: [-6, 8, -6],
            opacity: [0.2, 0.8, 0.2],
          }}
          transition={{
            duration: p.duration,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: p.delay,
          }}
        />
      ))}
    </div>
  );
}
