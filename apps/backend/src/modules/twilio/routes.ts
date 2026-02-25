import { Application } from 'express';
import TwilioController from './controller';
import AuthMiddleware from '../../common/auth.middleware';
import { CommonRoutesConfig } from '../../common/routes.config';

export class TwilioRoutes extends CommonRoutesConfig {
  constructor(app: Application) {
    super(app, 'TwilioRoutes');
  }

  configureRoutes(): Application {
    this.app.get('/twilio/token', AuthMiddleware.authorization, (req, res) => TwilioController.generateToken(req, res));
    this.app.get('/twilio/billing', AuthMiddleware.authorization, (req, res) => TwilioController.getBilling(req, res));
    // this.app.post('/twilio/sms', (req, res) => TwilioController.sendSms(req, res));

    this.app.post('/twilio/voice', (req, res) => TwilioController.voice(req, res));
    this.app.post('/twilio/dial-action', (req, res) => TwilioController.dialActionStatus(req, res));
    this.app.post('/twilio/call-status', (req, res) => TwilioController.callStatus(req, res));
    return this.app;
  }
}
