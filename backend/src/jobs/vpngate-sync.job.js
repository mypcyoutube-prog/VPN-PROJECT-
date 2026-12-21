const env = require('../config/env');
const { db } = require('../config/db');
const { parseVpnGateCsv } = require('../utils/csvParser');
const logger = require('../utils/logger').createLogger('job:vpngate-sync');

// VPN Gate public servers use the well-known auth "vpn"/"vpn".
// The stored config is a template; for production use the official .ovpn
// (with certificates) or paste full configs into MANUAL servers.
function buildOpenVpnConfig(server) {
  return [
    'client',
    'dev tun',
    'proto udp',
    `remote ${server.ip} ${server.port || 443}`,
    'resolv-retry infinite',
    'nobind',
    'persist-key',
    'persist-tun',
    'remote-cert-tls server',
    'auth-user-pass',
    'verb 3',
  ].join('\n');
}

function parseCountryFilter(countryFilter) {
  if (!countryFilter) return null;
  const codes = countryFilter
    .split(',')
    .map((code) => code.trim().toUpperCase())
    .filter(Boolean);
  return codes.length > 0 ? new Set(codes) : null;
}

async function syncVpnGateSource(source) {
  const startedAt = Date.now();
  logger.info(`Sync started for source ${source.name}`);

  const response = await fetch(env.VPN_GATE_CSV_URL);
  if (!response.ok) {
    throw new Error(`VPN Gate CSV fetch failed with status ${response.status}`);
  }
  const { servers, skipped } = parseVpnGateCsv(await response.text());

  const countrySet = parseCountryFilter(source.countryFilter);
  const filtered = servers.filter((server) => {
    if (countrySet && !countrySet.has(server.countryCode)) return false;
    if (env.VPN_GATE_MIN_SPEED_MBPS > 0 && (server.speedMbps || 0) < env.VPN_GATE_MIN_SPEED_MBPS) {
      return false;
    }
    if (
      env.VPN_GATE_MAX_PING_MS > 0 &&
      server.latencyMs !== null &&
      server.latencyMs > env.VPN_GATE_MAX_PING_MS
    ) {
      return false;
    }
    return true;
  });

  let imported = 0;
  for (const server of filtered) {
    await db.server.upsert({
      where: { ip: server.ip },
      update: {
        name: server.hostName,
        country: server.country,
        countryCode: server.countryCode,
        port: server.port,
        protocol: server.protocol,
        latencyMs: server.latencyMs,
        speedMbps: server.speedMbps,
      },
      create: {
        name: server.hostName,
        country: server.country,
        countryCode: server.countryCode,
        ip: server.ip,
        port: server.port,
        protocol: server.protocol,
        config: buildOpenVpnConfig(server),
        username: 'vpn',
        password: 'vpn',
        tier: 'FREE',
        source: 'VPNGATE',
        isActive: true,
        latencyMs: server.latencyMs,
        speedMbps: server.speedMbps,
      },
    });
    imported += 1;
  }

  const result = {
    sourceId: source.id,
    imported,
    skipped,
    durationMs: Date.now() - startedAt,
  };

  await db.serverSource.update({
    where: { id: source.id },
    data: { lastSyncAt: new Date(), lastImportedCount: imported },
  });

  logger.info(`Sync finished for ${source.name}`, result);
  return result;
}

async function syncAllEnabledSources() {
  const sources = await db.serverSource.findMany({
    where: { type: 'VPNGATE', isEnabled: true },
  });
  const results = [];
  for (const source of sources) {
    results.push(await syncVpnGateSource(source));
  }
  return results;
}

if (require.main === module) {
  syncAllEnabledSources()
    .then((results) => {
      logger.info('Standalone sync finished', results);
      process.exit(0);
    })
    .catch((err) => {
      logger.error(err.message);
      process.exit(1);
    });
}

module.exports = { syncVpnGateSource, syncAllEnabledSources, buildOpenVpnConfig };
