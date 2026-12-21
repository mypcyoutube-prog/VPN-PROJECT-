const env = require('../config/env');

const LEVELS = { debug: 10, info: 20, warn: 30, error: 40 };
const currentLevel = LEVELS[env.LOG_LEVEL] || LEVELS.info;

// Never pass tokens, passwords or VPN credentials as meta: logs may be shipped off-host.
function write(level, scope, message, meta) {
  if (LEVELS[level] < currentLevel) return;
  const entry = { ts: new Date().toISOString(), level, scope, message };
  if (meta !== undefined) entry.meta = meta;
  const line = JSON.stringify(entry);
  if (level === 'error' || level === 'warn') console.error(line);
  else console.log(line);
}

function createLogger(scope = 'app') {
  return {
    debug: (message, meta) => write('debug', scope, message, meta),
    info: (message, meta) => write('info', scope, message, meta),
    warn: (message, meta) => write('warn', scope, message, meta),
    error: (message, meta) => write('error', scope, message, meta),
  };
}

module.exports = createLogger('app');
module.exports.createLogger = createLogger;
