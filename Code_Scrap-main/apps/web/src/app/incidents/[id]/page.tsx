'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

const API = 'http://localhost:4000';

interface TimelineEntry {
  time: string;
  status: string;
  message: string;
}

interface IncidentDetail {
  id: string;
  scraperId: string;
  scraperName?: string;
  status: string;
  healthScore: number;
  failureType?: string;
  severity?: string;
  affectedFields?: string[];
  diagnosis?: string;
  timeline?: TimelineEntry[];
}

export default function IncidentDetailPage({ params }: { params: { id: string } }) {
  const [incident, setIncident] = useState<IncidentDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchIncident = async () => {
      try {
        const res = await fetch(`${API}/api/incidents/${params.id}`);
        const data = await res.json();
        setIncident(data.data);
      } catch (e) {
        console.error('Failed to fetch incident:', e);
      } finally {
        setLoading(false);
      }
    };
    fetchIncident();
  }, [params.id]);

  if (loading) return <main className="min-h-screen bg-slate-950 p-6 text-slate-100"><div>Loading…</div></main>;
  if (!incident) return <main className="min-h-screen bg-slate-950 p-6 text-slate-100"><div>Incident not found</div></main>;

  const timeline = incident.timeline ?? [];

  return (
    <main className="min-h-screen bg-slate-950 p-6 text-slate-100">
      <div className="mx-auto max-w-5xl">
        <Link href="/incidents" className="mb-4 inline-block text-sm text-sky-400 hover:text-sky-300">← Back to incidents</Link>
        <h1 className="mb-6 text-2xl font-semibold">Incident detail</h1>
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <div className="text-sm text-slate-400">Incident</div>
              <div className="text-xl font-semibold">{incident.scraperName ?? incident.scraperId ?? incident.id}</div>
            </div>
            <div className={`rounded-full border px-3 py-1 text-sm ${incident.severity === 'CRITICAL' ? 'border-red-500/30 bg-red-500/10 text-red-300' : 'border-amber-500/30 bg-amber-500/10 text-amber-300'}`}>
              {incident.severity ?? incident.status}
            </div>
          </div>

          {incident.diagnosis && (
            <div className="mb-4 rounded-lg border border-slate-800 bg-slate-950 p-3 text-sm text-slate-300">
              {incident.diagnosis}
            </div>
          )}

          <div className="space-y-4">
            {timeline.length > 0 ? timeline.map((entry, i) => (
              <div key={i} className="flex items-center gap-4">
                <div className={`h-3 w-3 rounded-full ${
                  entry.status === 'success' || entry.status === 'recovered' || entry.status === 'SUCCESS' ? 'bg-emerald-500'
                  : entry.status === 'failed' || entry.status === 'FAILED' ? 'bg-red-500'
                  : entry.status === 'warning' || entry.status === 'DEGRADED' ? 'bg-yellow-500'
                  : entry.status === 'healing' || entry.status === 'IN_PROGRESS' ? 'bg-sky-500'
                  : 'bg-slate-500'
                }`} />
                <div className="w-24 text-sm text-slate-400">
                  {typeof entry.time === 'string' && entry.time.includes('T') ? new Date(entry.time).toLocaleTimeString() : entry.time}
                </div>
                <div className="rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-slate-200">{entry.message}</div>
              </div>
            )) : (
              <div className="text-sm text-slate-500">No timeline entries</div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
