'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

const API = 'http://localhost:4000';

interface DeadLetterItem {
  id: string;
  scraper: string;
  reason: string;
  attempts: number;
  lastError?: string;
  severity: string;
  createdAt?: string;
}

export default function DeadLetterPage() {
  const [items, setItems] = useState<DeadLetterItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDlq = async () => {
      try {
        const res = await fetch(`${API}/api/dead-letter`);
        const data = await res.json();
        setItems(data.data ?? []);
      } catch (e) {
        console.error('Failed to fetch dead letter queue:', e);
      } finally {
        setLoading(false);
      }
    };
    fetchDlq();
    const interval = setInterval(fetchDlq, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <main className="min-h-screen bg-slate-950 p-6 text-slate-100">
      <div className="mx-auto max-w-6xl">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-semibold">Dead Letter Queue</h1>
          <Link href="/" className="text-sm text-sky-400 hover:text-sky-300">← Dashboard</Link>
        </div>

        {loading ? (
          <div className="text-slate-400">Loading…</div>
        ) : items.length === 0 ? (
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-6 text-center text-emerald-300">
            ✅ Dead letter queue is empty. All scraping jobs are either healthy or being healed.
          </div>
        ) : (
          <div className="space-y-4">
            {items.map((item) => (
              <div key={item.id} className="rounded-xl border border-red-500/30 bg-red-500/5 p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-lg font-medium">{item.scraper}</div>
                    <div className="text-sm text-slate-300">{item.reason}</div>
                  </div>
                  <div className="rounded-full border border-red-500/30 bg-red-500/10 px-2 py-1 text-xs text-red-300">{item.severity}</div>
                </div>
                <div className="mt-3 text-sm text-slate-300">
                  Attempts: {item.attempts}
                  {item.lastError && <span> · Last error: {item.lastError}</span>}
                  {item.createdAt && <span> · {new Date(item.createdAt).toLocaleString()}</span>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
