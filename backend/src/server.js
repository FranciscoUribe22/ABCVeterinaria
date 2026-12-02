import app from './app.js';
import { env } from './config/env.js';

const server = app.listen(env.port, env.host, () => {
  console.log(`[api] ABCVeterinaria escuchando en http://${env.host}:${env.port} (${env.nodeEnv})`);
});

const shutdown = (signal) => {
  console.log(`[api] ${signal} recibido, cerrando servidor...`);
  server.close(() => process.exit(0));
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
