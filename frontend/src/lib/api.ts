import axios from 'axios';
import {
  TasksResponse,
  SingleTaskResponse,
  CreateTaskPayload,
  UpdateTaskPayload,
  TaskFilterStatus,
  TaskStatus,
} from '../types/task';

const baseURL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export const apiClient = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

export const taskApi = {
  async getTasks(params?: {
    page?: number;
    limit?: number;
    status?: TaskFilterStatus;
    search?: string;
  }): Promise<TasksResponse> {
    const response = await apiClient.get<TasksResponse>('/api/tasks', { params });
    return response.data;
  },

  async getTaskById(id: number): Promise<SingleTaskResponse> {
    const response = await apiClient.get<SingleTaskResponse>(`/api/tasks/${id}`);
    return response.data;
  },

  async createTask(payload: CreateTaskPayload): Promise<SingleTaskResponse> {
    const response = await apiClient.post<SingleTaskResponse>('/api/tasks', payload);
    return response.data;
  },

  async updateTask(id: number, payload: UpdateTaskPayload): Promise<SingleTaskResponse> {
    const response = await apiClient.put<SingleTaskResponse>(`/api/tasks/${id}`, payload);
    return response.data;
  },

  async updateTaskStatus(id: number, status: TaskStatus): Promise<SingleTaskResponse> {
    const response = await apiClient.patch<SingleTaskResponse>(`/api/tasks/${id}/status`, {
      status,
    });
    return response.data;
  },

  async deleteTask(id: number): Promise<{ success: boolean; message: string; data: { id: number } }> {
    const response = await apiClient.delete(`/api/tasks/${id}`);
    return response.data;
  },

  async checkHealth(): Promise<any> {
    const response = await apiClient.get('/health');
    return response.data;
  },
};
