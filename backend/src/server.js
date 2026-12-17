import app from './app.js';
import { connectDB, disconnectDB } from './config/db.js';
import { env } from './config/env.js';

async function start() {
  const { mode } = await connectDB();
  const server = app.listen(env.PORT, '127.0.0.1', () => {
    console.info(`PartPulse API listening on http://127.0.0.1:${env.PORT} (store: ${mode})`);
  });

  const shutdown = (signal) => {
    console.info(`${signal} received, shutting down gracefully...`);
    const forceTimer = setTimeout(() => {
      console.error('Forced shutdown after 10s timeout');
      process.exit(1);
    }, 10000);
    forceTimer.unref?.();

    server.close(async () => {
      try {
        await disconnectDB();
        clearTimeout(forceTimer);
        process.exit(0);
      } catch (err) {
        console.error('Error during shutdown:', err.message);
        process.exit(1);
      }
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

start().catch((err) => {
  console.error('Failed to start PartPulse API:', err);
  process.exit(1);
});
