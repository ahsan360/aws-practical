import { Prisma, TaskStatus } from '@prisma/client';
import { prisma } from '../config/db';
import { NotFoundError } from '../utils/errors';
import {
  CreateTaskInput,
  UpdateTaskInput,
  TaskQueryParams,
} from '../validators/task.validator';

export class TaskService {
  async getTasks(params: TaskQueryParams) {
    const { page, limit, status, search } = params;
    const skip = (page - 1) * limit;

    const where: Prisma.TaskWhereInput = {};

    if (status && status !== 'ALL') {
      where.status = status as TaskStatus;
    }

    if (search && search.trim() !== '') {
      where.title = {
        contains: search.trim(),
      };
    }

    // Execute queries in transaction for consistency
    const [tasks, totalMatching, totalAll, completedAll, pendingAll] = await prisma.$transaction([
      prisma.task.findMany({
        where,
        skip,
        take: limit,
        orderBy: {
          createdAt: 'desc',
        },
      }),
      prisma.task.count({ where }),
      prisma.task.count(),
      prisma.task.count({ where: { status: 'COMPLETED' } }),
      prisma.task.count({ where: { status: 'PENDING' } }),
    ]);

    const totalPages = Math.ceil(totalMatching / limit);

    return {
      tasks,
      pagination: {
        total: totalMatching,
        page,
        limit,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
      stats: {
        total: totalAll,
        completed: completedAll,
        pending: pendingAll,
      },
    };
  }

  async getTaskById(id: number) {
    const task = await prisma.task.findUnique({
      where: { id },
    });

    if (!task) {
      throw new NotFoundError(`Task with ID ${id} not found`);
    }

    return task;
  }

  async createTask(data: CreateTaskInput) {
    const task = await prisma.task.create({
      data: {
        title: data.title.trim(),
        description: data.description ? data.description.trim() : null,
        status: TaskStatus.PENDING,
      },
    });

    return task;
  }

  async updateTask(id: number, data: UpdateTaskInput) {
    // Check if task exists first
    await this.getTaskById(id);

    const updateData: Prisma.TaskUpdateInput = {};
    if (data.title !== undefined) updateData.title = data.title.trim();
    if (data.description !== undefined) {
      updateData.description = data.description ? data.description.trim() : null;
    }
    if (data.status !== undefined) updateData.status = data.status;

    const updatedTask = await prisma.task.update({
      where: { id },
      data: updateData,
    });

    return updatedTask;
  }

  async updateTaskStatus(id: number, status: TaskStatus) {
    await this.getTaskById(id);

    const updatedTask = await prisma.task.update({
      where: { id },
      data: { status },
    });

    return updatedTask;
  }

  async deleteTask(id: number) {
    await this.getTaskById(id);

    await prisma.task.delete({
      where: { id },
    });

    return { id };
  }

  async getStats() {
    const [total, completed, pending] = await prisma.$transaction([
      prisma.task.count(),
      prisma.task.count({ where: { status: 'COMPLETED' } }),
      prisma.task.count({ where: { status: 'PENDING' } }),
    ]);

    return { total, completed, pending };
  }
}

export const taskService = new TaskService();
