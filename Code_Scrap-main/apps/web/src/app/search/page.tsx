'use client';

import React from 'react';
import Link from 'next/link';
import { BackgroundCosmos } from '../../components/BackgroundCosmos';
import { AIAgentStudio } from '../../components/AIAgentStudio';

export default function SearchPage() {
  return (
    <div className="relative min-h-screen pt-28 pb-20 px-4 sm:px-6 md:px-10 text-white">
      <BackgroundCosmos />

      <main className="relative z-10 max-w-6xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs font-mono text-teal-400 uppercase tracking-widest">
              Natural Language Multimodal Search
            </span>
            <h1 className="text-3xl font-bold text-white tracking-tight mt-1">
              AI Copilot Studio
            </h1>
          </div>
          <Link
            href="/"
            className="px-4 py-2 rounded-full glass-panel text-xs font-mono text-purple-300 hover:text-white transition-colors"
          >
            ← FEED VIEW
          </Link>
        </div>

        {/* Full 3D AI Agent Studio Interface */}
        <AIAgentStudio isCompact={false} />
      </main>
    </div>
  );
}
