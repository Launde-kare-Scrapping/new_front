'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Radio, Play, Sparkles, ExternalLink, ShieldCheck, Activity } from 'lucide-react';
import { BackgroundCosmos } from '../../components/BackgroundCosmos';
import { ZeroGCard } from '../../components/ZeroGCard';

const API = 'http://localhost:4000';

interface Scraper {
  id: string;
  name: string;
  healthScore: number;
  status: string;
  targetUrl?: string;
  brightDataCollectorId?: string;
  currentVersion?: string;
}

export default function ScrapersPage() {
  const [scrapers, setScrapers] = useState<Scraper[]>([]);
  const [loading, setLoading] = useState(true);
  const [runningId, setRunningId] = useState<string | null>(null);

  const fetchScrapers = async () => {
    try {
      const res = await fetch(`${API}/api/scrapers`);
      const data = await res.json();
      setScrapers(data.data ?? []);
    } catch (e) {
      console.error('Failed to fetch fleet:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchScrapers();
    const interval = setInterval(fetchScrapers, 4000);
    return () => clearInterval(interval);
  }, []);

  const runScraper = async (id: string, name: string) => {
    setRunningId(id);
    try {
      await fetch(`${API}/api/scrapers/${id}/run`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scraperName: name }),
      });
      setTimeout(fetchScrapers, 1000);
    } catch (e) {
      console.error('Run failed:', e);
    } finally {
      setTimeout(() => setRunningId(null), 1500);
    }
  };

  return (
    <div className="relative min-h-screen pt-28 pb-20 px-4 md:px-8 text-slate-100">
      <BackgroundCosmos />

      <main className="relative z-10 max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass-panel text-xs text-cyan-300 font-mono uppercase mb-2 shadow-quantum-glow">
              <Radio className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
              Node Fleet Deployment
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Scraper <span className="text-hologram">Nodes Fleet</span>
            </h1>
            <p className="text-sm text-slate-400 font-light mt-1">
              Active distributed scraping extractors managed under zero-gravity reliability supervisors.
            </p>
          </div>

          <Link
            href="/"
            className="self-start sm:self-auto px-4 py-2 rounded-xl glass-panel text-xs font-mono text-cyan-300 hover:text-white transition-all shadow-quantum-glow"
          >
            ← CONTROL PLANE
          </Link>
        </div>

        {/* Scraper Fleet Cards Grid */}
        {loading ? (
          <div className="p-12 text-center text-slate-400 font-mono animate-pulse">
            SYNCHRONIZING FLEET TELEMETRY…
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {scrapers.map((scraper, idx) => {
              const isHealthy = scraper.healthScore >= 70;
              const isRunning = runningId === scraper.id;

              return (
                <ZeroGCard
                  key={scraper.id}
                  floatDelay={idx * 0.4}
                  glowColor={isHealthy ? 'emerald' : 'amber'}
                  className="p-6 bg-slate-950/70"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-cyan-400/10 border border-cyan-400/30 text-cyan-300">
                        {scraper.brightDataCollectorId ?? 'COLLECTOR-102'}
                      </span>
                      <h3 className="text-xl font-bold text-white mt-2">{scraper.name}</h3>
                      <p className="text-xs text-slate-400 font-mono mt-1 flex items-center gap-1">
                        <span>{scraper.targetUrl ?? 'https://internshala.com/jobs'}</span>
                      </p>
                    </div>

                    <div className="text-right">
                      <div className="text-2xl font-black text-white">
                        {Math.round(scraper.healthScore)}
                        <span className="text-xs font-light text-slate-400">/100</span>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded-full ${
                          scraper.status === 'HEALTHY'
                            ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                            : 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                        }`}
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
                        {scraper.status}
                      </span>
                    </div>
                  </div>

                  {/* Health Progress Line */}
                  <div className="mt-5 space-y-1.5">
                    <div className="flex justify-between text-xs font-mono text-slate-400">
                      <span>Integrity Quotient</span>
                      <span className="text-cyan-300">{Math.round(scraper.healthScore)}%</span>
                    </div>
                    <div className="h-2 w-full bg-slate-900 rounded-full overflow-hidden p-0.5 border border-white/5">
                      <div
                        className={`h-full rounded-full transition-all duration-700 ${
                          isHealthy
                            ? 'bg-gradient-to-r from-teal-400 to-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.6)]'
                            : 'bg-gradient-to-r from-amber-400 to-rose-400'
                        }`}
                        style={{ width: `${scraper.healthScore}%` }}
                      />
                    </div>
                  </div>

                  {/* Card Actions */}
                  <div className="mt-6 pt-4 border-t border-white/5 flex items-center gap-3">
                    <button
                      onClick={() => runScraper(scraper.id, scraper.name)}
                      disabled={isRunning}
                      className="flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 text-xs font-bold uppercase tracking-wider shadow-quantum-glow transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      {isRunning ? 'DISPATCHING…' : 'DISPATCH PULSE'}
                    </button>

                    <Link
                      href={`/scrapers/${scraper.id}`}
                      className="px-4 py-2.5 rounded-xl glass-panel text-xs font-mono text-slate-300 hover:text-white flex items-center gap-1.5"
                    >
                      <span>INSPECT</span>
                      <ExternalLink className="w-3 h-3" />
                    </Link>
                  </div>
                </ZeroGCard>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
