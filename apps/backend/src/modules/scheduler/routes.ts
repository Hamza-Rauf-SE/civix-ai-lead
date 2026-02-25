import { Application } from 'express';
import SchedulerController from './controller';
import AuthMiddleware from '../../common/auth.middleware';
import { CommonRoutesConfig } from '../../common/routes.config';

export class SchedulerRoutes extends CommonRoutesConfig {
  constructor(app: Application) {
    super(app, 'SchedulerRoutes');
  }

  configureRoutes(): Application {
    this.app.post('/scheduler/process-leads', AuthMiddleware.authorization, (req, res) =>
      SchedulerController.processScheduledLeads(req, res)
    );

    return this.app;
  }
}
