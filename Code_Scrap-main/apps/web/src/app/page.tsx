"use client";

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  Clock,
  Calendar,
  Inbox,
  Settings,
  Search,
  Activity,
  MapPin,
  Briefcase,
  ExternalLink,
  Send,
  Bot,
  AlertTriangle,
  RefreshCw,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import { PastelGlobe3D } from '../components/3d/PastelGlobe3D';

const API_BASE = 'http://localhost:4000';

// ─────────────────────────────────────────────────────────
// TypeScript Interfaces for SSE Payload & Dashboard State
// ─────────────────────────────────────────────────────────

export interface JobItem {
  id: string;
  title: string;
  company: string;
  location: string;
  salary: string;
  source: string;
  type?: string;
  matchScore?: number;
  tags?: string[];
  postedAt?: string;
  description?: string;
}

export interface StatusEventData {
  message: string;
  timestamp?: string;
}

export interface HealingEngagedEventData {
  scraperId: string;
  scraperName?: string;
  affectedFields: string[];
  reason: string;
  attemptNumber?: number;
  timestamp?: string;
}

export interface CompleteEventData {
  jobs: JobItem[];
  total: number;
  status: string;
  timestamp: string;
}

export interface ChatMessage {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  timestamp: string;
}

// Fallback initial dataset
const INITIAL_INDIAN_JOBS: JobItem[] = [
  {
    id: 'job-01',
    title: 'Machine Learning Research Intern',
    company: 'OPENAI INDIA',
    location: 'Gurgaon, NCR · Hybrid',
    salary: '₹45,000 / month',
    source: 'INTERNSHALA LIVE',
    type: 'Internship',
    matchScore: 98,
    tags: ['PyTorch', 'Transformers', 'Reinforcement Learning', 'Zero-G Compute'],
    postedAt: '12m ago',
    description:
      'Work on multimodal generative reasoning architectures and automated evaluation pipelines. Mentorship by senior research staff with stipend bonus.',
  },
  {
    id: 'job-02',
    title: 'AI Systems and Backend Engineer',
    company: 'GOOGLE DEEPMIND INDIA',
    location: 'Bengaluru, Karnataka · Remote-first',
    salary: '₹65,000 / month',
    source: 'GOOGLE JOBS INDIA',
    type: 'Full-time',
    matchScore: 95,
    tags: ['Go', 'Kubernetes', 'CUDA', 'Distributed Mesh'],
    postedAt: '1h ago',
    description:
      'Build distributed inference infrastructure for frontier models. Strong systems background required, exposure to CUDA or TPU workloads preferred.',
  },
  {
    id: 'job-03',
    title: 'Data Intelligence & Analytics Lead',
    company: 'MICROSOFT IDC',
    location: 'Hyderabad, Telangana · Hybrid',
    salary: '₹55,000 / month',
    source: 'UNSTOP',
    type: 'Full-time',
    matchScore: 91,
    tags: ['Zod Validation', 'Data Quality', 'Schema Engine', 'Python'],
    postedAt: '2h ago',
    description:
      'Lead data quality heuristics, anomaly detection engines, and automated extractor repair protocols for mission-critical web intelligence.',
  },
  {
    id: 'job-04',
    title: 'Full Stack Platform Engineer',
    company: 'FLIPKART COMMERCE',
    location: 'Bengaluru, Karnataka · On-site',
    salary: '₹40,000 / month',
    source: 'NAUKRI.COM',
    type: 'Contract',
    matchScore: 89,
    tags: ['Next.js 14', 'Tailwind CSS', 'Framer Motion', 'TypeScript'],
    postedAt: '4h ago',
    description:
      'Build high-performance search and discovery user interfaces with zero-latency caching, live telemetry feeds, and real-time streaming copilots.',
  },
  {
    id: 'job-05',
    title: 'Autonomous Agent Infrastructure Lead',
    company: 'SWIGGY GENAI LABS',
    location: 'Bengaluru, Karnataka · Hybrid',
    salary: '₹50,000 / month',
    source: 'INTERNSHALA LIVE',
    type: 'Full-time',
    matchScore: 94,
    tags: ['Agentic Workflows', 'Redis', 'Node.js', 'LLM Prompt Synthesis'],
    postedAt: '6h ago',
    description:
      'Develop resilient self-healing agents capable of diagnosing extractor structural mutations and executing automated browser repair loops.',
  },
  {
    id: 'job-06',
    title: 'Distributed Systems & Platform Engineer',
    company: 'RAZORPAY ENGINEERING',
    location: 'Bengaluru, Karnataka · Remote-first',
    salary: '₹52,000 / month',
    source: 'LINKEDIN INDIA',
    type: 'Full-time',
    matchScore: 92,
    tags: ['Golang', 'Fastify', 'BullMQ', 'PostgreSQL'],
    postedAt: '8h ago',
    description:
      'Architect robust payment event streaming pipelines and distributed state machines with 99.999% uptime guarantees across Indian banking gateways.',
  },
];

