import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import { config } from './config';
import routes from './routes';
import { notFoundHandler } from './middleware/notFound.middleware';
import { errorHandler } from './middleware/error.middleware';

export function createApp(): Application {
  const app = express();

  // CORS configuration
  const allowedOrigins = config.corsOrigin.split(',').map((o) => o.trim());
  app.use(
    cors({
      origin: (origin, callback) => {
        // Allow requests with no origin (e.g. mobile apps, curl, server-to-server)
        if (!origin) return callback(null, true);
        if (allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
          return callback(null, true);
        }
        return callback(new Error(`Origin ${origin} not allowed by CORS`));
      },
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );

  // Body parsing middleware
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Basic request logging in non-test environments
  if (config.env !== 'test') {
    app.use((req: Request, _res: Response, next) => {
      const now = new Date().toISOString();
      console.log(`[${now}] ${req.method} ${req.originalUrl}`);
      next();
    });
  }

  // Root welcome / info route
  app.get('/', (_req: Request, res: Response) => {
    res.json({
      name: 'To-Do Application REST API',
      status: 'active',
      endpoints: {
        health: '/health',
        tasks: '/api/tasks',
      },
      documentation: '/api/docs',
    });
  });

  // Mount API & health routes
  app.use(routes);

  // 404 handler
  app.use(notFoundHandler);

  // Centralized error handling middleware
  app.use(errorHandler);

  return app;
}
