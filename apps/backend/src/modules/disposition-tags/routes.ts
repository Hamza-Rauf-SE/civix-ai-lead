import { Application } from 'express';
import dispositionTagController from './controller';
import AuthMiddleware from '../../common/auth.middleware';
import { CommonRoutesConfig } from '../../common/routes.config';

export class DispositionTagsRoutes extends CommonRoutesConfig {
  constructor(app: Application) {
    super(app, 'DispositionTagsRoutes');
  }

  configureRoutes(): Application {
    this.app.post('/disposition-tags/create', AuthMiddleware.authorization, (req, res) =>
      dispositionTagController.createDispositionTag(req, res)
    );

    this.app.put('/disposition-tags/update', AuthMiddleware.authorization, (req, res) =>
      dispositionTagController.updateDispositionTag(req, res)
    );

    this.app.delete('/disposition-tags/:id', AuthMiddleware.authorization, (req, res) =>
      dispositionTagController.deleteDispositionTag(req, res)
    );

    this.app.get('/disposition-tags/:id', AuthMiddleware.authorization, (req, res) =>
      dispositionTagController.getDispositionTagById(req, res)
    );

    this.app.get('/disposition-tags', AuthMiddleware.authorization, (req, res) =>
      dispositionTagController.getAllDispositionTags(req, res)
    );

    this.app.post('/disposition-tags/assign-to-lead', AuthMiddleware.authorization, (req, res) =>
      dispositionTagController.assignDispositionTagToLead(req, res)
    );

    this.app.post('/disposition-tags/remove-from-lead', AuthMiddleware.authorization, (req, res) =>
      dispositionTagController.removeDispositionTagFromLead(req, res)
    );

    this.app.get('/disposition-tags/lead/:leadId', AuthMiddleware.authorization, (req, res) =>
      dispositionTagController.getDispositionTagsByLeadId(req, res)
    );

    return this.app;
  }
}
