export type TaskStatus = 'PENDING' | 'COMPLETED';

export interface Task {
  id: number;
  title: string;
  description: string | null;
  status: TaskStatus;
  createdAt: string;
  updatedAt: string;
}

export interface TaskStats {
  total: number;
  completed: number;
  pending: number;
}

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export type TaskFilterStatus = 'ALL' | 'PENDING' | 'COMPLETED';

export interface TasksResponse {
  success: boolean;
  data: Task[];
  pagination: PaginationMeta;
  stats: TaskStats;
}

export interface SingleTaskResponse {
  success: boolean;
  message?: string;
  data: Task;
}

export interface CreateTaskPayload {
  title: string;
  description?: string;
}

export interface UpdateTaskPayload {
  title?: string;
  description?: string | null;
  status?: TaskStatus;
}