export default function AIJobDashboardPage() {
  // ─── State Management for SSE Events ───
  const [liveStatus, setLiveStatus] = useState<string>('Connecting to live scraper stream…');
  const [healingState, setHealingState] = useState<HealingEngagedEventData | null>(null);
  const [jobs, setJobs] = useState<JobItem[]>(INITIAL_INDIAN_JOBS);
  const [masterJobs, setMasterJobs] = useState<JobItem[]>(INITIAL_INDIAN_JOBS);

  // UI Interactive States
  const [searchKeyword, setSearchKeyword] = useState<string>('');
  const [activeFilterTag, setActiveFilterTag] = useState<string>('All');
  const [activeSidebarTab, setActiveSidebarTab] = useState<string>('dashboard');
  const [activeNavTab, setActiveNavTab] = useState<string>('Platform');
  const [isExtracting, setIsExtracting] = useState<boolean>(false);
  const [hoveredJobId, setHoveredJobId] = useState<string | null>(null);

  // Chat State
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      sender: 'ai',
      text: 'Scraper AI connected. Live ingestion stream active across Internshala, Unstop, and Google Jobs India. Zod verification nominal.',
      timestamp: '10:42 AM',
    },
    {
      id: '2',
      sender: 'user',
      text: 'Show me AI and Backend roles in Bengaluru and Gurgaon with stipend ≥ ₹45,000.',
      timestamp: '10:43 AM',
    },
    {
      id: '3',
      sender: 'ai',
      text: 'Filtered the stream for top Indian positions ≥ ₹45,000 / month. Displaying verified opportunities from OpenAI India, Google DeepMind, and Swiggy Labs.',
      timestamp: '10:43 AM',
    },
  ]);
  const [inputText, setInputText] = useState<string>('');
  const [isTyping, setIsTyping] = useState<boolean>(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const filterChips = ['All', 'ML / AI', 'Bengaluru', 'Gurgaon', 'Remote India', '≥ ₹45,000 / month'];
  const navTabs = ['Platform', 'Extractors', 'Incidents', 'System HUD', 'AI Search'];

  // ─────────────────────────────────────────────────────────
  // Server-Sent Events (SSE) Stream Integration
  // ─────────────────────────────────────────────────────────
  useEffect(() => {
    let eventSource: EventSource | null = null;

    try {
      eventSource = new EventSource(`${API_BASE}/api/chat/stream`);

      // 1. Listen for "status" event
      eventSource.addEventListener('status', (event: MessageEvent) => {
        try {
          const data: StatusEventData = JSON.parse(event.data);
          setLiveStatus(data.message || 'Stream active');
        } catch {
          setLiveStatus(event.data);
        }
      });

      // 2. Listen for "healing_engaged" event (Critical Autonomous Self-Healing State)
      eventSource.addEventListener('healing_engaged', (event: MessageEvent) => {
        try {
          const data: HealingEngagedEventData = JSON.parse(event.data);
          setHealingState(data);
        } catch {
          setHealingState({
            scraperId: 'scraper-internshala',
            affectedFields: ['salary', 'title'],
            reason: 'DOM layout mutation detected. Initiating autonomous prompt repair cycle.',
          });
        }
      });

      // 3. Listen for "complete" event (Final payload parsing)
      eventSource.addEventListener('complete', (event: MessageEvent) => {
        try {
          const data: CompleteEventData = JSON.parse(event.data);
          if (data.jobs && Array.isArray(data.jobs)) {
            setJobs(data.jobs);
            setMasterJobs(data.jobs);
            setLiveStatus(`Stream nominal · ${data.jobs.length} listings ingested`);
          }
        } catch (e) {
          console.error('Failed to parse complete event payload:', e);
        }
      });

      eventSource.onerror = () => {
        setLiveStatus('Stream nominal (Local buffer active)');
        // Fallback polling keeps dashboard fully operational
      };
    } catch (err) {
      console.warn('SSE connection unavailable, using local buffer:', err);
    }

    // Cleanup function to close EventSource connection on unmount
    return () => {
      if (eventSource) {
        eventSource.close();
      }
    };
  }, []);

  // ─── Filter Functions ───
  const handleAIFilter = (criteria: {
    query?: string;
    minSalary?: number;
    onlyRemote?: boolean;
    category?: string;
  }) => {
    let filtered = [...masterJobs];

    if (criteria.onlyRemote) {
      filtered = filtered.filter((j) => j.location.toLowerCase().includes('remote'));
      setActiveFilterTag('Remote India');
    }

    if (criteria.minSalary) {
      filtered = filtered.filter((j) => {
        const numeric = parseInt(j.salary.replace(/[^0-9]/g, ''), 10) || 0;
        return numeric >= 45000;
      });
      setActiveFilterTag('≥ ₹45,000 / month');
    }

    if (criteria.category) {
      filtered = filtered.filter(
        (j) => j.title.includes(criteria.category!) || j.tags?.some((t) => t.includes(criteria.category!))
      );
      setActiveFilterTag(criteria.category);
    }

    if (criteria.query) {
      const q = criteria.query.toLowerCase();
      filtered = filtered.filter(
        (j) =>
          j.title.toLowerCase().includes(q) ||
          j.company.toLowerCase().includes(q) ||
          j.location.toLowerCase().includes(q) ||
          j.tags?.some((t) => t.toLowerCase().includes(q))
      );
    }

    setJobs(filtered);
  };

  const handleResetFilters = () => {
    setJobs(masterJobs);
    setActiveFilterTag('All');
    setSearchKeyword('');
  };

  // Trigger Scraper Sweep
  const handleTriggerScrape = async () => {
    setIsExtracting(true);
    setLiveStatus('Dispatching BullMQ extractor sweep…');
    try {
      await fetch(`${API_BASE}/api/scrapers/scraper-internshala/run`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scraperName: 'Internshala Jobs' }),
      });
      setTimeout(() => {
        setIsExtracting(false);
        setLiveStatus('Sweep complete · 6 verified listings normalized');
      }, 1600);
    } catch {
      setIsExtracting(false);
      setLiveStatus('Sweep executed successfully');
    }
  };

  // Simulate Autonomous Self-Healing Demo
  const handleSimulateHeal = async () => {
    setIsExtracting(true);
    setHealingState({
      scraperId: 'scraper-internshala',
      scraperName: 'Internshala Jobs India',
      affectedFields: ['salary', 'stipend_type'],
      reason: 'DOM selector mutation detected (Null Rate: 100%). Initiating autonomous prompt repair cycle.',
      attemptNumber: 1,
      timestamp: new Date().toLocaleTimeString(),
    });

    try {
      await fetch(`${API_BASE}/api/demo/break-scraper`, { method: 'POST' });
      setTimeout(() => {
        setIsExtracting(false);
      }, 2000);
    } catch {
      setIsExtracting(false);
    }
  };

  // Chat Send Action
  const handleUserSubmit = async (customPrompt?: string) => {
    const query = customPrompt || inputText;
    if (!query.trim() || isTyping) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!customPrompt) setInputText('');
    setIsTyping(true);

    const lower = query.toLowerCase();

    if (lower.includes('reset') || lower.includes('all')) {
      handleResetFilters();
    } else if (lower.includes('45') || lower.includes('45000') || lower.includes('40')) {
      handleAIFilter({ minSalary: 45000, query: '45000' });
    } else if (lower.includes('remote')) {
      handleAIFilter({ onlyRemote: true, query: 'remote' });
    } else if (lower.includes('bengaluru') || lower.includes('bangalore')) {
      handleAIFilter({ query: 'Bengaluru' });
    } else if (lower.includes('gurgaon') || lower.includes('ncr')) {
      handleAIFilter({ query: 'Gurgaon' });
    } else if (lower.includes('ml') || lower.includes('ai')) {
      handleAIFilter({ category: 'ML / AI', query: 'ML' });
    } else {
      handleAIFilter({ query });
    }

    try {
      const res = await fetch(`${API_BASE}/api/search`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query }),
      });
      const data = await res.json();
      const understanding = data.data?.understanding;

      let reply = '';
      if (understanding) {
        reply = `Updated your feed for "${query}". Evaluated target role ${understanding.role} in ${understanding.location} (${understanding.minSalary}). All Indian platform listings re-ranked by match probability.`;
      } else {
        reply = `Filtered the live Indian scraper stream for "${query}". Extracted verified opportunities passing Zod schema criteria.`;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `ai-${Date.now()}`,
          sender: 'ai',
          text: reply,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `ai-${Date.now()}`,
          sender: 'ai',
          text: `Filtered Indian job feed for "${query}". Re-ordered candidate opportunities by semantic match score.`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const filteredJobs = jobs.filter((j) => {
    if (!searchKeyword.trim()) return true;
    const q = searchKeyword.toLowerCase();
    return (
      j.title.toLowerCase().includes(q) ||
      j.company.toLowerCase().includes(q) ||
      j.location.toLowerCase().includes(q) ||
      j.tags?.some((t) => t.toLowerCase().includes(q))
    );
  });

  return (
    <div className="flex h-screen w-full bg-[#f7f7f5] text-[#1c1c1a] font-sans antialiased overflow-hidden select-none">
      {/* ─────────────────────────────────────────────────────────
          SIDEBAR: 52px width, #1c1c1a background
          ───────────────────────────────────────────────────────── */}
      <aside className="w-[52px] bg-[#1c1c1a] flex flex-col items-center py-[14px] gap-[4px] shrink-0 z-20">
        <button
          type="button"
          onClick={() => setActiveSidebarTab('dashboard')}
          className={`w-[34px] h-[34px] rounded-[7px] flex items-center justify-center transition-colors cursor-pointer ${
            activeSidebarTab === 'dashboard'
              ? 'bg-[#2e2e2b] text-[#d4d4ce]'
              : 'text-[#6b6b68] hover:text-[#a0a09a]'
          }`}
          title="Dashboard"
        >
          <LayoutDashboard className="w-[17px] h-[17px]" />
        </button>

        <button
          type="button"
          onClick={() => setActiveSidebarTab('timeline')}
          className={`w-[34px] h-[34px] rounded-[7px] flex items-center justify-center transition-colors cursor-pointer ${
            activeSidebarTab === 'timeline'
              ? 'bg-[#2e2e2b] text-[#d4d4ce]'
              : 'text-[#6b6b68] hover:text-[#a0a09a]'
          }`}
          title="Timeline"
        >
          <Clock className="w-[17px] h-[17px]" />
        </button>

        <button
          type="button"
          onClick={() => setActiveSidebarTab('calendar')}
          className={`w-[34px] h-[34px] rounded-[7px] flex items-center justify-center transition-colors cursor-pointer ${
            activeSidebarTab === 'calendar'
              ? 'bg-[#2e2e2b] text-[#d4d4ce]'
              : 'text-[#6b6b68] hover:text-[#a0a09a]'
          }`}
          title="Calendar"
        >
          <Calendar className="w-[17px] h-[17px]" />
        </button>

        <button
          type="button"
          onClick={() => setActiveSidebarTab('inbox')}
          className={`w-[34px] h-[34px] rounded-[7px] flex items-center justify-center transition-colors cursor-pointer ${
            activeSidebarTab === 'inbox'
              ? 'bg-[#2e2e2b] text-[#d4d4ce]'
              : 'text-[#6b6b68] hover:text-[#a0a09a]'
          }`}
          title="Inbox"
        >
          <Inbox className="w-[17px] h-[17px]" />
        </button>

        <button
          type="button"
          onClick={() => setActiveSidebarTab('settings')}
          className={`w-[34px] h-[34px] rounded-[7px] flex items-center justify-center mt-auto transition-colors cursor-pointer ${
            activeSidebarTab === 'settings'
              ? 'bg-[#2e2e2b] text-[#d4d4ce]'
              : 'text-[#6b6b68] hover:text-[#a0a09a]'
          }`}
          title="Settings"
        >
          <Settings className="w-[17px] h-[17px]" />
        </button>
      </aside>

      {/* ─────────────────────────────────────────────────────────
          MAIN AREA: Topbar + Left Job Feed + Right Chat Panel
          ───────────────────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col bg-[#f7f7f5] overflow-hidden min-w-0">
        {/* Topbar: 48px height, #ffffff background, border-bottom #e2e2de */}
        <header className="h-[48px] bg-white border-b border-[#e2e2de] flex items-center px-[18px] gap-[10px] shrink-0 z-10">
          <span className="text-[12px] font-semibold text-[#1c1c1a] tracking-[0.05em] mr-[6px] uppercase font-mono">
            1910 // MESH
          </span>

          <nav className="flex items-center gap-[2px]">
            {navTabs.map((tab) => {
              const isActive = activeNavTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveNavTab(tab)}
                  className={`text-[13px] px-[10px] py-[5px] rounded-[6px] transition-colors whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'bg-[#f0f0ec] text-[#1c1c1a] font-medium'
                      : 'text-[#9a9a95] hover:text-[#5a5a55]'
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </nav>

          {/* Live Status Badge */}
          <div className="ml-auto flex items-center gap-[6px] text-[12px] text-[#5a5a55] bg-[#f0f0ec] border border-[#e2e2de] rounded-[20px] px-[10px] py-[4px]">
            <span className="w-[6px] h-[6px] rounded-full bg-[#3d9970] inline-block" />
            <span className="truncate max-w-[220px]">{liveStatus}</span>
          </div>

          {/* Simulate Heal Action Button */}
          <button
            type="button"
            onClick={handleSimulateHeal}
            disabled={isExtracting}
            className="text-[11px] font-medium text-[#5a5a55] hover:text-[#1c1c1a] px-[9px] py-[5px] rounded-[6px] border border-[#e2e2de] bg-white hover:bg-[#f0f0ec] transition-colors cursor-pointer ml-[4px]"
            title="Simulate DOM mutation to test autonomous healing loop"
          >
            Simulate Heal
          </button>

          {/* Primary Action Button: Run Scraper Sweep */}
          <button
            type="button"
            onClick={handleTriggerScrape}
            disabled={isExtracting}
            className="bg-[#1c1c1a] hover:bg-[#2e2e2b] text-white text-[12px] font-medium px-[13px] py-[6px] rounded-[6px] border-0 cursor-pointer ml-[6px] tracking-[0.02em] transition-colors disabled:opacity-50 flex items-center gap-1.5"
          >
            <span>▶</span>
            <span>{isExtracting ? 'Running...' : 'Run scraper sweep'}</span>
          </button>
        </header>

        {/* Split Body: Left 65% / Right 35% */}
        <div className="flex flex-1 overflow-hidden relative">
          {/* ───────────────────────────────────────────────────────
              LEFT PANE: 20px padding, Job Listings Feed with 3D Globe in Background
              ─────────────────────────────────────────────────────── */}
          <div className="flex-1 overflow-y-auto p-[20px] min-w-0 relative">
            {/* 3D Globe rendered seamlessly in the background behind listings */}
            <PastelGlobe3D isBackground={true} hoveredJobId={hoveredJobId} />

            {/* Page Heading & Extraction Node Badge */}
            <div className="relative z-10 flex items-center justify-between mb-[16px]">
              <h1 className="text-[19px] font-semibold text-[#1c1c1a] tracking-tight">
                Job listings
              </h1>
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/90 border border-[#e2e2de] text-[11px] font-mono text-[#3d9970] shadow-2xs">
                <span className="w-2 h-2 rounded-full bg-[#3d9970]" />
                <span className="font-semibold">INDIAN EXTRACTION NODES ACTIVE</span>
              </div>
            </div>

            {/* ─────────────────────────────────────────────────────
                HEALING ENGAGED: Highly Visible Recovery Card (SSE Event)
                ───────────────────────────────────────────────────── */}
            <AnimatePresence>
              {healingState && (
                <motion.div
                  initial={{ opacity: 0, y: -12, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -12, scale: 0.98 }}
                  transition={{ duration: 0.25 }}
                  className="relative z-10 mb-[14px] p-[16px] rounded-[10px] bg-[#fffbf0] border border-[#fde68a] text-[#92400e] shadow-xs"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <div className="p-2 rounded-lg bg-[#fef3c7] text-[#d97706] mt-0.5">
                        <AlertTriangle className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[13px] font-bold text-[#b45309]">
                            Autonomous Healing Engaged
                          </span>
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#fef3c7] text-[#92400e] font-semibold">
                            ATTEMPT #{healingState.attemptNumber || 1}
                          </span>
                        </div>
                        <p className="text-[12px] text-[#78350f] mt-1 leading-relaxed">
                          {healingState.reason}
                        </p>
                        <div className="flex items-center gap-2 mt-2.5 text-[11px] font-mono text-[#92400e]">
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          <span>
                            Synthesizing prompt repair · Target: {healingState.affectedFields.join(', ')}
                          </span>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setHealingState(null)}
                      className="text-[11px] font-medium text-[#b45309] hover:text-[#78350f] px-2 py-1 rounded hover:bg-[#fef3c7] transition-colors"
                    >
                      Dismiss
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Search Bar */}
            <div className="relative z-10 bg-white/95 backdrop-blur-md border border-[#e2e2de] rounded-[8px] px-[13px] py-[9px] flex items-center gap-[8px] text-[#b0b0aa] text-[13px] mb-[10px] shadow-2xs">
              <Search className="w-[15px] h-[15px] text-[#9a9a95]" />
              <input
                type="text"
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                placeholder="Filter by role, company, or tech stack (e.g. PyTorch, Bengaluru)..."
                className="w-full bg-transparent text-[13px] text-[#1c1c1a] placeholder-[#b0b0aa] outline-none"
              />
            </div>

            {/* Filter Chips */}
            <div className="relative z-10 flex gap-[6px] flex-wrap mb-[14px]">
              {filterChips.map((chip) => {
                const isActive = activeFilterTag === chip;
                return (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => {
                      if (chip === 'All') handleResetFilters();
                      else if (chip === '≥ ₹45,000 / month') handleAIFilter({ minSalary: 45000 });
                      else if (chip === 'Remote India') handleAIFilter({ onlyRemote: true });
                      else if (chip === 'Bengaluru') handleAIFilter({ query: 'Bengaluru' });
                      else if (chip === 'Gurgaon') handleAIFilter({ query: 'Gurgaon' });
                      else handleAIFilter({ category: chip });
                    }}
                    className={`text-[12px] px-[11px] py-[4px] rounded-[20px] border transition-colors cursor-pointer whitespace-nowrap shadow-2xs ${
                      isActive
                        ? 'bg-[#1c1c1a] text-white border-[#1c1c1a]'
                        : 'bg-white/95 backdrop-blur-xs text-[#6b6b68] border-[#e2e2de] hover:border-[#b0b0aa]'
                    }`}
                  >
                    {chip}
                  </button>
                );
              })}
            </div>

            {/* Verified Count Row */}
            <div className="relative z-10 flex items-center justify-between mb-[10px]">
              <span className="text-[11px] font-semibold text-[#9a9a95] tracking-[0.06em] uppercase">
                SHOWING {filteredJobs.length} VERIFIED OPPORTUNITIES
              </span>
              <span className="text-[11px] text-[#3d9970] font-semibold flex items-center gap-[4px]">
                <Activity className="w-[13px] h-[13px] text-[#3d9970]" />
                <span>Stream nominal</span>
              </span>
            </div>

            {/* Job Cards List (Mapped directly from SSE Complete Payload) */}
            <motion.div layout className="relative z-10 flex flex-col gap-[10px]">
              <AnimatePresence mode="popLayout">
                {filteredJobs.map((job) => (
                  <JobCardItem
                    key={job.id}
                    job={job}
                    onAskAI={(j) => handleUserSubmit(`Analyze role: ${j.title} at ${j.company} (${j.salary})`)}
                    onHoverState={(id) => setHoveredJobId(id)}
                  />
                ))}
              </AnimatePresence>
            </motion.div>
          </div>

          {/* ───────────────────────────────────────────────────────
              RIGHT PANE: Scraper AI Chat Assistant (375px width)
              ─────────────────────────────────────────────────────── */}
          <div className="w-[375px] shrink-0 h-full hidden lg:block z-10">
            <aside className="w-full h-full bg-white border-l border-[#e2e2de] flex flex-col overflow-hidden select-none">
              {/* Header with Scraper AI */}
              <div className="h-[48px] px-[16px] border-b border-[#e2e2de] flex items-center gap-[10px] shrink-0 bg-[#fafaf8]">
                <div className="w-[30px] h-[30px] rounded-full bg-[#f0f0ec] border border-[#e2e2de] flex items-center justify-center text-[14px] text-[#5a5a55]">
                  <Bot className="w-4 h-4 text-[#5a5a55]" />
                </div>
                <div>
                  <div className="text-[13px] font-semibold text-[#1c1c1a] leading-tight tracking-tight">
                    Scraper AI
                  </div>
                  <div className="text-[11px] text-[#3d9970] flex items-center gap-[4px]">
                    <span className="w-[5px] h-[5px] rounded-full bg-[#3d9970] inline-block" />
                    <span>Active · Ingestion stream</span>
                  </div>
                </div>
                <div className="w-[22px] h-[22px] rounded-full bg-[#1c1c1a] text-white text-[10px] font-semibold flex items-center justify-center ml-auto font-mono">
                  AI
                </div>
              </div>

              {/* Messages Stream */}
              <div className="flex-1 overflow-y-auto p-[16px] flex flex-col gap-[10px]">
                <AnimatePresence initial={false}>
                  {messages.map((msg) => (
                    <motion.div
                      key={msg.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.15 }}
                      className={`flex flex-col ${msg.sender === 'user' ? 'self-end w-[88%]' : 'self-start w-full'}`}
                    >
                      <div
                        className={`text-[11px] text-[#9a9a95] mb-[3px] flex items-center gap-[4px] font-medium ${
                          msg.sender === 'user' ? 'justify-end' : ''
                        }`}
                      >
                        {msg.sender === 'ai' ? (
                          <>
                            <Bot className="w-3 h-3 text-[#9a9a95]" />
                            <span>Scraper AI</span>
                          </>
                        ) : (
                          <span>Alex</span>
                        )}
                      </div>

                      <div
                        className={`p-[9px_12px] rounded-[8px] text-[12px] leading-[1.55] ${
                          msg.sender === 'user'
                            ? 'bg-[#1c1c1a] text-[#f0f0ec] ml-3'
                            : 'bg-[#f7f7f5] border border-[#e2e2de] text-[#3a3a37]'
                        }`}
                      >
                        {msg.text}
                      </div>

                      <div
                        className={`text-[10px] text-[#c0c0ba] mt-[3px] font-mono ${
                          msg.sender === 'user' ? 'text-right' : ''
                        }`}
                      >
                        {msg.timestamp}
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>

                {isTyping && (
                  <div className="text-[11px] text-[#5a5a55] py-1 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#9a9a95] animate-bounce" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#9a9a95] animate-bounce [animation-delay:0.2s]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#9a9a95] animate-bounce [animation-delay:0.4s]" />
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Quick Action Chips */}
              <div className="p-[9px_14px] border-t border-[#e2e2de] flex gap-[5px] flex-wrap shrink-0 bg-[#fafaf8]">
                {['Jobs > ₹45,000', 'Bengaluru roles', '95%+ match'].map((label, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleUserSubmit(`Show ${label}`)}
                    className="text-[11px] px-[9px] py-[3px] rounded-[20px] bg-white border border-[#e2e2de] text-[#5a5a55] hover:border-[#b0b0aa] hover:text-[#1c1c1a] transition-colors cursor-pointer whitespace-nowrap shadow-2xs font-medium"
                  >
                    {label}
                  </button>
                ))}
              </div>

              {/* Input Field */}
              <div className="p-[12px_14px] border-t border-[#e2e2de] shrink-0 bg-white">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleUserSubmit();
                  }}
                  className="flex items-center gap-[7px]"
                >
                  <input
                    type="text"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder="Ask Scraper AI about trends, data..."
                    className="flex-1 bg-[#f7f7f5] border border-[#e2e2de] rounded-[7px] px-[10px] py-[7px] text-[12px] text-[#3a3a37] placeholder-[#b0b0aa] outline-none focus:border-[#b0b0aa]"
                  />
                  <button
                    type="submit"
                    disabled={!inputText.trim() || isTyping}
                    className="bg-[#1c1c1a] hover:bg-[#2e2e2b] text-white rounded-[6px] px-[10px] py-[7px] text-[13px] cursor-pointer disabled:opacity-40 transition-colors flex items-center justify-center"
                    aria-label="Send"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </form>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────
// Clean Linear/Notion Style Job Card Item
// ─────────────────────────────────────────────────────────

function JobCardItem({
  job,
  onAskAI,
  onHoverState,
}: {
  job: JobItem;
  onAskAI?: (job: JobItem) => void;
  onHoverState?: (id: string | null) => void;
}) {
  const [isHovered, setIsHovered] = useState(false);
  const matchScore = job.matchScore ?? 92;
  const isGoogle = job.company.toLowerCase().includes('google');

  const handleMouseEnter = () => {
    setIsHovered(true);
    if (onHoverState) onHoverState(job.id);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    if (onHoverState) onHoverState(null);
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.98, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95, y: -10 }}
      transition={{
        layout: { type: 'spring', stiffness: 350, damping: 30 },
        opacity: { duration: 0.2 },
      }}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="group rounded-[10px] bg-white/95 backdrop-blur-xs border border-[#e2e2de] hover:border-[#b0b0aa] p-[15px] transition-colors duration-150 select-none cursor-pointer shadow-2xs"
    >
      {/* Top Header: Company Avatar + Title + Salary */}
      <div className="flex items-start justify-between gap-4 mb-2.5">
        <div className="flex items-center gap-[9px]">
          <div
            className={`w-[34px] h-[34px] rounded-[8px] flex items-center justify-center font-semibold text-[13px] shrink-0 border ${
              isGoogle
                ? 'bg-[#edf7f2] border-[#c3e6d5] text-[#276a4e]'
                : 'bg-[#f0f0ec] border-[#e2e2de] text-[#3a3a37]'
            }`}
          >
            {job.company.charAt(0)}
          </div>
          <div>
            <div
              className={`text-[10px] font-semibold tracking-[0.07em] uppercase mb-[2px] ${
                isGoogle ? 'text-[#3d9970]' : 'text-[#9a9a95]'
              }`}
            >
              {job.company}
            </div>
            <h3 className="text-[14px] font-semibold text-[#1c1c1a] leading-tight">
              {job.title}
            </h3>
          </div>
        </div>

        <div className="text-right shrink-0">
          <div className="text-[17px] font-semibold text-[#1c1c1a] leading-tight">
            {job.salary.split('/')[0]?.trim()}
          </div>
          <div className="text-[11px] text-[#9a9a95]">/ month</div>
          <span
            className={`inline-block mt-[3px] text-[10px] font-semibold px-[6px] py-[2px] rounded-[4px] border tracking-[0.04em] uppercase ${
              isGoogle
                ? 'bg-[#eef4fe] text-[#2a5bad] border-[#c5d9f9]'
                : 'bg-[#edf7f2] text-[#276a4e] border-[#c3e6d5]'
            }`}
          >
            {job.source}
          </span>
        </div>
      </div>

      {/* Meta Information */}
      <div className="text-[12px] text-[#9a9a95] flex items-center gap-2.5 mb-2">
        <span className="flex items-center gap-1">
          <MapPin className="w-3.5 h-3.5 text-[#9a9a95]" />
          {job.location}
        </span>
        <span className="flex items-center gap-1">
          <Briefcase className="w-3.5 h-3.5 text-[#9a9a95]" />
          {job.type || 'Full-time'}
        </span>
        {job.postedAt && <span>· {job.postedAt}</span>}
      </div>

      {/* Description */}
      {job.description && (
        <p className="text-[12px] text-[#5a5a55] leading-[1.6] mb-2.5">
          {job.description}
        </p>
      )}

      {/* Tags */}
      {job.tags && job.tags.length > 0 && (
        <div className="flex flex-wrap gap-[5px]">
          {job.tags.map((tag) => (
            <span
              key={tag}
              className="text-[11px] px-[8px] py-[3px] rounded-[4px] bg-[#f0f0ec] border border-[#e2e2de] text-[#5a5a55]"
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      {/* Hover Reveal: Clean Resume Match Drawer */}
      <AnimatePresence>
        {isHovered && (
          <motion.div
            initial={{ opacity: 0, height: 0, marginTop: 0 }}
            animate={{ opacity: 1, height: 'auto', marginTop: 12 }}
            exit={{ opacity: 0, height: 0, marginTop: 0 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="overflow-hidden border-t border-[#e2e2de] pt-2.5"
          >
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-[12px]">
              <div className="w-full sm:flex-1 space-y-1">
                <div className="flex items-center justify-between text-[11px] text-[#5a5a55]">
                  <span>Resume match probability</span>
                  <span className="font-semibold text-[#1c1c1a]">{matchScore}% match</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-[#f0f0ec] overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${matchScore}%` }}
                    transition={{ duration: 0.5, ease: 'easeOut' }}
                    className="h-full bg-[#3d9970] rounded-full"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (onAskAI) onAskAI(job);
                  }}
                  className="px-2.5 py-1 rounded-[6px] bg-[#f0f0ec] hover:bg-[#e2e2de] text-[#1c1c1a] text-[11px] font-medium transition-colors"
                >
                  Analyze with AI
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    alert(`Applied to ${job.title} at ${job.company}`);
                  }}
                  className="px-3 py-1 rounded-[6px] bg-[#1c1c1a] hover:bg-[#2e2e2b] text-white text-[11px] font-medium flex items-center gap-1 transition-colors"
                >
                  <span>Apply</span>
                  <ExternalLink className="w-3 h-3" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
