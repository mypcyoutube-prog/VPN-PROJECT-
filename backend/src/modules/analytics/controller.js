const { success } = require('../../utils/apiResponse');
const service = require('./service');

async function logConnection(req, res) {
  const log = await service.logConnection(req.auth.sub, req.body);
  const message = req.body.action === 'connect' ? 'Connection started' : 'Connection ended';
  return success(res, log, message, req.body.action === 'connect' ? 201 : 200);
}

async function getAnalytics(req, res) {
  const analytics = await service.getAnalytics(req.query.days);
  return success(res, analytics, 'Analytics fetched');
}

module.exports = { logConnection, getAnalytics };
