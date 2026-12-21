const { createClient } = require('redis');
const env = require('./env');
const logger = require('../utils/logger').createLogger('redis');

let client = null;

async function connectRedis() {
  if (!env.REDIS_ENABLED) {
    logger.info('Redis disabled, cache helpers become no-ops');
    return null;
  }
  client = createClient({ url: env.REDIS_URL });
  client.on('error', (err) => logger.error(err.message));
  await client.connect();
  logger.info('Redis connected');
  return client;
}

async function getCache(key) {
  if (!client) return null;
  const value = await client.get(key);
  return value ? JSON.parse(value) : null;
}

async function setCache(key, value, ttlSeconds = 300) {
  if (!client) return;
  await client.set(key, JSON.stringify(value), { EX: ttlSeconds });
}

async function disconnectRedis() {
  if (client) await client.quit();
}

module.exports = { connectRedis, getCache, setCache, disconnectRedis };
