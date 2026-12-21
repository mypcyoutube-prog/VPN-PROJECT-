const { db } = require('../../config/db');
const ApiError = require('../../utils/ApiError');

async function getEffectiveUser(userId) {
  const user = await db.user.findUnique({ where: { id: userId } });
  if (!user) throw new ApiError(401, 'User not found');

  if (user.tier === 'PREMIUM' && user.premiumUntil && user.premiumUntil < new Date()) {
    return db.user.update({ where: { id: user.id }, data: { tier: 'FREE' } });
  }
  return user;
}

function buildSearchFilter(search) {
  if (!search) return {};
  return {
    OR: [
      { name: { contains: search, mode: 'insensitive' } },
      { country: { contains: search, mode: 'insensitive' } },
      { ip: { contains: search } },
    ],
  };
}

async function listServersForUser(userId, query) {
  const user = await getEffectiveUser(userId);
  const where = { isActive: true, ...buildSearchFilter(query.search) };

  // Free users only ever see free servers; premium users see everything.
  if (user.tier !== 'PREMIUM') where.tier = 'FREE';
  if (query.countryCode) where.countryCode = query.countryCode.toUpperCase();

  return db.server.findMany({
    where,
    orderBy: [
      { latencyMs: { sort: 'asc', nulls: 'last' } },
      { name: 'asc' },
    ],
  });
}

async function getConfigForUser(userId, serverId) {
  const user = await getEffectiveUser(userId);
  const server = await db.server.findUnique({ where: { id: serverId } });

  if (!server || !server.isActive) throw new ApiError(404, 'Server not found');
  if (server.tier === 'PREMIUM' && user.tier !== 'PREMIUM') {
    throw new ApiError(403, 'This server requires an active premium plan');
  }
  return server;
}

async function ensureServer(id) {
  const server = await db.server.findUnique({ where: { id } });
  if (!server) throw new ApiError(404, 'Server not found');
  return server;
}

async function adminListServers(query) {
  const where = {
    ...buildSearchFilter(query.search),
    ...(query.tier ? { tier: query.tier } : {}),
    ...(query.source ? { source: query.source } : {}),
    ...(query.countryCode
      ? { countryCode: query.countryCode.toUpperCase() }
      : {}),
    ...(query.isActive ? { isActive: query.isActive === 'true' } : {}),
  };

  const [items, total] = await Promise.all([
    db.server.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (query.page - 1) * query.limit,
      take: query.limit,
    }),
    db.server.count({ where }),
  ]);

  return { items, total, page: query.page, limit: query.limit };
}

async function createServer(data) {
  return db.server.create({ data: { ...data, source: 'MANUAL' } });
}

async function updateServer(id, data) {
  await ensureServer(id);
  return db.server.update({ where: { id }, data });
}

async function deleteServer(id) {
  await ensureServer(id);
  await db.server.delete({ where: { id } });
}

async function setActive(id, isActive) {
  await ensureServer(id);
  return db.server.update({ where: { id }, data: { isActive } });
}

async function setTier(id, tier) {
  await ensureServer(id);
  return db.server.update({ where: { id }, data: { tier } });
}

async function bulkSetActive(ids, isActive) {
  const result = await db.server.updateMany({
    where: { id: { in: ids } },
    data: { isActive },
  });
  return { updated: result.count };
}

module.exports = {
  listServersForUser,
  getConfigForUser,
  adminListServers,
  createServer,
  updateServer,
  deleteServer,
  setActive,
  setTier,
  bulkSetActive,
  ensureServer,
};
