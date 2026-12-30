import { app } from './app';
import { connectDatabase, disconnectDatabase } from './config/database';
import { env } from './config/env';

async function startServer(): Promise<void> {
  try {
    await connectDatabase();
    console.log('Connected to local MongoDB successfully.');

    const host = '0.0.0.0';
    const server = app.listen(env.port, host, () => {
      console.log(`TaskFlow backend running on http://${host}:${env.port}`);
      console.log(`Health check: http://localhost:${env.port}/api/health`);
    });

    const shutdown = async (signal: string) => {
      console.log(`\nReceived ${signal}. Shutting down gracefully...`);
      server.close(async () => {
        await disconnectDatabase();
        console.log('Database connection closed. Server stopped.');
        process.exit(0);
      });
    };

    process.on('SIGINT', () => {
      void shutdown('SIGINT');
    });
    process.on('SIGTERM', () => {
      void shutdown('SIGTERM');
    });
  } catch (error) {
    console.error('Failed to start TaskFlow backend.');
    console.error(
      'Check MONGODB_URI and ensure MongoDB is running and reachable from this environment.'
    );
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  }
}

void startServer();
