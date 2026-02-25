import { Application } from 'express';
import authController from './controller';
import { CommonRoutesConfig } from '../../common/routes.config';

export class AuthRoutes extends CommonRoutesConfig {
  constructor(app: Application) {
    super(app, 'AuthRoutes');
  }

  configureRoutes(): Application {
    this.app.post('/auth/login', (req, res) => authController.login(req, res));
    this.app.post('/auth/register', (req, res) => authController.register(req, res));
    this.app.post('/auth/update_token', (req, res) => authController.updateAccessToken(req, res));
    return this.app;
  }
}
