import { Request, Response } from 'express';
import { prisma } from '../config/db';
import { config } from '../config';

export class HealthController {
  async checkHealth(_req: Request, res: Response): Promise<void> {
    const startTime = Date.now();
    let dbStatus = 'disconnected';
    let dbLatencyMs: number | null = null;

    try {
      const dbStart = Date.now();
      await prisma.$queryRaw`SELECT 1`;
      dbLatencyMs = Date.now() - dbStart;
      dbStatus = 'connected';
    } catch (error) {
      console.error('Health check database error:', error);
      dbStatus = 'unreachable';
    }

    const isHealthy = dbStatus === 'connected';
    const statusCode = isHealthy ? 200 : 503;

    res.status(statusCode).json({
      status: isHealthy ? 'healthy' : 'unhealthy',
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.floor(process.uptime()),
      environment: config.env,
      responseLatencyMs: Date.now() - startTime,
      services: {
        database: {
          status: dbStatus,
          latencyMs: dbLatencyMs,
        },
      },
    });
  }
}

export const healthController = new HealthController();
