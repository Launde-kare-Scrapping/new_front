'use client';

import React, { useEffect, useRef } from 'react';

interface Node3D {
  x: number;
  y: number;
  z: number;
  baseX: number;
  baseY: number;
  baseZ: number;
  radius: number;
  color: string;
  glowColor: string;
  connections: number[];
  phase: number;
}

export function MolecularLattice() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', handleResize);

    // Mouse tracking for parallax rotation
    let mouseX = 0;
    let mouseY = 0;
    let targetRotX = 0;
    let targetRotY = 0;
    let currentRotX = 0;
    let currentRotY = 0;

    const handleMouseMove = (e: MouseEvent) => {
      mouseX = (e.clientX / width - 0.5) * 2;
      mouseY = (e.clientY / height - 0.5) * 2;
      targetRotY = mouseX * 0.3;
      targetRotX = -mouseY * 0.2;
    };

    window.addEventListener('mousemove', handleMouseMove);

    // Create 3D Molecular Antibody / Protein Cluster Nodes
    // Colors matching the 1910 reference image (deep violet, lilac, glowing purple, lavender, white core)
    const colorPalette = [
      { core: '#a855f7', glow: 'rgba(168, 85, 247, 0.85)' }, // vivid purple
      { core: '#c084fc', glow: 'rgba(192, 132, 252, 0.9)' },  // lilac
      { core: '#d8b4fe', glow: 'rgba(216, 180, 254, 0.95)' }, // lavender
      { core: '#7c3aed', glow: 'rgba(124, 58, 237, 0.75)' }, // deep violet
      { core: '#e9d5ff', glow: 'rgba(233, 213, 255, 0.95)' }, // light glowing lilac
      { core: '#ffffff', glow: 'rgba(255, 255, 255, 0.95)' }, // atom center white
    ];

    const numNodes = 56;
    const nodes: Node3D[] = [];

    // Right-side Antibody / Molecular Cluster
    for (let i = 0; i < numNodes; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(Math.random() * 2 - 1);
      const dist = 160 + Math.random() * 340;

      const x = dist * Math.sin(phi) * Math.cos(theta);
      const y = (dist * Math.sin(phi) * Math.sin(theta)) * 0.9;
      const z = dist * Math.cos(phi);

      const colorChoice = colorPalette[Math.floor(Math.random() * colorPalette.length)];

      nodes.push({
        x,
        y,
        z,
        baseX: x,
        baseY: y,
        baseZ: z,
        radius: 3 + Math.random() * 8,
        color: colorChoice.core,
        glowColor: colorChoice.glow,
        connections: [],
        phase: Math.random() * Math.PI * 2,
      });
    }

    // Connect close neighbors to form molecular protein backbone bonds
    for (let i = 0; i < numNodes; i++) {
      for (let j = i + 1; j < numNodes; j++) {
        const dx = nodes[i].baseX - nodes[j].baseX;
        const dy = nodes[i].baseY - nodes[j].baseY;
        const dz = nodes[i].baseZ - nodes[j].baseZ;
        const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
        if (dist < 140 && nodes[i].connections.length < 4) {
          nodes[i].connections.push(j);
        }
      }
    }

    let time = 0;
    const fov = 440;

    const render = () => {
      time += 0.01;
      ctx.clearRect(0, 0, width, height);

      // Smooth camera interpolation
      currentRotX += (targetRotX - currentRotX) * 0.05;
      currentRotY += (targetRotY - currentRotY) * 0.05;

      const cosY = Math.cos(currentRotY + time * 0.07);
      const sinY = Math.sin(currentRotY + time * 0.07);
      const cosX = Math.cos(currentRotX);
      const sinX = Math.sin(currentRotX);

      const projectedNodes: { x2d: number; y2d: number; scale: number; z: number; node: Node3D }[] = [];

      // Project 3D to 2D
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const breath = Math.sin(time * 0.7 + n.phase) * 14;
        const curX = n.baseX + (n.baseX / 220) * breath;
        const curY = n.baseY + Math.cos(time * 0.5 + n.phase) * 12;
        const curZ = n.baseZ + (n.baseZ / 220) * breath;

        // Rotate Y
        let x1 = curX * cosY - curZ * sinY;
        let z1 = curZ * cosY + curX * sinY;

        // Rotate X
        let y1 = curY * cosX - z1 * sinX;
        let z2 = z1 * cosX + curY * sinX;

        // Offset center towards upper-right to match 1910 reference
        const centerX = width * 0.68;
        const centerY = height * 0.35;

        const distance = fov + z2;
        if (distance > 10) {
          const scale = fov / distance;
          const x2d = centerX + x1 * scale;
          const y2d = centerY + y1 * scale;

          projectedNodes.push({ x2d, y2d, scale, z: z2, node: n });
        }
      }

      // Sort by Z for realistic depth
      projectedNodes.sort((a, b) => b.z - a.z);

      // Draw Molecular Bonds
      ctx.lineWidth = 1.2;
      for (let i = 0; i < projectedNodes.length; i++) {
        const p1 = projectedNodes[i];
        for (const connIdx of p1.node.connections) {
          const p2 = projectedNodes.find((p) => p.node === nodes[connIdx]);
          if (p2) {
            const alpha = Math.max(0.06, Math.min(0.4, (p1.scale + p2.scale) * 0.25));
            const gradient = ctx.createLinearGradient(p1.x2d, p1.y2d, p2.x2d, p2.y2d);
            gradient.addColorStop(0, `rgba(168, 85, 247, ${alpha})`);
            gradient.addColorStop(0.5, `rgba(216, 180, 254, ${alpha * 0.8})`);
            gradient.addColorStop(1, `rgba(124, 58, 237, ${alpha})`);

            ctx.strokeStyle = gradient;
            ctx.beginPath();
            ctx.moveTo(p1.x2d, p1.y2d);
            ctx.lineTo(p2.x2d, p2.y2d);
            ctx.stroke();
          }
        }
      }

      // Draw Spherical Molecular Atoms with Bioluminescent Glow
      for (let i = 0; i < projectedNodes.length; i++) {
        const p = projectedNodes[i];
        const r = Math.max(1.8, p.node.radius * p.scale);

        // Diffused Bioluminescent Radial Halo
        const halo = ctx.createRadialGradient(
          p.x2d - r * 0.25,
          p.y2d - r * 0.25,
          r * 0.1,
          p.x2d,
          p.y2d,
          r * 2.6
        );

        halo.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
        halo.addColorStop(0.3, p.node.glowColor);
        halo.addColorStop(0.7, 'rgba(124, 58, 237, 0.25)');
        halo.addColorStop(1, 'rgba(76, 29, 149, 0)');

        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(p.x2d, p.y2d, r * 2.6, 0, Math.PI * 2);
        ctx.fill();

        // Solid Atom Core
        ctx.fillStyle = p.node.color;
        ctx.beginPath();
        ctx.arc(p.x2d, p.y2d, r, 0, Math.PI * 2);
        ctx.fill();
      }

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
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden bg-[#05020a]">
      {/* Deep Midnight Purple Nebula Radial Gradients */}
      <div className="absolute top-[10%] right-[15%] w-[850px] h-[850px] rounded-full radial-nebula-violet opacity-85 animate-pulse-glow" />
      <div className="absolute bottom-[5%] left-[10%] w-[700px] h-[700px] rounded-full radial-nebula-deep opacity-60" />

      {/* 3D Canvas Molecular Lattice */}
      <canvas
        ref={canvasRef}
        className="w-full h-full mix-blend-screen opacity-90"
      />
    </div>
  );
}
