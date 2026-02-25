import { Application } from 'express';
import automatedActionController from './controller';
import AuthMiddleware from '../../common/auth.middleware';
import { CommonRoutesConfig } from '../../common/routes.config';

export class AutomatedActionsRoutes extends CommonRoutesConfig {
  constructor(app: Application) {
    super(app, 'AutomatedActionsRoutes');
  }

  configureRoutes(): Application {
    this.app.post('/automated-actions/create', AuthMiddleware.authorization, (req, res) =>
      automatedActionController.createAutomatedAction(req, res)
    );

    this.app.put('/automated-actions/update', AuthMiddleware.authorization, (req, res) =>
      automatedActionController.updateAutomatedAction(req, res)
    );

    this.app.delete('/automated-actions/:id', AuthMiddleware.authorization, (req, res) =>
      automatedActionController.deleteAutomatedAction(req, res)
    );

    this.app.get('/automated-actions/:id', AuthMiddleware.authorization, (req, res) =>
      automatedActionController.getAutomatedActionById(req, res)
    );

    this.app.get('/automated-actions', AuthMiddleware.authorization, (req, res) =>
      automatedActionController.getAllAutomatedActions(req, res)
    );

    return this.app;
  }
}
