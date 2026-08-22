'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

const API = 'http://localhost:4000';

interface ScraperDetail {
  id: string;
  name: string;
  healthScore: number;
  status: string;
  targetUrl: string;
  brightDataCollectorId: string;
  currentVersion: string;
  dataQualityMetrics?: { metric: string; value: number; status: string }[];
  healthLogs?: { id: string; status: string; healthScore: number; createdAt: string; diagnosis?: string }[];
  healingAttempts?: { id: string; attemptNumber: number; status: string; promptStrategy: string; beforeHealthScore?: number; afterHealthScore?: number }[];
}

export default function ScraperDetailPage({ params }: { params: { id: string } }) {
  const [scraper, setScraper] = useState<ScraperDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchScraper = async () => {
      try {
        const res = await fetch(`${API}/api/scrapers/${params.id}`);
        const data = await res.json();
        setScraper(data.data);
      } catch (e) {
        console.error('Failed to fetch scraper:', e);
      } finally {
        setLoading(false);
      }
    };
    fetchScraper();
    const interval = setInterval(fetchScraper, 5000);
    return () => clearInterval(interval);
  }, [params.id]);

  if (loading) return <main className="min-h-screen bg-slate-950 p-6 text-slate-100"><div>Loading…</div></main>;
  if (!scraper) return <main className="min-h-screen bg-slate-950 p-6 text-slate-100"><div>Scraper not found</div></main>;

  return (
    <main className="min-h-screen bg-slate-950 p-6 text-slate-100">
      <div className="mx-auto max-w-6xl space-y-6">
        <Link href="/scrapers" className="text-sm text-sky-400 hover:text-sky-300">← Back to scrapers</Link>

        <header className="rounded-xl border border-slate-800 bg-slate-900 p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.24em] text-sky-300">Scraper</p>
              <h1 className="mt-2 text-2xl font-semibold">{scraper.name}</h1>
            </div>
            <div className={`rounded-full border px-3 py-1 text-sm ${scraper.status === 'HEALTHY' ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300' : scraper.status === 'DEGRADED' ? 'border-amber-500/30 bg-amber-500/10 text-amber-300' : 'border-red-500/30 bg-red-500/10 text-red-300'}`}>
              {scraper.status}
            </div>
          </div>
        </header>

        <div className="grid gap-4 md:grid-cols-4">
          {[
            ['Health', `${Math.round(scraper.healthScore)} / 100`],
            ['Version', scraper.currentVersion ?? '—'],
            ['Target URL', scraper.targetUrl ?? '—'],
            ['Collector', scraper.brightDataCollectorId ?? '—'],
          ].map(([label, value]) => (
            <div key={label} className="rounded-xl border border-slate-800 bg-slate-900 p-4">
              <div className="text-sm text-slate-400">{label}</div>
              <div className="mt-2 text-lg font-medium truncate">{value}</div>
            </div>
          ))}
        </div>

        {scraper.dataQualityMetrics && scraper.dataQualityMetrics.length > 0 && (
          <section className="rounded-xl border border-slate-800 bg-slate-900 p-5">
            <h2 className="mb-4 text-lg font-medium">Data quality metrics</h2>
            <div className="space-y-3">
              {scraper.dataQualityMetrics.map((m, i) => (
                <div key={i}>
                  <div className="mb-1 flex justify-between text-sm text-slate-300">
                    <span>{m.metric}</span>
                    <span className={m.status === 'healthy' ? 'text-emerald-400' : 'text-amber-400'}>{(m.value * 100).toFixed(1)}%</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                    <div className={`h-full rounded-full ${m.status === 'healthy' ? 'bg-sky-500' : 'bg-amber-500'}`} style={{ width: `${Math.min(100, m.value * 100)}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {scraper.healthLogs && scraper.healthLogs.length > 0 && (
          <section className="rounded-xl border border-slate-800 bg-slate-900 p-5">
            <h2 className="mb-4 text-lg font-medium">Recent health logs</h2>
            <div className="space-y-2">
              {scraper.healthLogs.map((log) => (
                <div key={log.id} className="flex items-center gap-3 rounded-lg border border-slate-800 bg-slate-950 p-3 text-sm">
                  <div className={`h-3 w-3 rounded-full ${log.status === 'HEALTHY' || log.status === 'RECOVERED' ? 'bg-emerald-500' : log.status === 'DEGRADED' ? 'bg-amber-500' : 'bg-red-500'}`} />
                  <div className="flex-1 text-slate-300">{log.status} — Score: {Math.round(log.healthScore)}</div>
                  <div className="text-xs text-slate-500">{new Date(log.createdAt).toLocaleTimeString()}</div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
