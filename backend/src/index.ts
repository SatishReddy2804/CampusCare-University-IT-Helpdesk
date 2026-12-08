import { app } from './app';
import { env } from './config/env';

const server = app.listen(env.port, '0.0.0.0', () => {
  console.log(`CampusCare API listening on http://0.0.0.0:${env.port} (${env.nodeEnv})`);
});

process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully...');
  server.close(() => process.exit(0));
});
