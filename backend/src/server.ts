import { createApp } from './app';
import { config } from './config';
import { connectDatabase, disconnectDatabase } from './config/db';

async function bootstrap() {
  try {
    // Attempt database connection on startup
    await connectDatabase();

    const app = createApp();

    const server = app.listen(config.port, () => {
      console.log(`🚀 Server running in ${config.env} mode on http://localhost:${config.port}`);
      console.log(`🩺 Health check available at http://localhost:${config.port}/health`);
      console.log(`📋 Tasks API available at http://localhost:${config.port}/api/tasks`);
    });

    // Graceful shutdown handling
    const shutdown = async (signal: string) => {
      console.log(`\n🛑 Received ${signal}. Starting graceful shutdown...`);
      server.close(async () => {
        console.log('🔒 HTTP server closed');
        try {
          await disconnectDatabase();
          console.log('👋 Process terminated gracefully');
          process.exit(0);
        } catch (err) {
          console.error('Error during database disconnect:', err);
          process.exit(1);
        }
      });

      // Force shutdown after 10s if connections linger
      setTimeout(() => {
        console.error('⚠️ Could not close connections in time, forcefully shutting down');
        process.exit(1);
      }, 10000);
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

bootstrap();
