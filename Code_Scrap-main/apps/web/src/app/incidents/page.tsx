'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { AlertTriangle, ShieldAlert, ArrowRight, Activity } from 'lucide-react';
import { BackgroundCosmos } from '../../components/BackgroundCosmos';
import { ZeroGCard } from '../../components/ZeroGCard';

const API = 'http://localhost:4000';

interface Incident {
  id: string;
  scraperId: string;
  scraperName?: string;
  status: string;
  healthScore: number;
  failureType?: string;
  severity: string;
  affectedFields?: string[];
  diagnosis?: string;
  createdAt: string;
}

export default function IncidentsPage() {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchIncidents = async () => {
      try {
        const res = await fetch(`${API}/api/incidents`);
        const data = await res.json();
        setIncidents(data.data ?? []);
      } catch (e) {
        console.error('Failed to fetch incidents:', e);
      } finally {
        setLoading(false);
      }
    };
    fetchIncidents();
    const interval = setInterval(fetchIncidents, 4000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative min-h-screen pt-28 pb-20 px-4 md:px-8 text-slate-100">
      <BackgroundCosmos />

      <main className="relative z-10 max-w-6xl mx-auto space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass-panel-violet text-xs text-purple-300 font-mono uppercase mb-2 shadow-heal-glow">
              <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
              Incident Radar & Fault Log
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Active <span className="text-heal">Anomaly Radar</span>
            </h1>
            <p className="text-sm text-slate-400 font-light mt-1">
              Detected structural mutations, schema drifts, and autonomous heal triggers.
            </p>
          </div>

          <Link
            href="/"
            className="self-start sm:self-auto px-4 py-2 rounded-xl glass-panel text-xs font-mono text-cyan-300 hover:text-white transition-all shadow-quantum-glow"
          >
            ← CONTROL PLANE
          </Link>
        </div>

        {loading ? (
          <div className="p-12 text-center text-slate-400 font-mono animate-pulse">
            SCANNING RADAR LOGS…
          </div>
        ) : incidents.length === 0 ? (
          <ZeroGCard glowColor="emerald" className="p-8 text-center bg-slate-950/70">
            <Activity className="w-12 h-12 text-emerald-400 mx-auto mb-3 animate-pulse" />
            <h3 className="text-xl font-bold text-white">All Extractor Circuits Nominal</h3>
            <p className="text-sm text-slate-400 mt-1 max-w-md mx-auto">
              No active anomalies detected in zero-G orbit. All scrapers passing Zod validation gates.
            </p>
          </ZeroGCard>
        ) : (
          <div className="space-y-4">
            {incidents.map((incident, idx) => (
              <ZeroGCard
                key={incident.id}
                floatDelay={idx * 0.25}
                glowColor={incident.severity === 'CRITICAL' ? 'rose' : 'amber'}
                className="p-5 bg-slate-950/80"
              >
                <Link href={`/incidents/${incident.id}`} className="block">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-base font-bold text-white">
                          {incident.scraperName ?? incident.scraperId}
                        </span>
                        <span className="text-xs font-mono text-slate-400">#{incident.id}</span>
                      </div>
                      <p className="text-xs text-rose-300 font-mono mt-1">
                        {incident.failureType ?? 'STRUCTURAL_MUTATION'}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <div className="text-base font-bold text-white">
                          {Math.round(incident.healthScore)} / 100
                        </div>
                        <div className="text-[10px] font-mono text-slate-400">HEALTH QUOTIENT</div>
                      </div>
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-mono font-bold ${
                          incident.severity === 'CRITICAL'
                            ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40 shadow-alert-glow'
                            : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                        }`}
                      >
                        {incident.severity}
                      </span>
                    </div>
                  </div>

                  {incident.diagnosis && (
                    <div className="mt-3 p-3 rounded-xl bg-slate-900/90 border border-white/5 text-xs text-slate-300 font-mono">
                      DIAGNOSIS: {incident.diagnosis}
                    </div>
                  )}

                  {incident.affectedFields && incident.affectedFields.length > 0 && (
                    <div className="mt-3 flex items-center justify-between">
                      <div className="flex gap-1.5 flex-wrap">
                        {incident.affectedFields.map((f) => (
                          <span
                            key={f}
                            className="px-2 py-0.5 rounded-md bg-purple-500/10 border border-purple-400/20 text-[10px] font-mono text-purple-300"
                          >
                            FIELD: {f}
                          </span>
                        ))}
                      </div>
                      <span className="text-xs font-mono text-cyan-400 flex items-center gap-1 hover:underline">
                        VIEW TIMELINE <ArrowRight className="w-3 h-3" />
                      </span>
                    </div>
                  )}
                </Link>
              </ZeroGCard>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
