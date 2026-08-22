'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Clock,
  Layers,
  Bot,
  Globe,
  FileCode,
  ShieldCheck,
  Activity,
  Database,
  Wrench,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Zap,
} from 'lucide-react';
import { ZeroGCard } from './ZeroGCard';

interface PipelineNode {
  id: string;
  name: string;
  category: 'schedule' | 'queue' | 'scrape' | 'validate' | 'quality' | 'heal' | 'db';
  icon: React.ElementType;
  status: 'active' | 'success' | 'healing' | 'standby';
  description: string;
  metric?: string;
}

const pipelineNodes: PipelineNode[] = [
  {
    id: 'cron',
    name: 'node-cron',
    category: 'schedule',
    icon: Clock,
    status: 'active',
    description: 'Quantum temporal trigger orchestrating regular scraping sweeps.',
    metric: '*/30 * * * *',
  },
  {
    id: 'bullmq',
    name: 'BullMQ / Redis',
    category: 'queue',
    icon: Layers,
    status: 'active',
    description: 'Zero-G distributed job orchestrator buffer with atomic locks.',
    metric: '3 Queues Active',
  },
  {
    id: 'worker',
    name: 'Scraper Worker',
    category: 'scrape',
    icon: Bot,
    status: 'active',
    description: 'Autonomous worker consuming jobs and coordinating proxy streams.',
    metric: 'Concurrency: 3',
  },
  {
    id: 'brightdata',
    name: 'Bright Data',
    category: 'scrape',
    icon: Globe,
    status: 'active',
    description: 'Unblockable web scraping infrastructure & DOM extraction mesh.',
    metric: '100% Proxy Health',
  },
  {
    id: 'zod',
    name: 'Zod Validator',
    category: 'validate',
    icon: ShieldCheck,
    status: 'success',
    description: 'Strict runtime type schema firewall validating raw scraped JSON.',
    metric: 'Strict Types Safe',
  },
  {
    id: 'quality',
    name: 'Quality Engine',
    category: 'quality',
    icon: Activity,
    status: 'active',
    description: 'Continuous evaluation of record counts, null rates & duplicates.',
    metric: '96 / 100 Score',
  },
  {
    id: 'heal',
    name: 'Heal Engine',
    category: 'heal',
    icon: Wrench,
    status: 'healing',
    description: 'Self-repair loop: Prompt synthesis → Bright Data heal & approval.',
    metric: '94.2% Recovery Rate',
  },
  {
    id: 'postgres',
    name: 'PostgreSQL DB',
    category: 'db',
    icon: Database,
    status: 'success',
    description: 'Normalized data persistence with historical health telemetry.',
    metric: 'Prisma Schema v4',
  },
];

export function SpatialPipelineVisualizer() {
  const [selectedNode, setSelectedNode] = useState<PipelineNode>(pipelineNodes[0]);
  const [activeStepIndex, setActiveStepIndex] = useState<number>(0);

  return (
    <section className="relative my-20 perspective-container">
      {/* Section Header */}
      <div className="text-center max-w-3xl mx-auto mb-14">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full glass-panel-violet text-xs text-purple-300 font-mono tracking-widest uppercase mb-4 shadow-heal-glow">
          <Zap className="w-3.5 h-3.5 text-cyan-400" />
          Autonomous Self-Healing Loop
        </div>
        <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight text-white">
          The <span className="text-hologram">Weightless</span> Pipeline
        </h2>
        <p className="mt-3 text-slate-400 text-sm md:text-base leading-relaxed">
          From microgravity cron scheduling through Zod validation gates to self-synthesizing AI repair loops.
        </p>
      </div>

      {/* Floating Spatial Pipeline Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {pipelineNodes.map((node, index) => {
          const Icon = node.icon;
          const isSelected = selectedNode.id === node.id;

          return (
            <ZeroGCard
              key={node.id}
              floatDelay={index * 0.4}
              floatDuration={5 + (index % 3)}
              glowColor={node.status === 'healing' ? 'violet' : node.status === 'success' ? 'emerald' : 'cyan'}
              className={`p-5 cursor-pointer transition-all duration-300 ${
                isSelected ? 'ring-2 ring-cyan-400/80 bg-slate-900/90' : 'bg-slate-950/60'
              }`}
            >
              <div onClick={() => setSelectedNode(node)} className="space-y-3">
                {/* Node Top Header */}
                <div className="flex items-center justify-between">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                      node.status === 'healing'
                        ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40 shadow-heal-glow'
                        : node.status === 'success'
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                        : 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-quantum-glow'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-[11px] font-mono text-slate-400 uppercase tracking-wider">
                    STEP 0{index + 1}
                  </span>
                </div>

                {/* Node Title & Metric */}
                <div>
                  <h3 className="text-lg font-semibold text-white tracking-tight">{node.name}</h3>
                  <p className="text-xs text-slate-400 mt-1 line-clamp-2">{node.description}</p>
                </div>

                {/* Status Indicator Pill */}
                <div className="pt-2 border-t border-white/5 flex items-center justify-between text-xs font-mono">
                  <span className="text-cyan-300/80">{node.metric}</span>
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] ${
                      node.status === 'healing'
                        ? 'bg-purple-400/15 text-purple-300 border border-purple-400/30'
                        : 'bg-emerald-400/15 text-emerald-300 border border-emerald-400/30'
                    }`}
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
                    {node.status.toUpperCase()}
                  </span>
                </div>
              </div>
            </ZeroGCard>
          );
        })}
      </div>

      {/* Interactive Selected Node Inspector Glass HUD */}
      <motion.div
        layout
        className="mt-8 p-6 rounded-3xl glass-panel-glow border border-cyan-400/30 shadow-zero-g-lg relative overflow-hidden"
      >
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-cyan-400/10 border border-cyan-400/30 flex items-center justify-center text-cyan-300 shadow-quantum-glow">
              {React.createElement(selectedNode.icon, { className: 'w-7 h-7' })}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h4 className="text-xl font-bold text-white">{selectedNode.name}</h4>
                <span className="px-2 py-0.5 rounded-full bg-cyan-400/20 text-cyan-300 text-xs font-mono">
                  {selectedNode.category.toUpperCase()}
                </span>
              </div>
              <p className="text-sm text-slate-300 mt-1">{selectedNode.description}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="px-4 py-2 rounded-xl bg-slate-900/80 border border-white/10 text-xs font-mono text-slate-300">
              TELEMETRY: <span className="text-cyan-400 font-semibold">{selectedNode.metric}</span>
            </div>
            <a
              href="/system"
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold text-xs tracking-wider uppercase transition-all shadow-quantum-glow flex items-center gap-1.5"
            >
              Inspect Live <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
