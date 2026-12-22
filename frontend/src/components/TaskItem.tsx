'use client';

import React, { useState } from 'react';
import {
  Check,
  RotateCcw,
  Pencil,
  Trash2,
  Calendar,
  Loader2,
} from 'lucide-react';
import { Task } from '../types/task';

interface TaskItemProps {
  task: Task;
  onToggleStatus: (id: number, currentStatus: Task['status']) => Promise<void>;
  onEdit: (task: Task) => void;
  onDelete: (id: number) => Promise<void>;
}

export const TaskItem: React.FC<TaskItemProps> = ({
  task,
  onToggleStatus,
  onEdit,
  onDelete,
}) => {
  const [isToggling, setIsToggling] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const isCompleted = task.status === 'COMPLETED';

  const handleToggle = async () => {
    setIsToggling(true);
    try {
      await onToggleStatus(task.id, task.status);
    } finally {
      setIsToggling(false);
    }
  };

  const handleDelete = async () => {
    if (window.confirm(`Are you sure you want to delete "${task.title}"?`)) {
      setIsDeleting(true);
      try {
        await onDelete(task.id);
      } finally {
        setIsDeleting(false);
      }
    }
  };

  const formatDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return new Intl.DateTimeFormat('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }).format(date);
    } catch {
      return dateStr;
    }
  };

  return (
    <div
      className={`group relative bg-white p-5 rounded-2xl border transition-all duration-200 shadow-sm hover:shadow-md ${
        isCompleted
          ? 'border-emerald-200/80 bg-slate-50/60'
          : 'border-slate-200/80 hover:border-slate-300'
      }`}
    >
      <div className="flex items-start gap-4">
        {/* Toggle Complete/Undo button */}
        <button
          onClick={handleToggle}
          disabled={isToggling || isDeleting}
          className={`flex-shrink-0 mt-0.5 w-6 h-6 rounded-lg border flex items-center justify-center transition-all ${
            isCompleted
              ? 'bg-emerald-600 border-emerald-600 text-white hover:bg-emerald-700'
              : 'border-slate-300 text-transparent hover:border-indigo-600 hover:text-indigo-600'
          } disabled:opacity-50`}
          title={isCompleted ? 'Mark as Pending' : 'Mark as Completed'}
        >
          {isToggling ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin text-current" />
          ) : isCompleted ? (
            <Check className="w-4 h-4 stroke-[2.5]" />
          ) : (
            <Check className="w-4 h-4 stroke-[2.5]" />
          )}
        </button>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            <h3
              className={`text-base font-semibold leading-tight break-words ${
                isCompleted ? 'text-slate-500 line-through' : 'text-slate-900'
              }`}
            >
              {task.title}
            </h3>

            <span
              className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wide uppercase ${
                isCompleted
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-amber-100 text-amber-800'
              }`}
            >
              {task.status}
            </span>
          </div>

          {task.description && (
            <p
              className={`text-sm mb-3 whitespace-pre-wrap break-words ${
                isCompleted ? 'text-slate-400' : 'text-slate-600'
              }`}
            >
              {task.description}
            </p>
          )}

          {/* Timestamps */}
          <div className="flex items-center gap-4 text-xs text-slate-400 font-medium">
            <div className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" />
              <span>Created: {formatDate(task.createdAt)}</span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-1.5 ml-2 flex-shrink-0">
          {/* Quick Complete / Undo button text */}
          <button
            onClick={handleToggle}
            disabled={isToggling || isDeleting}
            className={`p-2 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1 ${
              isCompleted
                ? 'text-amber-700 bg-amber-50 hover:bg-amber-100'
                : 'text-emerald-700 bg-emerald-50 hover:bg-emerald-100'
            }`}
            title={isCompleted ? 'Undo (Mark Pending)' : 'Mark Complete'}
          >
            {isCompleted ? <RotateCcw className="w-3.5 h-3.5" /> : <Check className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{isCompleted ? 'Undo' : 'Complete'}</span>
          </button>

          {/* Edit Button */}
          <button
            onClick={() => onEdit(task)}
            disabled={isDeleting || isToggling}
            className="p-2 text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-colors"
            title="Edit Task"
          >
            <Pencil className="w-4 h-4" />
          </button>

          {/* Delete Button */}
          <button
            onClick={handleDelete}
            disabled={isDeleting || isToggling}
            className="p-2 text-slate-600 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
            title="Delete Task"
          >
            {isDeleting ? <Loader2 className="w-4 h-4 animate-spin text-rose-600" /> : <Trash2 className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </div>
  );
};
