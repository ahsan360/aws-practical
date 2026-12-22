'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Header } from '../components/Header';
import { TaskStats } from '../components/TaskStats';
import { TaskForm } from '../components/TaskForm';
import { TaskFilters } from '../components/TaskFilters';
import { TaskItem } from '../components/TaskItem';
import { TaskEditModal } from '../components/TaskEditModal';
import { Pagination } from '../components/Pagination';
import { EmptyState } from '../components/EmptyState';
import { ErrorMessage } from '../components/ErrorMessage';
import { taskApi } from '../lib/api';
import {
  Task,
  TaskStats as ITaskStats,
  PaginationMeta,
  TaskFilterStatus,
  CreateTaskPayload,
  UpdateTaskPayload,
} from '../types/task';

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [stats, setStats] = useState<ITaskStats>({ total: 0, completed: 0, pending: 0 });
  const [pagination, setPagination] = useState<PaginationMeta>({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1,
    hasNextPage: false,
    hasPrevPage: false,
  });

  const [statusFilter, setStatusFilter] = useState<TaskFilterStatus>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [apiStatus, setApiStatus] = useState<'checking' | 'online' | 'offline'>('checking');
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  // Debounce search query changes
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchQuery);
      setCurrentPage(1); // Reset to page 1 on new search
    }, 350);
    return () => clearTimeout(handler);
  }, [searchQuery]);

  // Check API health status
  const checkHealth = useCallback(async () => {
    try {
      await taskApi.checkHealth();
      setApiStatus('online');
    } catch {
      setApiStatus('offline');
    }
  }, []);

  // Fetch tasks
  const fetchTasks = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await taskApi.getTasks({
        page: currentPage,
        limit: 10,
        status: statusFilter,
        search: debouncedSearch || undefined,
      });

      setTasks(response.data);
      setPagination(response.pagination);
      if (response.stats) {
        setStats(response.stats);
      }
      setApiStatus('online');
    } catch (err: any) {
      console.error('Failed to fetch tasks:', err);
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        'Could not reach the backend API. Please make sure the backend server is running.';
      setError(msg);
      setApiStatus('offline');
    } finally {
      setLoading(false);
    }
  }, [currentPage, statusFilter, debouncedSearch]);

  // Initial load and on filter/page changes
  useEffect(() => {
    fetchTasks();
    checkHealth();
  }, [fetchTasks, checkHealth]);

  // Reset page when status filter changes
  const handleStatusFilterChange = (newStatus: TaskFilterStatus) => {
    setStatusFilter(newStatus);
    setCurrentPage(1);
  };

  // Create Task
  const handleCreateTask = async (payload: CreateTaskPayload): Promise<boolean> => {
    try {
      await taskApi.createTask(payload);
      // Reload current list to refresh counts and pagination
      await fetchTasks();
      return true;
    } catch (err: any) {
      console.error('Failed to create task:', err);
      throw err;
    }
  };

  // Toggle Task Status (PENDING <-> COMPLETED)
  const handleToggleStatus = async (id: number, currentStatus: Task['status']) => {
    const newStatus = currentStatus === 'COMPLETED' ? 'PENDING' : 'COMPLETED';

    // Optimistic UI update
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, status: newStatus } : t))
    );
    setStats((prev) => ({
      ...prev,
      completed: newStatus === 'COMPLETED' ? prev.completed + 1 : Math.max(0, prev.completed - 1),
      pending: newStatus === 'PENDING' ? prev.pending + 1 : Math.max(0, prev.pending - 1),
    }));

    try {
      await taskApi.updateTaskStatus(id, newStatus);
      // If we are filtering by a specific status, re-fetch to update view accurately
      if (statusFilter !== 'ALL') {
        fetchTasks();
      }
    } catch (err) {
      console.error('Failed to toggle status:', err);
      // Rollback on error
      fetchTasks();
    }
  };

  // Update Task
  const handleSaveEdit = async (id: number, payload: UpdateTaskPayload): Promise<boolean> => {
    try {
      const response = await taskApi.updateTask(id, payload);
      setTasks((prev) => prev.map((t) => (t.id === id ? response.data : t)));
      await fetchTasks();
      return true;
    } catch (err: any) {
      console.error('Failed to update task:', err);
      throw err;
    }
  };

  // Delete Task
  const handleDeleteTask = async (id: number) => {
    try {
      await taskApi.deleteTask(id);
      await fetchTasks();
    } catch (err: any) {
      console.error('Failed to delete task:', err);
      alert(err?.response?.data?.message || 'Failed to delete task');
    }
  };

  const isFilteringOrSearching = statusFilter !== 'ALL' || debouncedSearch.trim().length > 0;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Header apiStatus={apiStatus} />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Statistics Cards */}
        <TaskStats stats={stats} loading={loading && tasks.length === 0} />

        {/* Error Alert */}
        {error && <ErrorMessage message={error} onRetry={fetchTasks} />}

        {/* Create Task Form */}
        <TaskForm onSubmit={handleCreateTask} />

        {/* Filters & Search */}
        <TaskFilters
          status={statusFilter}
          onStatusChange={handleStatusFilterChange}
          search={searchQuery}
          onSearchChange={setSearchQuery}
          counts={{
            all: stats.total,
            completed: stats.completed,
            pending: stats.pending,
          }}
        />

        {/* Task List */}
        <div className="space-y-3">
          {loading && tasks.length === 0 ? (
            // Loading Skeletons
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="bg-white p-5 rounded-2xl border border-slate-200/80 animate-pulse space-y-2.5"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-5 h-5 bg-slate-200 rounded-md" />
                    <div className="h-4 bg-slate-200 rounded w-1/3" />
                  </div>
                  <div className="h-3 bg-slate-100 rounded w-2/3 ml-8" />
                </div>
              ))}
            </div>
          ) : tasks.length === 0 ? (
            <EmptyState
              isSearchingOrFiltering={isFilteringOrSearching}
              onClearFilters={() => {
                setStatusFilter('ALL');
                setSearchQuery('');
                setCurrentPage(1);
              }}
            />
          ) : (
            tasks.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                onToggleStatus={handleToggleStatus}
                onEdit={(t) => setEditingTask(t)}
                onDelete={handleDeleteTask}
              />
            ))
          )}
        </div>

        {/* Pagination */}
        <Pagination pagination={pagination} onPageChange={(p) => setCurrentPage(p)} />
      </main>

      {/* Edit Modal */}
      <TaskEditModal
        task={editingTask}
        isOpen={!!editingTask}
        onClose={() => setEditingTask(null)}
        onSave={handleSaveEdit}
      />
    </div>
  );
}
