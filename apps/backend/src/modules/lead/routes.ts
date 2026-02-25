import { Application } from 'express';
import leadController from './controller';
import AuthMiddleware from '../../common/auth.middleware';
import { CommonRoutesConfig } from '../../common/routes.config';

export class LeadRoutes extends CommonRoutesConfig {
  constructor(app: Application) {
    super(app, 'LeadRoutes');
  }

  configureRoutes(): Application {
    this.app.post('/leads/create', AuthMiddleware.authorization, (req, res) => leadController.createLead(req, res));

    this.app.post('/leads/bulk-create', AuthMiddleware.authorization, (req, res) =>
      leadController.bulkCreateLead(req, res)
    );

    this.app.get('/leads', AuthMiddleware.authorization, (req, res) => leadController.getAllLeads(req, res));

    this.app.put('/leads/update', AuthMiddleware.authorization, (req, res) => leadController.updateLead(req, res));

    this.app.delete('/leads/:id', AuthMiddleware.authorization, (req, res) => leadController.deleteLead(req, res));

    // Vapi tool endpoint - no authentication needed
    this.app.post('/tools/update-email', (req, res) => leadController.updateEmail(req, res));

    return this.app;
  }
}
