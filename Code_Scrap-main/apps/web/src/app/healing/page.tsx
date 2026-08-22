'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

const API = 'http://localhost:4000';

interface HealingAttempt {
  id: string;
  scraper: string;
  attempt: number;
  strategy: string;
  beforeHealth: number | null;
  afterHealth: number | null;
  status: string;
}

export default function HealingPage() {
  const [attempts, setAttempts] = useState<HealingAttempt[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHealing = async () => {
      try {
        const res = await fetch(`${API}/api/healing`);
        const data = await res.json();
        setAttempts(data.data ?? []);
      } catch (e) {
        console.error('Failed to fetch healing data:', e);
      } finally {
        setLoading(false);
      }
    };
    fetchHealing();
    const interval = setInterval(fetchHealing, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <main className="min-h-screen bg-slate-950 p-6 text-slate-100">
      <div className="mx-auto max-w-6xl">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-semibold">Healing</h1>
          <Link href="/" className="text-sm text-sky-400 hover:text-sky-300">← Dashboard</Link>
        </div>

        {loading ? (
          <div className="text-slate-400">Loading…</div>
        ) : attempts.length === 0 ? (
          <div className="rounded-xl border border-slate-800 bg-slate-900 p-6 text-center text-slate-400">
            No healing attempts yet. Trigger a failure from the dashboard to see healing in action.
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-slate-950 text-slate-300">
                <tr>
                  <th className="p-3">Scraper</th>
                  <th className="p-3">Attempt</th>
                  <th className="p-3">Strategy</th>
                  <th className="p-3">Before</th>
                  <th className="p-3">After</th>
                  <th className="p-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {attempts.map((attempt) => (
                  <tr key={attempt.id} className="border-t border-slate-800">
                    <td className="p-3">{attempt.scraper}</td>
                    <td className="p-3">#{attempt.attempt}</td>
                    <td className="p-3">{attempt.strategy}</td>
                    <td className="p-3">{attempt.beforeHealth != null ? Math.round(attempt.beforeHealth) : '—'}</td>
                    <td className="p-3">{attempt.afterHealth != null ? Math.round(attempt.afterHealth) : '—'}</td>
                    <td className="p-3">
                      <span className={`rounded-full px-2 py-1 text-xs ${
                        attempt.status === 'SUCCESS' ? 'bg-emerald-500/20 text-emerald-300'
                        : attempt.status === 'FAILED' ? 'bg-red-500/20 text-red-300'
                        : 'bg-sky-500/20 text-sky-300'
                      }`}>
                        {attempt.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  );
}
