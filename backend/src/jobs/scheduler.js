const cron = require('node-cron');
const { db } = require('../config/db');
const { syncVpnGateSource } = require('./vpngate-sync.job');
const { runHealthChecks } = require('./health-check.job');
const logger = require('../utils/logger').createLogger('scheduler');

const runningSyncs = new Set();
const tasks = [];

// A per-minute tick checks whether each source is due, so admin interval
// changes take effect without restarting or rescheduling anything.
async function syncDueSources() {
  const sources = await db.serverSource.findMany({
    where: { type: 'VPNGATE', isEnabled: true },
  });

  for (const source of sources) {
    if (runningSyncs.has(source.id)) continue;

    const due =
      !source.lastSyncAt ||
      Date.now() - source.lastSyncAt.getTime() >= source.syncIntervalMin * 60 * 1000;
    if (!due) continue;

    runningSyncs.add(source.id);
    try {
      await syncVpnGateSource(source);
    } catch (err) {
      logger.error(`Sync failed for ${source.name}: ${err.message}`);
    } finally {
      runningSyncs.delete(source.id);
    }
  }
}

function startScheduler() {
  tasks.push(cron.schedule('* * * * *', () => syncDueSources()));
  tasks.push(
    cron.schedule('*/10 * * * *', () => {
      runHealthChecks().catch((err) => logger.error(err.message));
    })
  );
  logger.info('Scheduler started');
}

function stopScheduler() {
  for (const task of tasks) task.stop();
  tasks.length = 0;
}

module.exports = { startScheduler, stopScheduler, syncDueSources };
