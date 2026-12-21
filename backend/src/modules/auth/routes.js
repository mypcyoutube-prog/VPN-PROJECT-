const express = require('express');
const asyncHandler = require('../../utils/asyncHandler');
const { validate } = require('../../middlewares/validate');
const { authLimiter } = require('../../middlewares/rateLimit');
const controller = require('./controller');
const { deviceAuthSchema, adminLoginSchema, refreshSchema } = require('./validation');

const authRoutes = express.Router();
const adminAuthRoutes = express.Router();

authRoutes.post(
  '/device',
  authLimiter,
  validate(deviceAuthSchema),
  asyncHandler(controller.deviceAuth)
);

authRoutes.post(
  '/refresh',
  authLimiter,
  validate(refreshSchema),
  asyncHandler(controller.refresh)
);

adminAuthRoutes.post(
  '/login',
  authLimiter,
  validate(adminLoginSchema),
  asyncHandler(controller.adminLogin)
);

module.exports = { authRoutes, adminAuthRoutes };
