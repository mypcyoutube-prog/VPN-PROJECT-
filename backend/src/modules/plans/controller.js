const { success } = require('../../utils/apiResponse');
const service = require('./service');

async function list(req, res) {
  return success(res, await service.listPublicPlans(), 'Plans fetched');
}

async function adminList(req, res) {
  return success(res, await service.adminListPlans(), 'Plans fetched');
}

async function adminCreate(req, res) {
  const plan = await service.createPlan(req.body);
  return success(res, plan, 'Plan created', 201);
}

async function adminUpdate(req, res) {
  const plan = await service.updatePlan(req.params.id, req.body);
  return success(res, plan, 'Plan updated');
}

async function adminDelete(req, res) {
  await service.deletePlan(req.params.id);
  return success(res, null, 'Plan deleted');
}

module.exports = { list, adminList, adminCreate, adminUpdate, adminDelete };
