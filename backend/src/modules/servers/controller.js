const { success } = require('../../utils/apiResponse');
const service = require('./service');

async function list(req, res) {
  const servers = await service.listServersForUser(req.auth.sub, req.query);
  return success(res, servers, 'Servers fetched');
}

async function getConfig(req, res) {
  const server = await service.getConfigForUser(req.auth.sub, req.params.id);
  return success(
    res,
    {
      id: server.id,
      name: server.name,
      country: server.country,
      countryCode: server.countryCode,
      protocol: server.protocol,
      config: server.config,
      username: server.username,
      password: server.password,
    },
    'Server config fetched'
  );
}

async function adminList(req, res) {
  return success(res, await service.adminListServers(req.query), 'Servers fetched');
}

async function adminGet(req, res) {
  const server = await service.ensureServer(req.params.id);
  return success(res, server, 'Server fetched');
}

async function adminCreate(req, res) {
  const server = await service.createServer(req.body);
  return success(res, server, 'Server created', 201);
}

async function adminUpdate(req, res) {
  const server = await service.updateServer(req.params.id, req.body);
  return success(res, server, 'Server updated');
}

async function adminDelete(req, res) {
  await service.deleteServer(req.params.id);
  return success(res, null, 'Server deleted');
}

async function adminSetActive(req, res) {
  const server = await service.setActive(req.params.id, req.body.isActive);
  return success(res, server, `Server ${server.isActive ? 'enabled' : 'disabled'}`);
}

async function adminSetTier(req, res) {
  const server = await service.setTier(req.params.id, req.body.tier);
  return success(res, server, `Server tier set to ${server.tier}`);
}

async function adminBulkSetActive(req, res) {
  const result = await service.bulkSetActive(req.body.ids, req.body.isActive);
  return success(res, result, `${result.updated} server(s) updated`);
}

module.exports = {
  list,
  getConfig,
  adminList,
  adminGet,
  adminCreate,
  adminUpdate,
  adminDelete,
  adminSetActive,
  adminSetTier,
  adminBulkSetActive,
};
