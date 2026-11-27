import app from './app.js';
import { env } from './config/env.js';
import { connectDB, disconnectDB } from './config/db.js';

async function start() {
  try {
    await connectDB();
    console.log('[WAAI] MongoDB connecté.');
  } catch (error) {
    console.error('[WAAI] Connexion MongoDB impossible :', error.message);
    process.exit(1);
  }

  const server = app.listen(env.PORT, () => {
    console.log(`[WAAI] API disponible sur http://localhost:${env.PORT}/api`);
  });

  const shutdown = async (signal) => {
    console.log(`\n[WAAI] Arrêt (${signal})…`);
    server.close(async () => {
      await disconnectDB().catch(() => {});
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10000).unref();
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

start();
