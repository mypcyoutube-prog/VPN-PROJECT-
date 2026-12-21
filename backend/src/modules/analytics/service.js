const { db } = require('../../config/db');
const ApiError = require('../../utils/ApiError');

// Only minimal connection metadata is stored: no browsing activity, no timestamps
// beyond connect/disconnect, no IP addresses of users.
async function logConnection(userId, body) {
  if (body.action === 'connect') {
    if (!body.serverId) throw new ApiError(400, 'serverId is required to connect');
    const server = await db.server.findUnique({ where: { id: body.serverId } });
    if (!server || !server.isActive) throw new ApiError(404, 'Server not found');
    return db.connectionLog.create({ data: { userId, serverId: body.serverId } });
  }

  const openLog = body.connectionLogId
    ? await db.connectionLog.findFirst({
        where: { id: body.connectionLogId, userId, disconnectedAt: null },
      })
    : await db.connectionLog.findFirst({
        where: { userId, disconnectedAt: null },
        orderBy: { connectedAt: 'desc' },
      });

  if (!openLog) throw new ApiError(404, 'No open connection found');
  return db.connectionLog.update({
    where: { id: openLog.id },
    data: { disconnectedAt: new Date() },
  });
}

function aggregateAnalytics(logs, days) {
  const perDay = new Map();
  const perCountry = new Map();
  const perServer = new Map();

  for (const log of logs) {
    const day = log.connectedAt.toISOString().slice(0, 10);
    perDay.set(day, (perDay.get(day) || 0) + 1);

    if (!log.server) continue;
    const countryKey = log.server.country;
    const countryEntry = perCountry.get(countryKey) || {
      country: log.server.country,
      countryCode: log.server.countryCode,
      count: 0,
    };
    countryEntry.count += 1;
    perCountry.set(countryKey, countryEntry);

    const serverEntry = perServer.get(log.server.id) || {
      serverId: log.server.id,
      name: log.server.name,
      country: log.server.country,
      count: 0,
    };
    serverEntry.count += 1;
    perServer.set(log.server.id, serverEntry);
  }

  const connectionsPerDay = [];
  for (let i = days - 1; i >= 0; i -= 1) {
    const date = new Date(Date.now() - i * 24 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 10);
    connectionsPerDay.push({ date, count: perDay.get(date) || 0 });
  }

  return {
    connectionsPerDay,
    connectionsPerCountry: [...perCountry.values()]
      .sort((a, b) => b.count - a.count)
      .slice(0, 10),
    topServers: [...perServer.values()]
      .sort((a, b) => b.count - a.count)
      .slice(0, 10),
  };
}

async function getAnalytics(days) {
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const dayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  const since = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);

  const [totalUsers, activeUsers, connectionsToday, recentLogs] = await Promise.all([
    db.user.count(),
    db.connectionLog.findMany({
      where: { connectedAt: { gte: dayAgo } },
      select: { userId: true },
      distinct: ['userId'],
    }),
    db.connectionLog.count({ where: { connectedAt: { gte: startOfToday } } }),
    db.connectionLog.findMany({
      where: { connectedAt: { gte: since } },
      select: {
        connectedAt: true,
        server: { select: { id: true, name: true, country: true, countryCode: true } },
      },
    }),
  ]);

  return {
    stats: {
      totalUsers,
      activeUsers24h: activeUsers.length,
      connectionsToday,
    },
    ...aggregateAnalytics(recentLogs, days),
  };
}

module.exports = { logConnection, getAnalytics };
