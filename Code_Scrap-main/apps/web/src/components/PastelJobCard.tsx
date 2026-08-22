'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Briefcase, ExternalLink, ChevronRight } from 'lucide-react';
import { JobListing } from './JobCard';

interface PastelJobCardProps {
  job: JobListing;
  onAskAI?: (job: JobListing) => void;
  onHoverState?: (jobId: string | null) => void;
}

export function PastelJobCard({ job, onAskAI, onHoverState }: PastelJobCardProps) {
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
      className={`group rounded-[10px] bg-white border border-[#e2e2de] hover:border-[#b0b0aa] p-[15px] transition-colors duration-150 select-none cursor-pointer`}
    >
      {/* Top Header: Company Avatar + Title + Salary */}
      <div className="flex items-start justify-between gap-4 mb-2.5">
        <div className="flex items-center gap-[9px]">
          {/* Avatar */}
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

      {/* Hover Reveal: Clean Minimalist Resume Match */}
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
