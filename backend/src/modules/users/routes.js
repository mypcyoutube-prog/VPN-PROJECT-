const express = require('express');
const asyncHandler = require('../../utils/asyncHandler');
const { authenticate } = require('../../middlewares/auth');
const { adminOnly } = require('../../middlewares/role');
const { validate } = require('../../middlewares/validate');
const controller = require('./controller');
const { idParamSchema, userQuerySchema, userTierUpdateSchema } = require('./validation');

const adminUserRoutes = express.Router();
adminUserRoutes.use(authenticate, adminOnly);

adminUserRoutes.get(
  '/',
  validate(userQuerySchema, 'query'),
  asyncHandler(controller.list)
);
adminUserRoutes.patch(
  '/:id/tier',
  validate(idParamSchema, 'params'),
  validate(userTierUpdateSchema),
  asyncHandler(controller.setTier)
);

module.exports = { adminUserRoutes };
