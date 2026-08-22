'use client';

import React, { useEffect, useRef } from 'react';

export function AgentOrb3D() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = canvas.parentElement?.clientWidth || 440);
    let height = (canvas.height = canvas.parentElement?.clientHeight || 440);

    const handleResize = () => {
      if (!canvas || !canvas.parentElement) return;
      width = canvas.width = canvas.parentElement.clientWidth;
      height = canvas.height = canvas.parentElement.clientHeight;
    };

    window.addEventListener('resize', handleResize);

    // Mouse tracking for fluid 3D orientation
    let mouseX = 0;
    let mouseY = 0;
    let targetRotX = 0;
    let targetRotY = 0;
    let curRotX = 0;
    let curRotY = 0;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = (e.clientX - rect.left) / width - 0.5;
      const y = (e.clientY - rect.top) / height - 0.5;
      targetRotY = x * 1.5;
      targetRotX = -y * 1.5;
    };

    window.addEventListener('mousemove', handleMouseMove);

    // Floating Stardust Particles inside/around the fluid orb
    const orbParticles = Array.from({ length: 42 }).map((_, i) => ({
      theta: Math.random() * Math.PI * 2,
      phi: Math.acos(Math.random() * 2 - 1),
      distFactor: 0.6 + Math.random() * 0.7,
      size: 1.5 + Math.random() * 3,
      speed: 0.008 + Math.random() * 0.012,
      color: i % 3 === 0 ? '#38bdf8' : i % 3 === 1 ? '#a855f7' : '#2dd4bf',
    }));

    let time = 0;

    const render = () => {
      time += 0.022;
      ctx.clearRect(0, 0, width, height);

      curRotX += (targetRotX - curRotX) * 0.08;
      curRotY += (targetRotY - curRotY) * 0.08;

      const centerX = width * 0.5;
      const centerY = height * 0.5;
      const baseRadius = Math.min(width, height) * 0.36;

      // ─────────────────────────────────────────────────────────
      // 1. Radiant Ambient Halo & Chromatic Caustic Aura
      // ─────────────────────────────────────────────────────────
      const auraGrad = ctx.createRadialGradient(
        centerX,
        centerY,
        baseRadius * 0.2,
        centerX,
        centerY,
        baseRadius * 1.65
      );
      auraGrad.addColorStop(0, 'rgba(45, 212, 191, 0.45)');
      auraGrad.addColorStop(0.35, 'rgba(168, 85, 247, 0.3)');
      auraGrad.addColorStop(0.65, 'rgba(56, 189, 248, 0.15)');
      auraGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');

      ctx.fillStyle = auraGrad;
      ctx.beginPath();
      ctx.arc(centerX, centerY, baseRadius * 1.65, 0, Math.PI * 2);
      ctx.fill();

      // ─────────────────────────────────────────────────────────
      // 2. Organic Fluid Blob Membrane (Multi-harmonic wave)
      // ─────────────────────────────────────────────────────────
      const numPoints = 80;
      ctx.save();
      ctx.beginPath();

      const blobPoints: { x: number; y: number }[] = [];
      for (let i = 0; i < numPoints; i++) {
        const angle = (i * 2 * Math.PI) / numPoints;
        // Multi-frequency organic fluid wave equation
        const wave1 = Math.sin(angle * 3 + time * 1.6) * 12;
        const wave2 = Math.cos(angle * 5 - time * 2.1) * 8;
        const wave3 = Math.sin(angle * 2 + time * 0.8) * 6;
        const r = baseRadius + wave1 + wave2 + wave3;

        const x = centerX + r * Math.cos(angle);
        const y = centerY + r * Math.sin(angle);
        blobPoints.push({ x, y });

        if (i === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }
      ctx.closePath();

      // Volumetric Fluid Shader Gradient
      const fluidGrad = ctx.createRadialGradient(
        centerX - baseRadius * 0.35,
        centerY - baseRadius * 0.35,
        baseRadius * 0.05,
        centerX,
        centerY,
        baseRadius * 1.15
      );
      fluidGrad.addColorStop(0, 'rgba(255, 255, 255, 0.95)'); // Luminous white apex flare
      fluidGrad.addColorStop(0.18, 'rgba(125, 211, 252, 0.85)'); // Radiant light cyan
      fluidGrad.addColorStop(0.42, 'rgba(45, 212, 191, 0.65)');  // Iridescent teal
      fluidGrad.addColorStop(0.72, 'rgba(147, 51, 234, 0.5)');   // Violet refraction
      fluidGrad.addColorStop(0.95, 'rgba(15, 23, 42, 0.85)');    // Deep dark rim
      fluidGrad.addColorStop(1, 'rgba(45, 212, 191, 0.7)');      // Glowing rim light

      ctx.fillStyle = fluidGrad;
      ctx.shadowColor = 'rgba(45, 212, 191, 0.75)';
      ctx.shadowBlur = 40;
      ctx.fill();

      // Clip subsequent wireframe and particles inside the organic fluid bubble
      ctx.clip();

      // ─────────────────────────────────────────────────────────
      // 3. Volumetric 3D Deforming Wireframe Curvature Grid
      // ─────────────────────────────────────────────────────────
      const rotY = curRotY + time * 0.3;
      const rotX = curRotX + Math.sin(time * 0.5) * 0.2;
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);

      const latCount = 12;
      for (let i = 1; i < latCount; i++) {
        const phi = (i * Math.PI) / latCount - Math.PI / 2;
        const rLat = baseRadius * Math.cos(phi);
        const yBase = baseRadius * Math.sin(phi);

        ctx.beginPath();
        let started = false;

        for (let j = 0; j <= 50; j++) {
          const theta = (j * 2 * Math.PI) / 50;
          const wave = Math.sin(theta * 4 + time * 1.8 + phi * 3) * 6;
          const x0 = (rLat + wave) * Math.cos(theta);
          const z0 = (rLat + wave) * Math.sin(theta);
          const y0 = yBase;

          const x1 = x0 * cosY - z0 * sinY;
          const z1 = z0 * cosY + x0 * sinY;

          const y1 = y0 * cosX - z1 * sinX;
          const z2 = z1 * cosX + y0 * sinX;

          if (z2 > -baseRadius * 0.4) {
            const x2d = centerX + x1;
            const y2d = centerY + y1;

            if (!started) {
              ctx.moveTo(x2d, y2d);
              started = true;
            } else {
              ctx.lineTo(x2d, y2d);
            }
          } else {
            started = false;
          }
        }

        const alpha = 0.2 + (i / latCount) * 0.3;
        ctx.strokeStyle = `rgba(224, 242, 254, ${alpha})`;
        ctx.lineWidth = 1.3;
        ctx.stroke();
      }

      // Longitude Lines
      const lonCount = 16;
      for (let j = 0; j < lonCount; j++) {
        const theta = (j * 2 * Math.PI) / lonCount;
        ctx.beginPath();
        let started = false;

        for (let i = 0; i <= 40; i++) {
          const phi = (i * Math.PI) / 40 - Math.PI / 2;
          const wave = Math.sin(phi * 4 + time * 1.4) * 5;
          const r0 = baseRadius + wave;
          const x0 = r0 * Math.cos(phi) * Math.cos(theta);
          const y0 = r0 * Math.sin(phi);
          const z0 = r0 * Math.cos(phi) * Math.sin(theta);

          const x1 = x0 * cosY - z0 * sinY;
          const z1 = z0 * cosY + x0 * sinY;

          const y1 = y0 * cosX - z1 * sinX;
          const z2 = z1 * cosX + y0 * sinX;

          if (z2 > -baseRadius * 0.3) {
            const x2d = centerX + x1;
            const y2d = centerY + y1;

            if (!started) {
              ctx.moveTo(x2d, y2d);
              started = true;
            } else {
              ctx.lineTo(x2d, y2d);
            }
          } else {
            started = false;
          }
        }

        ctx.strokeStyle = 'rgba(196, 181, 253, 0.25)';
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }

      // ─────────────────────────────────────────────────────────
      // 4. Internal Glowing Stardust Nucleus Particles
      // ─────────────────────────────────────────────────────────
      for (let i = 0; i < orbParticles.length; i++) {
        const p = orbParticles[i];
        p.theta += p.speed;

        const pRadius = baseRadius * p.distFactor;
        const x0 = pRadius * Math.sin(p.phi) * Math.cos(p.theta);
        const y0 = pRadius * Math.sin(p.phi) * Math.sin(p.theta);
        const z0 = pRadius * Math.cos(p.phi);

        const x1 = x0 * cosY - z0 * sinY;
        const z1 = z0 * cosY + x0 * sinY;
        const y1 = y0 * cosX - z1 * sinX;
        const z2 = z1 * cosX + y0 * sinX;

        if (z2 > -baseRadius * 0.5) {
          const x2d = centerX + x1;
          const y2d = centerY + y1;

          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(x2d, y2d, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.restore(); // Restore clip

      // ─────────────────────────────────────────────────────────
      // 5. Outer Iridescent Caustic Specular Rim
      // ─────────────────────────────────────────────────────────
      ctx.beginPath();
      for (let i = 0; i < blobPoints.length; i++) {
        if (i === 0) ctx.moveTo(blobPoints[i].x, blobPoints[i].y);
        else ctx.lineTo(blobPoints[i].x, blobPoints[i].y);
      }
      ctx.closePath();

      const rimGrad = ctx.createLinearGradient(
        centerX - baseRadius,
        centerY - baseRadius,
        centerX + baseRadius,
        centerY + baseRadius
      );
      rimGrad.addColorStop(0, 'rgba(255, 255, 255, 0.95)');  // Bright glint
      rimGrad.addColorStop(0.3, 'rgba(56, 189, 248, 0.8)');  // Light blue
      rimGrad.addColorStop(0.7, 'rgba(192, 132, 252, 0.7)'); // Lilac
      rimGrad.addColorStop(1, 'rgba(45, 212, 191, 0.85)');   // Radiant teal

      ctx.strokeStyle = rimGrad;
      ctx.lineWidth = 2.5;
      ctx.shadowColor = 'rgba(255, 255, 255, 0.8)';
      ctx.shadowBlur = 18;
      ctx.stroke();

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div className="relative w-full h-80 sm:h-96 flex items-center justify-center pointer-events-none select-none">
      {/* Background Luminous Wireframe Grid Canvas */}
      <div
        className="absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(168, 85, 247, 0.15) 1px, transparent 1px), linear-gradient(to bottom, rgba(56, 189, 248, 0.15) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />
      <canvas ref={canvasRef} className="relative z-10 w-full h-full drop-shadow-[0_0_45px_rgba(45,212,191,0.4)]" />
    </div>
  );
}
