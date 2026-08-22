'use client';

import React from 'react';
import { AIAgentStudio } from './AIAgentStudio';
import { JobListing } from './JobCard';

interface AIChatSidebarProps {
  initialJobContext?: JobListing | null;
  onSelectSuggestedJob?: (job: Partial<JobListing>) => void;
  onFilterChange?: (query: string) => void;
}

export function AIChatSidebar({
  initialJobContext,
  onSelectSuggestedJob,
  onFilterChange,
}: AIChatSidebarProps) {
  return (
    <div className="sticky top-28 w-full select-none">
      <AIAgentStudio
        initialJobContext={initialJobContext}
        onSelectSuggestedJob={onSelectSuggestedJob}
        onFilterChange={onFilterChange}
        isCompact={true}
      />
    </div>
  );
}
