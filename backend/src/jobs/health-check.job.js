const net = require('net');
const { db } = require('../config/db');
const logger = require('../utils/logger').createLogger('job:health-check');

const CONNECT_TIMEOUT_MS = 5000;
const BATCH_SIZE = 10;

function pingServer(server) {
  return new Promise((resolve) => {
    const startedAt = Date.now();
    const socket = new net.Socket();
    let settled = false;

    const finish = (latencyMs) => {
      if (settled) return;
      settled = true;
      socket.destroy();
      resolve(latencyMs);
    };

    socket.setTimeout(CONNECT_TIMEOUT_MS);
    socket.once('connect', () => finish(Date.now() - startedAt));
    socket.once('timeout', () => finish(null));
    socket.once('error', () => finish(null));
    socket.connect(server.port || 443, server.ip);
  });
}

async function checkServer(server) {
  const latencyMs = await pingServer(server);
  return db.server.update({
    where: { id: server.id },
    data: {
      latencyMs,
      lastCheckedAt: new Date(),
      // Dead servers are auto-disabled; admins can re-enable them manually.
      isActive: latencyMs !== null,
    },
  });
}

async function runHealthChecks() {
  const servers = await db.server.findMany({
    where: { isActive: true },
    select: { id: true, ip: true, port: true },
  });

  let online = 0;
  for (let i = 0; i < servers.length; i += BATCH_SIZE) {
    const batch = servers.slice(i, i + BATCH_SIZE);
    const results = await Promise.all(batch.map((server) => checkServer(server)));
    online += results.filter((server) => server.isActive).length;
  }

  const summary = { checked: servers.length, online, offline: servers.length - online };
  logger.info('Health check finished', summary);
  return summary;
}

if (require.main === module) {
  runHealthChecks()
    .then(() => process.exit(0))
    .catch((err) => {
      logger.error(err.message);
      process.exit(1);
    });
}

module.exports = { runHealthChecks, checkServer, pingServer };
