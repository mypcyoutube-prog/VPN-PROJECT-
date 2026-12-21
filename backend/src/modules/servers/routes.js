const express = require('express');
const asyncHandler = require('../../utils/asyncHandler');
const { authenticate } = require('../../middlewares/auth');
const { adminOnly } = require('../../middlewares/role');
const { validate } = require('../../middlewares/validate');
const controller = require('./controller');
const {
  idParamSchema,
  publicListQuerySchema,
  adminListQuerySchema,
  serverBodySchema,
  serverUpdateSchema,
  activeUpdateSchema,
  tierUpdateSchema,
  bulkActiveSchema,
} = require('./validation');

const serverRoutes = express.Router();
serverRoutes.use(authenticate);

serverRoutes.get(
  '/',
  validate(publicListQuerySchema, 'query'),
  asyncHandler(controller.list)
);
serverRoutes.get(
  '/:id/config',
  validate(idParamSchema, 'params'),
  asyncHandler(controller.getConfig)
);

const adminServerRoutes = express.Router();
adminServerRoutes.use(authenticate, adminOnly);

adminServerRoutes.get(
  '/',
  validate(adminListQuerySchema, 'query'),
  asyncHandler(controller.adminList)
);
adminServerRoutes.post(
  '/',
  validate(serverBodySchema),
  asyncHandler(controller.adminCreate)
);
adminServerRoutes.get(
  '/:id',
  validate(idParamSchema, 'params'),
  asyncHandler(controller.adminGet)
);
adminServerRoutes.put(
  '/:id',
  validate(idParamSchema, 'params'),
  validate(serverUpdateSchema),
  asyncHandler(controller.adminUpdate)
);
adminServerRoutes.delete(
  '/:id',
  validate(idParamSchema, 'params'),
  asyncHandler(controller.adminDelete)
);
adminServerRoutes.patch(
  '/:id/active',
  validate(idParamSchema, 'params'),
  validate(activeUpdateSchema),
  asyncHandler(controller.adminSetActive)
);
adminServerRoutes.patch(
  '/:id/tier',
  validate(idParamSchema, 'params'),
  validate(tierUpdateSchema),
  asyncHandler(controller.adminSetTier)
);
adminServerRoutes.post(
  '/bulk/active',
  validate(bulkActiveSchema),
  asyncHandler(controller.adminBulkSetActive)
);

module.exports = { serverRoutes, adminServerRoutes };
