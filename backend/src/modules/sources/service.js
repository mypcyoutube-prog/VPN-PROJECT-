const { db } = require('../../config/db');
const ApiError = require('../../utils/ApiError');
const { syncVpnGateSource } = require('../../jobs/vpngate-sync.job');

async function ensureDefaultSources() {
  await db.serverSource.upsert({
    where: { name: 'VPN Gate' },
    update: {},
    create: {
      name: 'VPN Gate',
      type: 'VPNGATE',
      isEnabled: true,
      syncIntervalMin: 60,
    },
  });
}

async function listSources() {
  return db.serverSource.findMany({ orderBy: { createdAt: 'asc' } });
}

async function updateSource(id, data) {
  const source = await db.serverSource.findUnique({ where: { id } });
  if (!source) throw new ApiError(404, 'Source not found');
  return db.serverSource.update({ where: { id }, data });
}

async function syncNow(sourceId) {
  if (sourceId) {
    const source = await db.serverSource.findUnique({ where: { id: sourceId } });
    if (!source) throw new ApiError(404, 'Source not found');
    if (source.type !== 'VPNGATE') {
      throw new ApiError(400, 'Only VPNGATE sources can be synced');
    }
    return [await syncVpnGateSource(source)];
  }

  const sources = await db.serverSource.findMany({
    where: { type: 'VPNGATE', isEnabled: true },
  });
  return Promise.all(sources.map((source) => syncVpnGateSource(source)));
}

module.exports = { ensureDefaultSources, listSources, updateSource, syncNow };
