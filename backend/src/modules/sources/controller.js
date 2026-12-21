const { success } = require('../../utils/apiResponse');
const service = require('./service');

async function list(req, res) {
  return success(res, await service.listSources(), 'Sources fetched');
}

async function update(req, res) {
  const source = await service.updateSource(req.params.id, req.body);
  return success(res, source, 'Source updated');
}

async function syncNow(req, res) {
  const sourceId = req.body ? req.body.sourceId : undefined;
  const results = await service.syncNow(sourceId);
  return success(res, results, 'Sync finished');
}

module.exports = { list, update, syncNow };
