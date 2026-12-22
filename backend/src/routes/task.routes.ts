import { Router } from 'express';
import { taskController } from '../controllers/task.controller';
import { validate } from '../middleware/validate.middleware';
import {
  createTaskSchema,
  updateTaskSchema,
  updateTaskStatusSchema,
  taskQuerySchema,
  taskIdParamSchema,
} from '../validators/task.validator';

const router = Router();

router.get('/', validate(taskQuerySchema, 'query'), (req, res, next) =>
  taskController.getTasks(req, res, next)
);

router.get('/:id', validate(taskIdParamSchema, 'params'), (req, res, next) =>
  taskController.getTaskById(req, res, next)
);

router.post('/', validate(createTaskSchema, 'body'), (req, res, next) =>
  taskController.createTask(req, res, next)
);

router.put(
  '/:id',
  validate(taskIdParamSchema, 'params'),
  validate(updateTaskSchema, 'body'),
  (req, res, next) => taskController.updateTask(req, res, next)
);

router.patch(
  '/:id/status',
  validate(taskIdParamSchema, 'params'),
  validate(updateTaskStatusSchema, 'body'),
  (req, res, next) => taskController.updateTaskStatus(req, res, next)
);

router.delete('/:id', validate(taskIdParamSchema, 'params'), (req, res, next) =>
  taskController.deleteTask(req, res, next)
);

export default router;
