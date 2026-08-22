'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

const API = 'http://localhost:4000';

interface QueueState {
  [key: string]: { waiting: number; active: number; completed: number; failed: number };
}

interface SystemHealth {
  status: string;
  uptime: number;
  environment: string;
}

export default function SystemPage() {
  const [queues, setQueues] = useState<QueueState>({});
  const [health, setHealth] = useState<SystemHealth | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSystem = async () => {
      try {
        const [queuesRes, healthRes] = await Promise.all([
          fetch(`${API}/api/queues`).then((r) => r.json()),
          fetch(`${API}/api/system/health`).then((r) => r.json()),
        ]);
        setQueues(queuesRes.data ?? {});
        setHealth(healthRes.data ?? null);
      } catch (e) {
        console.error('Failed to fetch system data:', e);
      } finally {
        setLoading(false);
      }
    };
    fetchSystem();
    const interval = setInterval(fetchSystem, 3000);
    return () => clearInterval(interval);
  }, []);

  const formatUptime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60);
    return `${h}h ${m}m ${s}s`;
  };

  return (
    <main className="min-h-screen bg-slate-950 p-6 text-slate-100">
      <div className="mx-auto max-w-5xl">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-semibold">System</h1>
          <Link href="/" className="text-sm text-sky-400 hover:text-sky-300">← Dashboard</Link>
        </div>

        {health && (
          <div className="mb-6 grid gap-4 md:grid-cols-3">
            <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
              <div className="text-sm text-slate-400">Status</div>
              <div className="mt-2 text-lg font-medium text-emerald-400">{health.status.toUpperCase()}</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
              <div className="text-sm text-slate-400">Uptime</div>
              <div className="mt-2 text-lg font-medium">{formatUptime(health.uptime)}</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
              <div className="text-sm text-slate-400">Environment</div>
              <div className="mt-2 text-lg font-medium">{health.environment}</div>
            </div>
          </div>
        )}

        <h2 className="mb-4 text-lg font-medium">BullMQ Queues</h2>
        {loading ? (
          <div className="text-slate-400">Loading…</div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {Object.entries(queues).map(([name, q]) => (
              <div key={name} className="rounded-xl border border-slate-800 bg-slate-900 p-4">
                <div className="mb-3 flex items-center justify-between">
                  <div className="text-sm font-medium text-slate-200">{name}</div>
                  <div className={`h-2 w-2 rounded-full ${q.active > 0 ? 'bg-sky-500 animate-pulse' : q.failed > 0 ? 'bg-red-500' : 'bg-emerald-500'}`} />
                </div>
                <div className="grid grid-cols-4 gap-2 text-center text-xs">
                  <div>
                    <div className="text-slate-400">Waiting</div>
                    <div className="mt-1 text-lg font-semibold text-amber-300">{q.waiting}</div>
                  </div>
                  <div>
                    <div className="text-slate-400">Active</div>
                    <div className="mt-1 text-lg font-semibold text-sky-300">{q.active}</div>
                  </div>
                  <div>
                    <div className="text-slate-400">Completed</div>
                    <div className="mt-1 text-lg font-semibold text-emerald-300">{q.completed}</div>
                  </div>
                  <div>
                    <div className="text-slate-400">Failed</div>
                    <div className="mt-1 text-lg font-semibold text-red-300">{q.failed}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
