const { success } = require('../../utils/apiResponse');
const service = require('./service');

async function deviceAuth(req, res) {
  const result = await service.registerOrLoginByDevice(req.body.deviceId);
  return success(res, result, 'Device authenticated');
}

async function adminLogin(req, res) {
  const { email, password } = req.body;
  const result = await service.loginAdmin(email, password);
  return success(res, result, 'Admin login successful');
}

async function refresh(req, res) {
  const tokens = await service.refreshTokens(req.body.refreshToken);
  return success(res, { tokens }, 'Tokens refreshed');
}

module.exports = { deviceAuth, adminLogin, refresh };
