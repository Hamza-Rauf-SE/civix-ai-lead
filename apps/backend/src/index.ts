import './db/manager';
import 'reflect-metadata';
import { env } from 'process';
import { createServer } from 'http';
import { Application } from 'express';
import setupLogger from './config/logger';
import configureExpress from './config/express';
import { AuthRoutes } from './modules/auth/routes';
import { LeadRoutes } from './modules/lead/routes';
import { TwilioRoutes } from './modules/twilio/routes';
import { VapiAgentsRoutes } from './modules/agents/routes';
import { startCronJobs } from './jobs/schedule_ai_calling';
import { PipelineRoutes } from './modules/pipeline/routes';
import { CommonRoutesConfig } from './common/routes.config';
import { SchedulerRoutes } from './modules/scheduler/routes';
import { PhoneNumberRoutes } from './modules/phone-numbers/routes';
import { AutomatedActionsRoutes } from './modules/automated-actions/routes';
import { DispositionTagsRoutes } from './modules/disposition-tags/routes';
import { ScheduledJobRoutes } from './modules/scheduled-job/routes';

const logger = setupLogger('app');

const configureRoutes = (app: Application): Array<CommonRoutesConfig> => {
  const routes: Array<CommonRoutesConfig> = [];
  routes.push(new AuthRoutes(app));
  routes.push(new LeadRoutes(app));
  routes.push(new TwilioRoutes(app));
  routes.push(new PhoneNumberRoutes(app));
  routes.push(new VapiAgentsRoutes(app));
  routes.push(new SchedulerRoutes(app));
  routes.push(new PipelineRoutes(app));
  routes.push(new AutomatedActionsRoutes(app));
  routes.push(new DispositionTagsRoutes(app));
  routes.push(new ScheduledJobRoutes(app));
  return routes;
};

const initializeApp = async () => {
  const port = env.PORT || 5001;

  const app = configureExpress({ logger });

  app.get('/', (req, res) => {
    res.send('Hello World!');
  });

  app.get('/healthz', (req, res) => {
    res.status(200).send('OK');
  });

  const server = createServer(app);
  module.exports = server;

  server.listen(port, () => {
    logger.info(`Server listening on port: ${port}`);
    startCronJobs();
  });

  configureRoutes(app).forEach((route: CommonRoutesConfig) => {
    logger.info(`Routes configured for ${route.getName()}`);
  });
};

initializeApp().catch((error) => logger.error(error));
