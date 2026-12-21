const { success } = require('../../utils/apiResponse');
const service = require('./service');

async function list(req, res) {
  return success(res, await service.listAdsConfigs(), 'Ads configs fetched');
}

async function update(req, res) {
  const config = await service.updateAdsConfig(req.body);
  return success(res, config, 'Ads config updated');
}

module.exports = { list, update };
