const express = require('express');
const asyncHandler = require('../../utils/asyncHandler');
const { authenticate } = require('../../middlewares/auth');
const { adminOnly } = require('../../middlewares/role');
const { validate } = require('../../middlewares/validate');
const controller = require('./controller');
const { connectionBodySchema, analyticsQuerySchema } = require('./validation');

const connectionRoutes = express.Router();
connectionRoutes.use(authenticate);
connectionRoutes.post(
  '/',
  validate(connectionBodySchema),
  asyncHandler(controller.logConnection)
);

const adminAnalyticsRoutes = express.Router();
adminAnalyticsRoutes.use(authenticate, adminOnly);
adminAnalyticsRoutes.get(
  '/',
  validate(analyticsQuerySchema, 'query'),
  asyncHandler(controller.getAnalytics)
);

module.exports = { connectionRoutes, adminAnalyticsRoutes };
