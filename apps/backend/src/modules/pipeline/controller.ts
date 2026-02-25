import PipelineService from './service';
import { Request, Response } from 'express';
import { ApiResponse } from '../../types/response';
import { HttpStatusCode, ERRORS } from '../../constant';
import { GetAllPipelinesDto, UpdatePipelineDto } from './dto';

class PipelineController {
  async createPipeline(req: Request, res: Response) {
    try {
      const pipeline = await PipelineService.createPipeline(req.body);
      const response: ApiResponse<typeof pipeline> = {
        status: HttpStatusCode.CREATED,
        message: ERRORS.PIPELINE_CREATED_SUCCESS,
        data: pipeline
      };
      res.status(HttpStatusCode.CREATED).json(response);
    } catch (error: any) {
      const status = error.httpCode || HttpStatusCode.INTERNAL_SERVER_ERROR;
      const response: ApiResponse<null> = {
        status,
        message: error.message || ERRORS.ERR_SOMETHING_WENT_WRONG
      };
      res.status(status).json(response);
    }
  }
  async getAllPipelines(req: Request, res: Response) {
    try {
      const user = req.user;
      const dto: GetAllPipelinesDto = {
        pageNo: parseInt(req.query.pageNo as string) || 1,
        pageSize: parseInt(req.query.pageSize as string) || 10
      };
      const result = await PipelineService.getAllPipelines(dto, user.id);
      const response: ApiResponse<typeof result> = {
        status: HttpStatusCode.OK,
        message: ERRORS.PIPELINES_FETCHED_SUCCESS,
        data: result
      };
      res.status(HttpStatusCode.OK).json(response);
    } catch (error: any) {
      const response: ApiResponse<null> = {
        status: HttpStatusCode.INTERNAL_SERVER_ERROR,
        message: error.message || ERRORS.ERR_SOMETHING_WENT_WRONG,
        data: null
      };
      res.status(HttpStatusCode.INTERNAL_SERVER_ERROR).json(response);
    }
  }

  async deletePipeline(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const deleteResponse = await PipelineService.deletePipeline(id);
      const response: ApiResponse<boolean> = {
        status: HttpStatusCode.OK,
        message: ERRORS.PIPELINE_DELETED_SUCCESS,
        data: deleteResponse
      };
      res.status(HttpStatusCode.OK).json(response);
    } catch (error: any) {
      const status = error.httpCode || HttpStatusCode.INTERNAL_SERVER_ERROR;
      const response: ApiResponse<null> = {
        status,
        message: error.message || ERRORS.ERR_SOMETHING_WENT_WRONG,
        data: null
      };
      res.status(status).json(response);
    }
  }

  async updatePipeline(req: Request, res: Response) {
    try {
      const dto: UpdatePipelineDto = {
        ...req.body
      };
      const pipeline = await PipelineService.updatePipeline(dto);
      const response: ApiResponse<typeof pipeline> = {
        status: HttpStatusCode.OK,
        message: ERRORS.PIPELINE_UPDATED_SUCCESS,
        data: pipeline
      };
      res.status(HttpStatusCode.OK).json(response);
    } catch (error: any) {
      const status = error.httpCode || HttpStatusCode.INTERNAL_SERVER_ERROR;
      const response: ApiResponse<null> = {
        status,
        message: error.message || ERRORS.ERR_SOMETHING_WENT_WRONG,
        data: null
      };
      res.status(status).json(response);
    }
  }
}

export default new PipelineController();
