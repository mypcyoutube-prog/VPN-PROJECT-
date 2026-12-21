const { db } = require('../../config/db');

async function ensureDefaultAdsConfigs() {
  for (const platform of ['ANDROID', 'IOS']) {
    await db.adsConfig.upsert({
      where: { platform },
      update: {},
      create: { platform, adsEnabled: true, appId: 'not-set' },
    });
  }
}

async function listAdsConfigs() {
  return db.adsConfig.findMany({ orderBy: { platform: 'asc' } });
}

async function updateAdsConfig(data) {
  const { platform, ...fields } = data;
  return db.adsConfig.upsert({
    where: { platform },
    update: fields,
    create: { platform, appId: 'not-set', ...fields },
  });
}

module.exports = { ensureDefaultAdsConfigs, listAdsConfigs, updateAdsConfig };
