import { Request, Response } from 'express';
import { ApiResponse } from '../../types/response';
import { HttpStatusCode, ERRORS } from '../../constant';
import { CreateAutomatedActionDto, UpdateAutomatedActionDto, GetAllAutomatedActionsDto } from './dto';
import automatedActionService from './service';

class AutomatedActionController {
  async createAutomatedAction(req: Request, res: Response) {
    try {
      const dto: CreateAutomatedActionDto = {
        ...req.body
      };

      const result = await automatedActionService.createAutomatedAction(dto);

      const response: ApiResponse<typeof result> = {
        status: HttpStatusCode.CREATED,
        message: ERRORS.AUTOMATED_ACTION_CREATED_SUCCESS,
        data: result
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

  async updateAutomatedAction(req: Request, res: Response) {
    try {
      const dto: UpdateAutomatedActionDto = {
        ...req.body
      };

      const result = await automatedActionService.updateAutomatedAction(dto);

      const response: ApiResponse<typeof result> = {
        status: HttpStatusCode.OK,
        message: ERRORS.AUTOMATED_ACTION_UPDATED_SUCCESS,
        data: result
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

  async deleteAutomatedAction(req: Request, res: Response) {
    try {
      const { id } = req.params;

      const deleteResponse = await automatedActionService.deleteAutomatedAction(id);

      const response: ApiResponse<boolean> = {
        status: HttpStatusCode.OK,
        message: ERRORS.AUTOMATED_ACTION_DELETED_SUCCESS,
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

  async getAutomatedActionById(req: Request, res: Response) {
    try {
      const { id } = req.params;

      const result = await automatedActionService.getAutomatedActionById(id);

      const response: ApiResponse<typeof result> = {
        status: HttpStatusCode.OK,
        message: 'Automated action retrieved successfully',
        data: result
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

  async getAllAutomatedActions(req: Request, res: Response) {
    try {
      const dto: GetAllAutomatedActionsDto = {
        pageNo: parseInt(req.query.pageNo as string) || 1,
        pageSize: parseInt(req.query.pageSize as string) || 10
      };

      const result = await automatedActionService.getAllAutomatedActions(dto);

      const response: ApiResponse<typeof result> = {
        status: HttpStatusCode.OK,
        message: ERRORS.AUTOMATED_ACTIONS_FETCHED_SUCCESS,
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
}

export default new AutomatedActionController();
