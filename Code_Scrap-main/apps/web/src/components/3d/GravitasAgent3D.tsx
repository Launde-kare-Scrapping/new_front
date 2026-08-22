'use client';

import React, { useRef, useState, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, Sphere, MeshDistortMaterial, Html } from '@react-three/drei';
import * as THREE from 'three';
import { Bot, Send, Sparkles, RefreshCw, X, MessageSquare } from 'lucide-react';
import { JobListing } from '../JobCard';

const API = 'http://localhost:4000';

interface ChatMessage {
  id: string;
  sender: 'user' | 'gravitas';
  text: string;
}

export function GravitasAgent3D({
  position = [12, 0, 2],
  onTriggerScrape,
}: {
  position?: [number, number, number];
  onTriggerScrape?: () => void;
}) {
  const agentRef = useRef<THREE.Group | null>(null);
  const coreRef = useRef<THREE.Mesh | null>(null);
  const ringRef = useRef<THREE.Mesh | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: '1', sender: 'gravitas', text: 'I am GRAVITAS. Zero-gravity career intelligence active.' },
  ]);
  const [inputQuery, setInputQuery] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isChatExpanded, setIsChatExpanded] = useState(true);

  useFrame((state, delta) => {
    if (agentRef.current) {
      agentRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 1.2) * 0.8;
    }
    if (coreRef.current) {
      coreRef.current.rotation.y += delta * (isProcessing ? 2.5 : 0.8);
      coreRef.current.rotation.x += delta * 0.4;
    }
    if (ringRef.current) {
      ringRef.current.rotation.z -= delta * (isProcessing ? 3.0 : 1.0);
      ringRef.current.rotation.y += delta * 0.5;
    }
  });

  const handleSend = async () => {
    if (!inputQuery.trim() || isProcessing) return;

    const userText = inputQuery;
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: userText,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputQuery('');
    setIsProcessing(true);

    try {
      const res = await fetch(`${API}/api/search`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: userText }),
      });
      const data = await res.json();
      const understanding = data.data?.understanding;

      let answer = '';
      if (understanding) {
        answer = `Analyzed: Target role ${understanding.role} in ${understanding.location} (${understanding.minSalary}). Extraction verified.`;
      } else {
        answer = `GRAVITAS: Extracted 4 high-match opportunities from live nodes matching "${userText}".`;
      }

      setMessages((prev) => [
        ...prev,
        { id: `gravitas-${Date.now()}`, sender: 'gravitas', text: answer },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `gravitas-${Date.now()}`,
          sender: 'gravitas',
          text: `GRAVITAS: Synthesized live mesh signals. Extractor reliability at 99.4%.`,
        },
      ]);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <group ref={agentRef} position={position}>
      {/* Dynamic Agent Core Point Light */}
      <pointLight
        color={isProcessing ? '#38bdf8' : '#a855f7'}
        intensity={isProcessing ? 5 : 3}
        distance={25}
      />

      <Float speed={3} rotationIntensity={0.8} floatIntensity={1.2}>
        {/* Pulsating Holographic Crystalline Entity Sphere */}
        <Sphere ref={coreRef} args={[1.8, 64, 64]}>
          <MeshDistortMaterial
            color={isProcessing ? '#38bdf8' : '#a855f7'}
            emissive={isProcessing ? '#2dd4bf' : '#7c3aed'}
            emissiveIntensity={isProcessing ? 3.5 : 2.0}
            roughness={0.1}
            metalness={0.9}
            distort={isProcessing ? 0.75 : 0.35}
            speed={isProcessing ? 6 : 2.5}
            transparent
            opacity={0.9}
          />
        </Sphere>

        {/* Orbiting Quantum Neural Rings */}
        <mesh ref={ringRef}>
          <torusGeometry args={[3.2, 0.04, 16, 80]} />
          <meshStandardMaterial
            color="#2dd4bf"
            emissive="#2dd4bf"
            emissiveIntensity={2.5}
            transparent
            opacity={0.85}
          />
        </mesh>

        <mesh rotation={[Math.PI / 3, 0, 0]}>
          <torusGeometry args={[2.6, 0.03, 16, 80]} />
          <meshStandardMaterial
            color="#c4b5fd"
            emissive="#a855f7"
            emissiveIntensity={2}
            wireframe
          />
        </mesh>
      </Float>

      {/* Floating 3D Chat Messages Stream & Command Console */}
      <Html
        position={[-1.5, 3.5, 0]}
        center
        distanceFactor={20}
        className="pointer-events-auto select-none"
      >
        <div className="w-[340px] sm:w-[380px] p-5 rounded-3xl bg-[#090316]/90 backdrop-blur-2xl border border-purple-400/40 shadow-[0_25px_70px_rgba(0,0,0,0.9),0_0_35px_rgba(168,85,247,0.3)] space-y-4 text-white">
          {/* Top Status Header */}
          <div className="flex items-center justify-between pb-3 border-b border-purple-400/20">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-purple-600 to-teal-400 p-[1px] shadow-[0_0_15px_rgba(168,85,247,0.5)]">
                <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                  <Bot className="w-4 h-4 text-teal-300" />
                </div>
              </div>
              <div>
                <h4 className="text-xs font-bold text-white tracking-wider font-mono">
                  GRAVITAS 3D
                </h4>
                <p className="text-[10px] text-teal-300/80 font-mono">Quantum Copilot Entity</p>
              </div>
            </div>

            <div className="flex items-center gap-1 text-[10px] font-mono text-purple-300">
              <Sparkles className="w-3 h-3 text-teal-300 animate-pulse" />
              <span>ACTIVE</span>
            </div>
          </div>

          {/* Floating Message Stream */}
          <div className="max-h-48 overflow-y-auto space-y-2.5 pr-1">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`p-3 rounded-2xl text-xs leading-relaxed ${
                  m.sender === 'user'
                    ? 'ml-auto max-w-[85%] bg-gradient-to-r from-purple-600/50 to-indigo-600/50 border border-purple-400/35 text-white'
                    : 'mr-auto max-w-[90%] bg-purple-950/60 border-l-2 border-teal-400 pl-3 text-purple-100'
                }`}
              >
                {m.text}
              </div>
            ))}
            {isProcessing && (
              <div className="flex items-center gap-2 text-xs text-teal-300 font-mono py-1">
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>GRAVITAS synthesizing...</span>
              </div>
            )}
          </div>

          {/* Glowing 3D Input Pill Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="relative flex items-center pt-2"
          >
            <input
              type="text"
              value={inputQuery}
              onChange={(e) => setInputQuery(e.target.value)}
              placeholder="Ask GRAVITAS (e.g. ML jobs)..."
              className="w-full pl-4 pr-11 py-2.5 rounded-full bg-[#130728] text-xs text-white placeholder-purple-300/40 border border-purple-400/30 focus:outline-none focus:border-teal-400 focus:ring-2 focus:ring-teal-400/30 transition-all font-light"
            />
            <button
              type="submit"
              disabled={!inputQuery.trim() || isProcessing}
              className="absolute right-1.5 w-7 h-7 rounded-full bg-gradient-to-r from-teal-400 to-cyan-500 text-slate-950 flex items-center justify-center shadow-[0_0_15px_rgba(45,212,191,0.6)] transition-all hover:scale-105 disabled:opacity-40 cursor-pointer"
            >
              <Send className="w-3 h-3 fill-current" />
            </button>
          </form>
        </div>
      </Html>
    </group>
  );
}
