import { Application } from 'express';
import PhoneNumberController from './controller';
import AuthMiddleware from '../../common/auth.middleware';
import { CommonRoutesConfig } from '../../common/routes.config';

export class PhoneNumberRoutes extends CommonRoutesConfig {
  constructor(app: Application) {
    super(app, 'PhoneNumberRoutes');
  }

  configureRoutes(): Application {
    this.app.post('/twilio/phone-number/purchase', AuthMiddleware.authorization, (req, res) =>
      PhoneNumberController.purchaseNumber(req, res)
    );

    this.app.get('/twilio/phone-numbers', AuthMiddleware.authorization, (req, res) =>
      PhoneNumberController.getAllPhoneNumbers(req, res)
    );

    this.app.put('/twilio/phone-number/update', AuthMiddleware.authorization, (req, res) =>
      PhoneNumberController.updatePhoneNumber(req, res)
    );
    this.app.post('/twilio/phone-number/vapi-outbound-call', AuthMiddleware.authorization, (req, res) =>
      PhoneNumberController.vapiOutboundCall(req, res)
    );

    return this.app;
  }
}
