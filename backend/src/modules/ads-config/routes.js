const express = require('express');
const asyncHandler = require('../../utils/asyncHandler');
const { authenticate } = require('../../middlewares/auth');
const { adminOnly } = require('../../middlewares/role');
const { validate } = require('../../middlewares/validate');
const controller = require('./controller');
const { adsConfigBodySchema } = require('./validation');

const adminAdsConfigRoutes = express.Router();
adminAdsConfigRoutes.use(authenticate, adminOnly);

adminAdsConfigRoutes.get('/', asyncHandler(controller.list));
adminAdsConfigRoutes.put('/', validate(adsConfigBodySchema), asyncHandler(controller.update));

module.exports = { adminAdsConfigRoutes };
