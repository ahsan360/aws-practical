import { z } from 'zod';

export const createTaskSchema = z.object({
  title: z
    .string({ required_error: 'Title is required' })
    .trim()
    .min(1, 'Title cannot be empty')
    .max(255, 'Title must not exceed 255 characters'),
  description: z.string().trim().max(5000, 'Description must not exceed 5000 characters').optional().nullable(),
});

export const updateTaskSchema = z
  .object({
    title: z.string().trim().min(1, 'Title cannot be empty').max(255, 'Title must not exceed 255 characters').optional(),
    description: z.string().trim().max(5000, 'Description must not exceed 5000 characters').optional().nullable(),
    status: z.enum(['PENDING', 'COMPLETED'], {
      errorMap: () => ({ message: "Status must be either 'PENDING' or 'COMPLETED'" }),
    }).optional(),
  })
  .refine(
    (data) => data.title !== undefined || data.description !== undefined || data.status !== undefined,
    { message: 'At least one field (title, description, or status) must be provided for update' }
  );

export const updateTaskStatusSchema = z.object({
  status: z.enum(['PENDING', 'COMPLETED'], {
    errorMap: (issue) => {
      if (issue.code === 'invalid_type' && issue.received === 'undefined') {
        return { message: 'Status is required' };
      }
      return { message: "Status must be either 'PENDING' or 'COMPLETED'" };
    },
  }),
});

export const taskQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  status: z.enum(['ALL', 'PENDING', 'COMPLETED']).default('ALL'),
  search: z.string().trim().optional(),
});

export const taskIdParamSchema = z.object({
  id: z.coerce.number().int().positive('Task ID must be a positive integer'),
});

export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
export type UpdateTaskStatusInput = z.infer<typeof updateTaskStatusSchema>;
export type TaskQueryParams = z.infer<typeof taskQuerySchema>;
export type TaskIdParam = z.infer<typeof taskIdParamSchema>;
