const express = require('express');
const asyncHandler = require('../../utils/asyncHandler');
const { authenticate } = require('../../middlewares/auth');
const { adminOnly } = require('../../middlewares/role');
const { validate } = require('../../middlewares/validate');
const controller = require('./controller');
const { idParamSchema, sourceUpdateSchema, syncNowSchema } = require('./validation');

const adminSourceRoutes = express.Router();
adminSourceRoutes.use(authenticate, adminOnly);

adminSourceRoutes.get('/', asyncHandler(controller.list));
adminSourceRoutes.patch(
  '/:id',
  validate(idParamSchema, 'params'),
  validate(sourceUpdateSchema),
  asyncHandler(controller.update)
);
adminSourceRoutes.post(
  '/vpngate/sync-now',
  validate(syncNowSchema),
  asyncHandler(controller.syncNow)
);

module.exports = { adminSourceRoutes };
