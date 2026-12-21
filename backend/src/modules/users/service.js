const { db } = require('../../config/db');
const ApiError = require('../../utils/ApiError');

async function listUsers(query) {
  const where = {
    ...(query.tier ? { tier: query.tier } : {}),
    ...(query.search
      ? {
          OR: [
            { deviceId: { contains: query.search, mode: 'insensitive' } },
            { email: { contains: query.search, mode: 'insensitive' } },
          ],
        }
      : {}),
  };

  const [items, total] = await Promise.all([
    db.user.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (query.page - 1) * query.limit,
      take: query.limit,
      select: {
        id: true,
        deviceId: true,
        email: true,
        tier: true,
        premiumUntil: true,
        createdAt: true,
        _count: { select: { connectionLogs: true } },
      },
    }),
    db.user.count({ where }),
  ]);

  return { items, total, page: query.page, limit: query.limit };
}

async function setUserTier(id, data) {
  const user = await db.user.findUnique({ where: { id } });
  if (!user) throw new ApiError(404, 'User not found');

  const update = { tier: data.tier };
  if (data.tier === 'FREE') {
    // Downgrading clears the premium expiry.
    update.premiumUntil = null;
  } else if (data.premiumUntil !== undefined) {
    update.premiumUntil = data.premiumUntil;
  }

  return db.user.update({
    where: { id },
    data: update,
    select: {
      id: true,
      deviceId: true,
      email: true,
      tier: true,
      premiumUntil: true,
      createdAt: true,
    },
  });
}

module.exports = { listUsers, setUserTier };
