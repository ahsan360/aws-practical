'use client';

import React from 'react';
import { ListTodo, CheckCircle2, Clock } from 'lucide-react';
import { TaskStats as ITaskStats } from '../types/task';

interface TaskStatsProps {
  stats: ITaskStats;
  loading?: boolean;
}

export const TaskStats: React.FC<TaskStatsProps> = ({ stats, loading }) => {
  const completionRate = stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {/* Total Tasks Card */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Tasks</p>
          <p className="text-3xl font-extrabold text-slate-900">
            {loading ? <span className="inline-block w-8 h-8 bg-slate-200 animate-pulse rounded" /> : stats.total}
          </p>
          <p className="text-xs text-slate-400">All registered items</p>
        </div>
        <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center">
          <ListTodo className="w-6 h-6" />
        </div>
      </div>

      {/* Completed Tasks Card */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Completed</p>
          <p className="text-3xl font-extrabold text-emerald-600">
            {loading ? <span className="inline-block w-8 h-8 bg-slate-200 animate-pulse rounded" /> : stats.completed}
          </p>
          <p className="text-xs text-emerald-600/80 font-medium">{completionRate}% completion rate</p>
        </div>
        <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center">
          <CheckCircle2 className="w-6 h-6" />
        </div>
      </div>

      {/* Pending Tasks Card */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Pending</p>
          <p className="text-3xl font-extrabold text-amber-600">
            {loading ? <span className="inline-block w-8 h-8 bg-slate-200 animate-pulse rounded" /> : stats.pending}
          </p>
          <p className="text-xs text-amber-600/80 font-medium">Awaiting action</p>
        </div>
        <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center">
          <Clock className="w-6 h-6" />
        </div>
      </div>
    </div>
  );
};
