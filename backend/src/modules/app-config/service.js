const { db } = require('../../config/db');

// AppConfig is a singleton: one row, read or created on first access.
async function ensureAppConfig() {
  const existing = await db.appConfig.findFirst();
  if (existing) return existing;
  return db.appConfig.create({ data: {} });
}

async function updateAppConfig(data) {
  const current = await ensureAppConfig();
  return db.appConfig.update({ where: { id: current.id }, data });
}

module.exports = { ensureAppConfig, updateAppConfig };
