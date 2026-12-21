const app = require('./app');
const env = require('./config/env');
const { connectDb, disconnectDb } = require('./config/db');
const { connectRedis, disconnectRedis } = require('./config/redis');
const { seedAdminIfNeeded } = require('./modules/auth/service');
const { ensureDefaultSources } = require('./modules/sources/service');
const { ensureDefaultAdsConfigs } = require('./modules/ads-config/service');
const { ensureAppConfig } = require('./modules/app-config/service');
const { startScheduler, stopScheduler } = require('./jobs/scheduler');
const logger = require('./utils/logger').createLogger('server');

async function start() {
  await connectDb();
  await connectRedis();
  await seedAdminIfNeeded();
  await ensureDefaultSources();
  await ensureDefaultAdsConfigs();
  await ensureAppConfig();

  const server = app.listen(env.PORT, () => {
    logger.info(`API listening on port ${env.PORT}`);
  });
  startScheduler();

  const shutdown = (signal) => {
    logger.info(`${signal} received, shutting down`);
    server.close(async () => {
      stopScheduler();
      await disconnectRedis();
      await disconnectDb();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

start().catch((err) => {
  logger.error(err.message);
  process.exit(1);
});
