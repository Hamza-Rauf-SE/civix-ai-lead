import { Application } from 'express';
import scheduledJobController from './controller';
import { CommonRoutesConfig } from '../../common/routes.config';
import { config } from '../../config/env';
import AuthMiddleware from '../../common/auth.middleware';

export class ScheduledJobRoutes extends CommonRoutesConfig {
  constructor(app: Application) {
    super(app, 'ScheduledJobRoutes');
  }

  configureRoutes(): Application {
    // EventBridge webhook endpoint (no auth middleware needed - uses X-EB-Auth header)
    this.app.post('/api/process-job', (req, res) => {
      // Check EventBridge authentication
      if (req.get('X-EB-Auth') !== config.EB_SHARED_SECRET) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      scheduledJobController.processScheduledJob(req, res);
    });

    // Job scheduling endpoints (require user authentication)
    this.app.post('/api/schedule/create', AuthMiddleware.authorization, (req, res) =>
      scheduledJobController.createSchedule(req, res)
    );

    this.app.post('/api/schedule/one-time', AuthMiddleware.authorization, (req, res) =>
      scheduledJobController.scheduleOneTimeJob(req, res)
    );

    this.app.delete('/api/schedule/:scheduleName', AuthMiddleware.authorization, (req, res) =>
      scheduledJobController.deleteSchedule(req, res)
    );

    this.app.put('/api/schedule/state', AuthMiddleware.authorization, (req, res) =>
      scheduledJobController.updateScheduleState(req, res)
    );

    this.app.put('/api/schedule/:scheduleName/enable', AuthMiddleware.authorization, (req, res) =>
      scheduledJobController.enableSchedule(req, res)
    );

    this.app.put('/api/schedule/:scheduleName/disable', AuthMiddleware.authorization, (req, res) =>
      scheduledJobController.disableSchedule(req, res)
    );

    return this.app;
  }
}
