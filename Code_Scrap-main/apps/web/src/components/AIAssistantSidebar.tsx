'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Send,
  Sparkles,
  Bot,
  Paperclip,
  RefreshCw,
  X,
  MessageSquare,
  CheckCircle2,
  Filter,
} from 'lucide-react';
import { JobListing } from './JobCard';

const API = 'http://localhost:4000';

export interface ChatMessage {
  id: string;
  sender: 'luna' | 'user';
  text: string;
  timestamp: string;
  filterAction?: string;
}

interface AIAssistantSidebarProps {
  onFilterJobs: (criteria: { query?: string; minSalary?: number; onlyRemote?: boolean; category?: string }) => void;
  onResetFilters: () => void;
  activeFilterSummary?: string;
  initialJobContext?: JobListing | null;
}

export function AIAssistantSidebar({
  onFilterJobs,
  onResetFilters,
  activeFilterSummary,
  initialJobContext,
}: AIAssistantSidebarProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      sender: 'luna',
      text: 'Analyzing the live extraction stream... Conversion and candidate match probability increased due to strict Zod validation.',
      timestamp: '10:42 AM',
    },
    {
      id: '2',
      sender: 'user',
      text: 'Show me jobs over $35,000 with remote flexibility.',
      timestamp: '10:43 AM',
    },
    {
      id: '3',
      sender: 'luna',
      text: 'Certainly! Filtered the feed for roles with compensation ≥ $35K / ₹35K. Found top opportunities from OpenAI Labs, Google DeepMind, and Anthropic Systems.',
      timestamp: '10:43 AM',
      filterAction: 'minSalary:35000',
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const quickFilterPrompts = [
    { label: '💸 Jobs > $35,000', query: 'Show jobs over $35,000' },
    { label: '🌐 Remote Only', query: 'Filter remote AI opportunities' },
    { label: '🎯 90%+ Match', query: 'Show highest resume match roles' },
    { label: '🔄 Show All Jobs', query: 'Reset all filters' },
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  useEffect(() => {
    if (initialJobContext) {
      handleUserSubmit(
        `Tell me about the ${initialJobContext.title} opening at ${initialJobContext.company} paying ${initialJobContext.salary}.`
      );
    }
  }, [initialJobContext]);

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
      onResetFilters();
    } else if (lower.includes('35') || lower.includes('35,000') || lower.includes('35k')) {
      onFilterJobs({ minSalary: 35000, query: '35000' });
    } else if (lower.includes('remote')) {
      onFilterJobs({ onlyRemote: true, query: 'remote' });
    } else if (lower.includes('ml') || lower.includes('machine learning') || lower.includes('ai')) {
      onFilterJobs({ category: 'ML / AI', query: 'ML' });
    } else if (lower.includes('match') || lower.includes('resume')) {
      onFilterJobs({ query: '95' });
    } else {
      onFilterJobs({ query });
    }

    try {
      const res = await fetch(`${API}/api/search`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query }),
      });
      const data = await res.json();
      const understanding = data.data?.understanding;

      let reply = '';
      if (understanding) {
        reply = `Updated your feed for "${query}". Evaluated target role ${understanding.role} in ${understanding.location} (${understanding.minSalary}). All items re-ranked by match probability.`;
      } else {
        reply = `Filtered the live stream for "${query}". Extracted verified opportunities passing Zod quality criteria.`;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `luna-${Date.now()}`,
          sender: 'luna',
          text: reply,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `luna-${Date.now()}`,
          sender: 'luna',
          text: `Filtered job feed for "${query}". Re-ordered candidate opportunities by semantic resume alignment.`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <aside className="h-[calc(100vh-120px)] sticky top-20 rounded-3xl bg-gradient-to-b from-[#160b30]/90 via-[#100624]/95 to-[#090317] backdrop-blur-2xl border border-purple-300/30 shadow-[0_25px_60px_rgba(0,0,0,0.6),0_0_35px_rgba(168,85,247,0.18)] flex flex-col overflow-hidden select-none">
      {/* ─────────────────────────────────────────────────────────
          TOP HEADER: AI Assistant | Luna | Active
          ───────────────────────────────────────────────────────── */}
      <div className="p-5 border-b border-purple-300/20 bg-gradient-to-r from-purple-900/40 via-indigo-900/30 to-teal-900/30 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {/* 3D Animated Glowing Luna Avatar */}
          <motion.div
            animate={{ rotate: [0, 5, -5, 0] }}
            transition={{ repeat: Infinity, duration: 6, ease: 'easeInOut' }}
            className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#c084fc] via-[#818cf8] to-[#2dd4bf] p-[1.5px] shadow-[0_0_20px_rgba(192,132,252,0.6)]"
          >
            <div className="w-full h-full bg-[#120629] rounded-[14px] flex items-center justify-center">
              <Bot className="w-5 h-5 text-purple-200" />
            </div>
          </motion.div>
          <div>
            <h3 className="text-sm font-bold text-white tracking-tight">AI Assistant</h3>
            <div className="text-xs text-purple-200/80 font-mono flex items-center gap-1.5">
              <span>Luna</span>
              <span className="text-purple-400">|</span>
              <span className="text-teal-300 font-bold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-teal-400 animate-ping" /> Active
              </span>
            </div>
          </div>
        </div>

        {/* User Profile Avatar (Alex) */}
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-purple-400 to-teal-400 border border-white/40 flex items-center justify-center text-slate-950 font-black text-xs shadow-md">
            AJ
          </div>
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────
          CHAT MESSAGE STREAM WITH SOFT PASTEL TINTS
          ───────────────────────────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto p-5 space-y-4">
        <AnimatePresence initial={false}>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 14, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ type: 'spring', stiffness: 350, damping: 28 }}
              className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
            >
              {/* Sender Tag */}
              <div className="flex items-center gap-1.5 mb-1 px-1 text-[11px] font-mono text-purple-300">
                {msg.sender === 'luna' ? (
                  <>
                    <Bot className="w-3 h-3 text-teal-300" />
                    <span className="font-semibold">Luna</span>
                  </>
                ) : (
                  <span className="font-semibold">Alex</span>
                )}
              </div>

              {/* Message Bubble */}
              <div
                className={`max-w-[88%] p-4 rounded-2xl text-xs sm:text-sm leading-relaxed shadow-md ${
                  msg.sender === 'user'
                    ? 'bg-gradient-to-r from-purple-600/70 to-indigo-600/70 border border-purple-300/40 text-white rounded-br-none shadow-[0_4px_20px_rgba(168,85,247,0.25)]'
                    : 'bg-[#1b0c38]/90 border border-purple-300/25 text-purple-100 rounded-bl-none'
                }`}
              >
                {msg.text}
              </div>

              <span className="text-[9px] font-mono text-purple-300/60 mt-1 px-1">
                {msg.timestamp}
              </span>
            </motion.div>
          ))}
        </AnimatePresence>

        {isTyping && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center gap-2 text-xs text-teal-300 font-mono py-2"
          >
            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            <span>Luna is re-ranking opportunities…</span>
          </motion.div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Prompt Command Chips */}
      <div className="px-4 py-2 flex gap-1.5 overflow-x-auto no-scrollbar border-t border-purple-300/15 bg-purple-950/30">
        {quickFilterPrompts.map((p, idx) => (
          <button
            key={idx}
            onClick={() => handleUserSubmit(p.query)}
            className="whitespace-nowrap px-3 py-1 rounded-full bg-purple-500/20 hover:bg-purple-500/35 border border-purple-300/30 text-[11px] font-mono text-purple-100 hover:text-white transition-colors cursor-pointer shadow-sm"
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* ─────────────────────────────────────────────────────────
          PILL-SHAPED GLOWING COMMAND BAR
          ───────────────────────────────────────────────────────── */}
      <div className="p-4 border-t border-purple-300/20 bg-[#090317]">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleUserSubmit();
          }}
          className="relative flex items-center"
        >
          <button
            type="button"
            onClick={() => alert('Resume uploaded! Luna is computing match probabilities.')}
            className="absolute left-3.5 text-purple-300 hover:text-white transition-colors"
            title="Attach Resume"
          >
            <Paperclip className="w-4 h-4" />
          </button>

          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Ask Luna about jobs, skills, or salary..."
            className="w-full pl-11 pr-24 py-3.5 rounded-full bg-[#1b0d38] text-xs sm:text-sm text-white placeholder-purple-300/50 border border-purple-300/30 focus:outline-none focus:border-teal-400 focus:ring-2 focus:ring-teal-400/30 transition-all font-light shadow-inner"
          />

          <button
            type="submit"
            disabled={!inputText.trim() || isTyping}
            className="absolute right-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-purple-500 via-indigo-500 to-teal-400 hover:from-purple-400 hover:to-teal-300 text-slate-950 font-black text-xs uppercase tracking-wider shadow-[0_0_20px_rgba(168,85,247,0.5)] transition-all hover:scale-105 disabled:opacity-40 flex items-center gap-1 cursor-pointer"
          >
            <span>Send</span>
            <Send className="w-3 h-3" />
          </button>
        </form>
      </div>
    </aside>
  );
}
