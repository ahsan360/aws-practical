'use client';

import React from 'react';
import { ClipboardList, SearchX } from 'lucide-react';

interface EmptyStateProps {
  isSearchingOrFiltering: boolean;
  onClearFilters: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  isSearchingOrFiltering,
  onClearFilters,
}) => {
  return (
    <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center">
      <div className="w-14 h-14 mx-auto mb-4 bg-slate-100 text-slate-400 rounded-2xl flex items-center justify-center">
        {isSearchingOrFiltering ? (
          <SearchX className="w-7 h-7" />
        ) : (
          <ClipboardList className="w-7 h-7" />
        )}
      </div>

      <h3 className="text-base font-bold text-slate-800 mb-1">
        {isSearchingOrFiltering ? 'No tasks found' : 'No tasks yet'}
      </h3>

      <p className="text-xs text-slate-500 max-w-sm mx-auto mb-5">
        {isSearchingOrFiltering
          ? 'We could not find any tasks matching your current search or filter criteria.'
          : 'Your to-do list is clean! Use the form above to create your first task.'}
      </p>

      {isSearchingOrFiltering && (
        <button
          onClick={onClearFilters}
          className="inline-flex items-center px-4 py-2 text-xs font-semibold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-xl transition-colors"
        >
          Reset Filters & Search
        </button>
      )}
    </div>
  );
};
