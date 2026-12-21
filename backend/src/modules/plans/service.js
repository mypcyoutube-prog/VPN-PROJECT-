const { db } = require('../../config/db');
const ApiError = require('../../utils/ApiError');

async function ensurePlan(id) {
  const plan = await db.plan.findUnique({ where: { id } });
  if (!plan) throw new ApiError(404, 'Plan not found');
  return plan;
}

async function listPublicPlans() {
  return db.plan.findMany({
    where: { isActive: true },
    orderBy: { price: 'asc' },
  });
}

async function adminListPlans() {
  return db.plan.findMany({ orderBy: { createdAt: 'desc' } });
}

async function createPlan(data) {
  return db.plan.create({ data });
}

async function updatePlan(id, data) {
  await ensurePlan(id);
  return db.plan.update({ where: { id }, data });
}

async function deletePlan(id) {
  await ensurePlan(id);
  await db.plan.delete({ where: { id } });
}

module.exports = {
  listPublicPlans,
  adminListPlans,
  ensurePlan,
  createPlan,
  updatePlan,
  deletePlan,
};
