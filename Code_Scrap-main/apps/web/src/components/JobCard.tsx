'use client';

import React from 'react';
import { motion } from 'framer-motion';
import {
  MapPin,
  Building2,
  Sparkles,
  ExternalLink,
  Bookmark,
  MessageSquare,
  Briefcase,
} from 'lucide-react';

export interface JobListing {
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

interface JobCardProps {
  job: JobListing;
  index: number;
  onAskAgent?: (job: JobListing) => void;
  onBookmark?: (jobId: string) => void;
}

export function JobCard({ job, index, onAskAgent, onBookmark }: JobCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.5,
        delay: Math.min(index * 0.08, 0.6),
        ease: [0.16, 1, 0.3, 1],
      }}
      whileHover={{
        y: -5,
        transition: { duration: 0.25, ease: 'easeOut' },
      }}
      className="group relative rounded-3xl p-6 bg-gradient-to-br from-[#16092e]/85 via-[#100624]/90 to-[#0a0318]/95 backdrop-blur-2xl border border-purple-400/25 transition-all duration-300 hover:border-purple-400/70 hover:shadow-[0_20px_50px_-10px_rgba(168,85,247,0.45),0_0_25px_rgba(45,212,191,0.2)] select-none"
    >
      {/* Top Header: Company + Source Badge + Bookmark */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3.5">
          {/* Radiant Company Avatar */}
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-500/40 via-indigo-500/30 to-teal-500/30 border border-purple-300/40 flex items-center justify-center text-white font-extrabold text-lg shadow-[0_0_20px_rgba(168,85,247,0.35)]">
            {job.company.charAt(0)}
          </div>
          <div>
            <h4 className="text-xs font-bold text-purple-300 uppercase tracking-wider flex items-center gap-1.5 font-mono">
              <Building2 className="w-3.5 h-3.5 text-teal-400" />
              {job.company}
            </h4>
            <h3 className="text-lg sm:text-xl font-bold text-white tracking-tight mt-0.5 group-hover:text-purple-200 transition-colors drop-shadow-sm">
              {job.title}
            </h3>
          </div>
        </div>

        {/* Match Score Badge & Bookmark */}
        <div className="flex items-center gap-2">
          {job.matchScore && (
            <div className="hidden sm:flex items-center gap-1 px-3 py-1 rounded-full bg-teal-500/20 border border-teal-400/40 text-teal-200 text-xs font-mono shadow-[0_0_15px_rgba(45,212,191,0.25)]">
              <Sparkles className="w-3 h-3 text-teal-300" />
              <span className="font-bold">{job.matchScore}% Match</span>
            </div>
          )}
          <button
            onClick={() => onBookmark && onBookmark(job.id)}
            className="p-2 rounded-xl bg-purple-500/15 hover:bg-purple-500/30 text-purple-300 hover:text-white transition-colors border border-purple-400/20"
            title="Save Job"
          >
            <Bookmark className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Meta Pills: Location, Type, Source */}
      <div className="flex flex-wrap items-center gap-2 mt-4 text-xs">
        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-purple-950/60 border border-purple-400/20 text-purple-200">
          <MapPin className="w-3.5 h-3.5 text-purple-400" />
          {job.location}
        </span>
        {job.type && (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-purple-950/60 border border-purple-400/20 text-purple-200">
            <Briefcase className="w-3.5 h-3.5 text-indigo-400" />
            {job.type}
          </span>
        )}
        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-teal-500/15 border border-teal-400/30 text-teal-200 font-mono text-[11px] font-semibold">
          {job.source}
        </span>
      </div>

      {/* Description Snippet */}
      {job.description && (
        <p className="mt-3.5 text-xs sm:text-sm text-purple-100/85 font-light line-clamp-2 leading-relaxed">
          {job.description}
        </p>
      )}

      {/* Tags */}
      {job.tags && job.tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-3.5">
          {job.tags.map((tag) => (
            <span
              key={tag}
              className="px-2.5 py-0.5 rounded-lg bg-purple-500/15 border border-purple-400/30 text-[11px] font-mono text-purple-200 shadow-sm"
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      {/* Bottom Footer: High-Contrast Salary & Actions */}
      <div className="mt-5 pt-4 border-t border-purple-400/20 flex items-center justify-between gap-4">
        <div>
          <div className="text-[10px] font-mono uppercase tracking-wider text-purple-300/80 font-semibold">
            COMPENSATION
          </div>
          <div className="text-base sm:text-lg font-black text-white tracking-tight drop-shadow">
            {job.salary || 'Competitive / Disclosed'}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Ask AI Agent Button */}
          <button
            onClick={() => onAskAgent && onAskAgent(job)}
            className="px-4 py-2 rounded-full bg-purple-500/20 hover:bg-purple-500/35 border border-purple-400/40 text-purple-100 text-xs font-bold tracking-wide flex items-center gap-1.5 transition-all hover:scale-105 shadow-[0_0_20px_rgba(168,85,247,0.3)] cursor-pointer"
          >
            <MessageSquare className="w-3.5 h-3.5 text-purple-300" />
            <span className="hidden sm:inline">Ask AI</span>
          </button>

          {/* Apply Button with Luminous Gradient */}
          <button className="px-5 py-2 rounded-full bg-gradient-to-r from-purple-600 via-indigo-600 to-teal-500 hover:from-purple-500 hover:to-teal-400 text-white text-xs font-bold uppercase tracking-wider shadow-[0_0_25px_rgba(147,51,234,0.5)] transition-all hover:scale-105 flex items-center gap-1.5 cursor-pointer">
            <span>Apply</span>
            <ExternalLink className="w-3 h-3" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
