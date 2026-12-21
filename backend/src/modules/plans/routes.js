const express = require('express');
const asyncHandler = require('../../utils/asyncHandler');
const { authenticate } = require('../../middlewares/auth');
const { adminOnly } = require('../../middlewares/role');
const { validate } = require('../../middlewares/validate');
const controller = require('./controller');
const { idParamSchema, planBodySchema, planUpdateSchema } = require('./validation');

const planRoutes = express.Router();
planRoutes.get('/', asyncHandler(controller.list));

const adminPlanRoutes = express.Router();
adminPlanRoutes.use(authenticate, adminOnly);
adminPlanRoutes.get('/', asyncHandler(controller.adminList));
adminPlanRoutes.post('/', validate(planBodySchema), asyncHandler(controller.adminCreate));
adminPlanRoutes.put(
  '/:id',
  validate(idParamSchema, 'params'),
  validate(planUpdateSchema),
  asyncHandler(controller.adminUpdate)
);
adminPlanRoutes.delete(
  '/:id',
  validate(idParamSchema, 'params'),
  asyncHandler(controller.adminDelete)
);

module.exports = { planRoutes, adminPlanRoutes };
