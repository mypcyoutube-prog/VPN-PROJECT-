const { success } = require('../../utils/apiResponse');
const service = require('./service');

async function list(req, res) {
  return success(res, await service.listUsers(req.query), 'Users fetched');
}

async function setTier(req, res) {
  const user = await service.setUserTier(req.params.id, req.body);
  return success(res, user, `User tier set to ${user.tier}`);
}

module.exports = { list, setTier };
