const { success } = require('../../utils/apiResponse');
const service = require('./service');
const adsConfigService = require('../ads-config/service');

async function get(req, res) {
  return success(res, await service.ensureAppConfig(), 'App config fetched');
}

async function update(req, res) {
  const config = await service.updateAppConfig(req.body);
  return success(res, config, 'App config updated');
}

// One call for the mobile app: ads IDs per platform + app-wide settings.
async function publicConfig(req, res) {
  const [app, adsConfigs] = await Promise.all([
    service.ensureAppConfig(),
    adsConfigService.listAdsConfigs(),
  ]);

  const ads = { ANDROID: null, IOS: null };
  for (const config of adsConfigs) ads[config.platform] = config;

  return success(
    res,
    {
      app: {
        minVersion: app.minVersion,
        maintenanceMode: app.maintenanceMode,
        maintenanceMessage: app.maintenanceMessage,
        privacyUrl: app.privacyUrl,
        termsUrl: app.termsUrl,
      },
      ads,
    },
    'App config fetched'
  );
}

module.exports = { get, update, publicConfig };
