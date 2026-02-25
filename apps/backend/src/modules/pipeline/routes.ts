import { Application } from 'express';
import PipelineController from './controller';
import AuthMiddleware from '../../common/auth.middleware';
import { CommonRoutesConfig } from '../../common/routes.config';

export class PipelineRoutes extends CommonRoutesConfig {
  constructor(app: Application) {
    super(app, 'AuthRoutes');
  }

  configureRoutes(): Application {
    this.app.post('/pipeline/create', AuthMiddleware.authorization, (req, res) =>
      PipelineController.createPipeline(req, res)
    );

    this.app.get('/pipelines', AuthMiddleware.authorization, (req, res) =>
      PipelineController.getAllPipelines(req, res)
    );

    this.app.put('/pipeline/update', AuthMiddleware.authorization, (req, res) =>
      PipelineController.updatePipeline(req, res)
    );

    this.app.delete('/pipeline/:id', AuthMiddleware.authorization, (req, res) =>
      PipelineController.deletePipeline(req, res)
    );

    return this.app;
  }
}
