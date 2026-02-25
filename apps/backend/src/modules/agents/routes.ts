import { Application } from 'express';
import vapiAgentsController from './controller';
import AuthMiddleware from '../../common/auth.middleware';
import { CommonRoutesConfig } from '../../common/routes.config';

export class VapiAgentsRoutes extends CommonRoutesConfig {
  constructor(app: Application) {
    super(app, 'VapiAgentsRoutes');
  }

  configureRoutes(): Application {
    this.app.post('/agents/create', AuthMiddleware.authorization, (req, res) =>
      vapiAgentsController.createAgent(req, res)
    );

    this.app.put('/agents/update', AuthMiddleware.authorization, (req, res) =>
      vapiAgentsController.updateAgent(req, res)
    );

    this.app.get('/agents/vapi-billing', AuthMiddleware.authorization, (req, res) =>
      vapiAgentsController.getVapiBilling(req, res)
    );

    this.app.get('/agents', AuthMiddleware.authorization, (req, res) => vapiAgentsController.getAllAgents(req, res));

    this.app.delete('/agents/:id', AuthMiddleware.authorization, (req, res) =>
      vapiAgentsController.deleteAgent(req, res)
    );

    this.app.post('/agents/webhook/call-end', (req, res) => vapiAgentsController.handleCallEndWebhook(req, res));

    return this.app;
  }
}
