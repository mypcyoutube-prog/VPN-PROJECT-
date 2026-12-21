// VPN Gate CSV column positions (0-based) after splitting a line on commas.
// Verified against the public list format in phase 3 when the sync job runs.
const COLUMN = {
  id: 0,
  hostName: 1,
  ip: 2,
  port: 3,
  type: 4,
  registeredAt: 6,
  country: 7,
  countryCode: 8,
  speed: 9,
  ping: 10,
};

function clean(value) {
  return String(value ?? '')
    .replace(/\*/g, '')
    .trim();
}

function isValidIpv4(ip) {
  const parts = ip.split('.');
  return (
    parts.length === 4 &&
    parts.every((part) => /^\d{1,3}$/.test(part) && Number(part) <= 255)
  );
}

function parseSpeedToMbps(value) {
  const match = clean(value).match(/([\d.]+)\s*(Mbps|KBps|MBps|kbps)?/i);
  if (!match) return null;
  const rate = Number.parseFloat(match[1]);
  const unit = (match[2] || 'Mbps').toLowerCase();
  if (unit === 'kbps') return Math.round((rate / 1000) * 100) / 100;
  return rate;
}

function parsePingToMs(value) {
  const match = clean(value).match(/([\d.]+)/);
  return match ? Math.round(Number.parseFloat(match[1])) : null;
}

function parseVpnGateCsv(text) {
  const servers = [];
  let skipped = 0;

  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    // Header and comment lines start with '#', data lines with '*'.
    if (!line || line.startsWith('#')) continue;

    const cols = line.split(',');
    const record = {
      hostName: clean(cols[COLUMN.hostName]),
      ip: clean(cols[COLUMN.ip]),
      port: Number.parseInt(clean(cols[COLUMN.port]), 10),
      protocol: /wireguard/i.test(clean(cols[COLUMN.type]))
        ? 'WIREGUARD'
        : 'OPENVPN',
      country: clean(cols[COLUMN.country]),
      countryCode: clean(cols[COLUMN.countryCode]).toUpperCase(),
      speedMbps: parseSpeedToMbps(cols[COLUMN.speed]),
      latencyMs: parsePingToMs(cols[COLUMN.ping]),
    };

    if (!isValidIpv4(record.ip) || !record.countryCode) {
      skipped += 1;
      continue;
    }
    servers.push(record);
  }

  return { servers, skipped };
}

module.exports = { parseVpnGateCsv, parseSpeedToMbps, parsePingToMs, isValidIpv4 };
