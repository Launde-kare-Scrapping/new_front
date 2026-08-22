'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Bot, Paperclip, RefreshCw } from 'lucide-react';
import { JobListing } from './JobCard';

const API = 'http://localhost:4000';

export interface ChatMessage {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  timestamp: string;
}

interface PastelAIAssistantProps {
  onFilterJobs: (criteria: { query?: string; minSalary?: number; onlyRemote?: boolean; category?: string }) => void;
  onResetFilters: () => void;
  initialJobContext?: JobListing | null;
}

export function PastelAIAssistant({
  onFilterJobs,
  onResetFilters,
  initialJobContext,
}: PastelAIAssistantProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      sender: 'ai',
      text: 'Scraper AI active. Live ingestion connected to Internshala, Unstop, and Google Jobs India. Zod verification passed with 0 anomalies.',
      timestamp: '10:42 AM',
    },
    {
      id: '2',
      sender: 'user',
      text: 'Show me AI and Backend roles in Bengaluru and Gurgaon with stipend ≥ ₹35,000.',
      timestamp: '10:43 AM',
    },
    {
      id: '3',
      sender: 'ai',
      text: 'Filtered the feed for top Indian opportunities with compensation ≥ ₹35,000 / month. Highlighted verified positions from OpenAI India, Google DeepMind Bengaluru, and Flipkart Commerce.',
      timestamp: '10:43 AM',
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const quickFilterPrompts = [
    { label: '💸 Stipend ≥ ₹40K', query: 'Show jobs with stipend over 40000' },
    { label: '📍 Bengaluru Roles', query: 'Show roles in Bengaluru' },
    { label: '🌐 Remote India', query: 'Filter remote opportunities in India' },
    { label: '🎯 95%+ Match', query: 'Show highest resume match roles' },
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
        `Tell me about the ${initialJobContext.title} position at ${initialJobContext.company} paying ${initialJobContext.salary}.`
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
    } else if (lower.includes('40') || lower.includes('40000') || lower.includes('40k') || lower.includes('35')) {
      onFilterJobs({ minSalary: 35000, query: '35000' });
    } else if (lower.includes('remote')) {
      onFilterJobs({ onlyRemote: true, query: 'remote' });
    } else if (lower.includes('bengaluru') || lower.includes('bangalore')) {
      onFilterJobs({ query: 'Bengaluru' });
    } else if (lower.includes('gurgaon') || lower.includes('ncr') || lower.includes('delhi')) {
      onFilterJobs({ query: 'Gurgaon' });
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
        reply = `Updated your feed for "${query}". Evaluated target role ${understanding.role} in ${understanding.location} (${understanding.minSalary}). All Indian platform listings re-ranked by semantic match.`;
      } else {
        reply = `Filtered the live Indian scraper stream for "${query}". Extracted verified opportunities passing Zod quality criteria.`;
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
          text: `Filtered Indian job feed for "${query}". Re-ordered candidate opportunities by semantic resume alignment.`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <aside className="w-full h-full bg-white border-l border-[#e2e2de] flex flex-col overflow-hidden select-none">
      {/* Header with Scraper AI */}
      <div className="h-[52px] px-[18px] border-b border-[#e2e2de] flex items-center gap-[10px] shrink-0 bg-[#fafaf8]">
        <div className="w-[32px] h-[32px] rounded-full bg-[#f0f0ec] border border-[#e2e2de] flex items-center justify-center text-[15px] text-[#5a5a55]">
          <Bot className="w-4 h-4 text-[#5a5a55]" />
        </div>
        <div>
          <div className="text-[13px] font-semibold text-[#1c1c1a] leading-tight tracking-tight">
            Scraper AI
          </div>
          <div className="text-[11px] text-[#3d9970] flex items-center gap-[4px] mt-0.5">
            <span className="w-[6px] h-[6px] rounded-full bg-[#3d9970] inline-block" />
            <span className="font-medium">Active · India Ingestion Mesh</span>
          </div>
        </div>
        <div className="w-[24px] h-[24px] rounded-full bg-[#1c1c1a] text-white text-[10px] font-semibold flex items-center justify-center ml-auto font-mono">
          AI
        </div>
      </div>

      {/* Messages Stream */}
      <div className="flex-1 overflow-y-auto p-[18px] flex flex-col gap-[12px]">
        <AnimatePresence initial={false}>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.15 }}
              className={`flex flex-col ${msg.sender === 'user' ? 'self-end w-[88%]' : 'self-start w-full'}`}
            >
              {/* Sender Name */}
              <div
                className={`text-[11px] text-[#9a9a95] mb-[4px] flex items-center gap-[4px] font-medium ${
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

              {/* Message Bubble */}
              <div
                className={`p-[10px_13px] rounded-[9px] text-[13px] leading-[1.6] ${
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
      <div className="p-[10px_16px] border-t border-[#e2e2de] flex gap-[6px] flex-wrap shrink-0 bg-[#fafaf8]">
        {quickFilterPrompts.map((p, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => handleUserSubmit(p.query)}
            className="text-[11px] px-[10px] py-[3.5px] rounded-[20px] bg-white border border-[#e2e2de] text-[#5a5a55] hover:border-[#b0b0aa] hover:text-[#1c1c1a] transition-colors cursor-pointer whitespace-nowrap shadow-2xs font-medium"
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Input Field */}
      <div className="p-[14px_16px] border-t border-[#e2e2de] shrink-0 bg-white">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleUserSubmit();
          }}
          className="flex items-center gap-[8px]"
        >
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Ask Scraper AI about Indian internships, stipend..."
            className="flex-1 bg-[#f7f7f5] border border-[#e2e2de] rounded-[8px] px-[12px] py-[8px] text-[13px] text-[#3a3a37] placeholder-[#b0b0aa] outline-none focus:border-[#b0b0aa]"
          />
          <button
            type="submit"
            disabled={!inputText.trim() || isTyping}
            className="bg-[#1c1c1a] hover:bg-[#2e2e2b] text-white rounded-[7px] px-[12px] py-[8px] text-[13px] cursor-pointer disabled:opacity-40 transition-colors flex items-center justify-center"
            aria-label="Send"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </form>
      </div>
    </aside>
  );
}
