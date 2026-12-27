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
  const match = clean(value).match(/([\d.]+)\s*(Mbps|kbps|bps)?/i);
  if (!match) return null;
  const rate = Number.parseFloat(match[1]);
  const unit = (match[2] || 'bps').toLowerCase();
  if (unit === 'mbps') return rate;
  if (unit === 'kbps') return Math.round((rate / 1000) * 100) / 100;
  return Math.round((rate / 1000000) * 100) / 100;
}

function parsePingToMs(value) {
  const match = clean(value).match(/([\d.]+)/);
  return match ? Math.round(Number.parseFloat(match[1])) : null;
}

function parseCsvLine(line) {
  const fields = [];
  let field = '';
  let quoted = false;

  for (let index = 0; index < line.length; index += 1) {
    const char = line[index];
    if (quoted) {
      if (char === '"') {
        if (line[index + 1] === '"') {
          field += '"';
          index += 1;
        } else {
          quoted = false;
        }
      } else {
        field += char;
      }
    } else if (char === '"') {
      quoted = true;
    } else if (char === ',') {
      fields.push(field);
      field = '';
    } else {
      field += char;
    }
  }
  fields.push(field);
  return fields;
}

function decodeOpenVpnConfig(value) {
  const encoded = clean(value);
  if (!encoded) return null;
  try {
    const config = Buffer.from(encoded, 'base64').toString('utf8');
    return config.includes('remote ') ? config : null;
  } catch {
    return null;
  }
}

function parseVpnGateCsv(text) {
  const servers = [];
  let skipped = 0;
  let columns = null;

  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line === '*' || line === '*vpn_servers') continue;

    if (line.startsWith('#')) {
      const names = parseCsvLine(line.slice(1)).map(clean);
      if (names.includes('HostName') && names.includes('OpenVPN_ConfigData_Base64')) {
        columns = Object.fromEntries(names.map((name, index) => [name, index]));
      }
      continue;
    }

    if (!columns) {
      skipped += 1;
      continue;
    }

    const cols = parseCsvLine(line);
    const get = (name) => clean(cols[columns[name]]);
    const config = decodeOpenVpnConfig(get('OpenVPN_ConfigData_Base64'));
    const remote = config ? config.match(/^\s*remote\s+(\S+)\s+(\d+)/m) : null;
    const record = {
      hostName: get('HostName'),
      ip: remote ? remote[1] : get('IP'),
      port: remote ? Number.parseInt(remote[2], 10) : null,
      protocol: 'OPENVPN',
      country: get('CountryLong'),
      countryCode: get('CountryShort').toUpperCase(),
      speedMbps: parseSpeedToMbps(get('Speed')),
      latencyMs: parsePingToMs(get('Ping')),
      config,
    };

    if (
      !record.hostName ||
      !isValidIpv4(record.ip) ||
      !record.port ||
      !/^[A-Z]{2}$/.test(record.countryCode) ||
      !record.config
    ) {
      skipped += 1;
      continue;
    }
    servers.push(record);
  }

  return { servers, skipped };
}

module.exports = { parseVpnGateCsv, parseSpeedToMbps, parsePingToMs, isValidIpv4 };
