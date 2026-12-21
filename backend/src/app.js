const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');
const env = require('./config/env');
const { apiLimiter } = require('./middlewares/rateLimit');
const { notFound, errorHandler } = require('./middlewares/error');
const { authRoutes, adminAuthRoutes } = require('./modules/auth/routes');
const { serverRoutes, adminServerRoutes } = require('./modules/servers/routes');
const { adminSourceRoutes } = require('./modules/sources/routes');
const { adminAdsConfigRoutes } = require('./modules/ads-config/routes');
const { configRoutes, adminAppConfigRoutes } = require('./modules/app-config/routes');
const { planRoutes, adminPlanRoutes } = require('./modules/plans/routes');
const { adminUserRoutes } = require('./modules/users/routes');
const { connectionRoutes, adminAnalyticsRoutes } = require('./modules/analytics/routes');
const logger = require('./utils/logger').createLogger('http');

const app = express();

app.use(helmet());
app.use(cors({ origin: env.corsOrigins, credentials: true }));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: false }));
app.use(morgan(env.isProduction ? 'combined' : 'dev', {
  stream: { write: (message) => logger.info(message.trim()) },
}));

app.use(`/api/${env.API_VERSION}`, apiLimiter);

app.use(`/api/${env.API_VERSION}/auth`, authRoutes);
app.use(`/api/${env.API_VERSION}/admin/auth`, adminAuthRoutes);
app.use(`/api/${env.API_VERSION}/servers`, serverRoutes);
app.use(`/api/${env.API_VERSION}/admin/servers`, adminServerRoutes);
app.use(`/api/${env.API_VERSION}/admin/sources`, adminSourceRoutes);
app.use(`/api/${env.API_VERSION}/admin/ads-config`, adminAdsConfigRoutes);
app.use(`/api/${env.API_VERSION}/config`, configRoutes);
app.use(`/api/${env.API_VERSION}/admin/app-config`, adminAppConfigRoutes);
app.use(`/api/${env.API_VERSION}/plans`, planRoutes);
app.use(`/api/${env.API_VERSION}/admin/plans`, adminPlanRoutes);
app.use(`/api/${env.API_VERSION}/admin/users`, adminUserRoutes);
app.use(`/api/${env.API_VERSION}/connections`, connectionRoutes);
app.use(`/api/${env.API_VERSION}/admin/analytics`, adminAnalyticsRoutes);

// Feature routers are mounted here as the modules are added in later phases.
app.get('/health', (req, res) => {
  res.json({ success: true, message: 'OK', data: { status: 'up' } });
});

app.use(notFound);
app.use(errorHandler);

module.exports = app;
