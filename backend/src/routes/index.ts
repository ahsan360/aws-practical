import { Router } from 'express';
import taskRoutes from './task.routes';
import healthRoutes from './health.routes';

const router = Router();

// Health check endpoint (can be accessed at /health and /api/health)
router.use('/health', healthRoutes);
router.use('/api/tasks', taskRoutes);

export default router;
