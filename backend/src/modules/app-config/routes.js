const express = require('express');
const asyncHandler = require('../../utils/asyncHandler');
const { authenticate } = require('../../middlewares/auth');
const { adminOnly } = require('../../middlewares/role');
const { validate } = require('../../middlewares/validate');
const controller = require('./controller');
const { appConfigBodySchema } = require('./validation');

const configRoutes = express.Router();
configRoutes.get('/', asyncHandler(controller.publicConfig));

const adminAppConfigRoutes = express.Router();
adminAppConfigRoutes.use(authenticate, adminOnly);
adminAppConfigRoutes.get('/', asyncHandler(controller.get));
adminAppConfigRoutes.put(
  '/',
  validate(appConfigBodySchema),
  asyncHandler(controller.update)
);

module.exports = { configRoutes, adminAppConfigRoutes };
