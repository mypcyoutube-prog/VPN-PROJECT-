const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const env = require('../../config/env');
const { db } = require('../../config/db');
const ApiError = require('../../utils/ApiError');

const BCRYPT_ROUNDS = 12;

function signAccessToken(payload) {
  return jwt.sign(payload, env.JWT_ACCESS_SECRET, {
    expiresIn: env.JWT_ACCESS_EXPIRES_IN,
  });
}

function signRefreshToken(payload) {
  return jwt.sign({ ...payload, type: 'refresh' }, env.JWT_REFRESH_SECRET, {
    expiresIn: env.JWT_REFRESH_EXPIRES_IN,
  });
}

function issueTokens(identity) {
  return {
    accessToken: signAccessToken(identity),
    refreshToken: signRefreshToken(identity),
  };
}

async function registerOrLoginByDevice(deviceId) {
  let user = await db.user.findUnique({ where: { deviceId } });

  if (!user) {
    user = await db.user.create({ data: { deviceId } });
  } else if (user.tier === 'PREMIUM' && user.premiumUntil && user.premiumUntil < new Date()) {
    // Premium expired: downgrade so tier-based server filtering stays correct.
    user = await db.user.update({ where: { id: user.id }, data: { tier: 'FREE' } });
  }

  const identity = { sub: user.id, kind: 'user', tier: user.tier };
  return {
    user: {
      id: user.id,
      deviceId: user.deviceId,
      tier: user.tier,
      premiumUntil: user.premiumUntil,
    },
    tokens: issueTokens(identity),
  };
}

async function loginAdmin(email, password) {
  const admin = await db.admin.findUnique({ where: { email: email.toLowerCase() } });
  const passwordMatches = admin
    ? await bcrypt.compare(password, admin.passwordHash)
    : false;

  if (!admin || !passwordMatches) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const identity = { sub: admin.id, kind: 'admin', role: admin.role };
  return {
    admin: { id: admin.id, email: admin.email, role: admin.role },
    tokens: issueTokens(identity),
  };
}

async function refreshTokens(refreshToken) {
  let payload;
  try {
    payload = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET);
  } catch (error) {
    throw new ApiError(401, 'Invalid or expired refresh token');
  }
  if (payload.type !== 'refresh' || !payload.sub || !payload.kind) {
    throw new ApiError(401, 'Invalid refresh token');
  }

  // Reload the identity so role/tier changes apply immediately on refresh.
  if (payload.kind === 'admin') {
    const admin = await db.admin.findUnique({ where: { id: payload.sub } });
    if (!admin) throw new ApiError(401, 'Account not found');
    return issueTokens({ sub: admin.id, kind: 'admin', role: admin.role });
  }

  const user = await db.user.findUnique({ where: { id: payload.sub } });
  if (!user) throw new ApiError(401, 'Account not found');
  return issueTokens({ sub: user.id, kind: 'user', tier: user.tier });
}

async function seedAdminIfNeeded() {
  if (!env.ADMIN_SEED_EMAIL || !env.ADMIN_SEED_PASSWORD) return;

  const existing = await db.admin.count();
  if (existing > 0) return;

  const passwordHash = await bcrypt.hash(env.ADMIN_SEED_PASSWORD, BCRYPT_ROUNDS);
  await db.admin.create({
    data: {
      email: env.ADMIN_SEED_EMAIL.toLowerCase(),
      passwordHash,
      role: 'SUPER_ADMIN',
    },
  });
}

module.exports = {
  registerOrLoginByDevice,
  loginAdmin,
  refreshTokens,
  seedAdminIfNeeded,
};
