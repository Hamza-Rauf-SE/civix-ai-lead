import { Request, Response } from 'express';
import { ApiResponse } from '../../types/response';
import { HttpStatusCode, ERRORS } from '../../constant';
import {
  CreateDispositionTagDto,
  UpdateDispositionTagDto,
  GetAllDispositionTagsDto,
  AssignDispositionTagToLeadDto,
  RemoveDispositionTagFromLeadDto
} from './dto';
import dispositionTagService from './service';

class DispositionTagController {
  async createDispositionTag(req: Request, res: Response) {
    try {
      const dto: CreateDispositionTagDto = {
        ...req.body
      };

      const result = await dispositionTagService.createDispositionTag(dto);

      const response: ApiResponse<typeof result> = {
        status: HttpStatusCode.CREATED,
        message: ERRORS.DISPOSITION_TAG_CREATED_SUCCESS,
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

  async updateDispositionTag(req: Request, res: Response) {
    try {
      const dto: UpdateDispositionTagDto = {
        ...req.body
      };

      const result = await dispositionTagService.updateDispositionTag(dto);

      const response: ApiResponse<typeof result> = {
        status: HttpStatusCode.OK,
        message: ERRORS.DISPOSITION_TAG_UPDATED_SUCCESS,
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

  async deleteDispositionTag(req: Request, res: Response) {
    try {
      const { id } = req.params;

      const deleteResponse = await dispositionTagService.deleteDispositionTag(id);

      const response: ApiResponse<boolean> = {
        status: HttpStatusCode.OK,
        message: ERRORS.DISPOSITION_TAG_DELETED_SUCCESS,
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

  async getDispositionTagById(req: Request, res: Response) {
    try {
      const { id } = req.params;

      const result = await dispositionTagService.getDispositionTagById(id);

      const response: ApiResponse<typeof result> = {
        status: HttpStatusCode.OK,
        message: 'Disposition tag retrieved successfully',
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

  async getAllDispositionTags(req: Request, res: Response) {
    try {
      const dto: GetAllDispositionTagsDto = {
        pageNo: parseInt(req.query.pageNo as string) || 1,
        pageSize: parseInt(req.query.pageSize as string) || 10,
        search: req.query.search as string,
        automatedActionId: req.query.automatedActionId as string
      };

      const result = await dispositionTagService.getAllDispositionTags(dto);

      const response: ApiResponse<typeof result> = {
        status: HttpStatusCode.OK,
        message: ERRORS.DISPOSITION_TAGS_FETCHED_SUCCESS,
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

  async assignDispositionTagToLead(req: Request, res: Response) {
    try {
      const dto: AssignDispositionTagToLeadDto = {
        ...req.body
      };

      const result = await dispositionTagService.assignDispositionTagToLead(dto);

      const response: ApiResponse<boolean> = {
        status: HttpStatusCode.OK,
        message: 'Disposition tag assigned to lead successfully',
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

  async removeDispositionTagFromLead(req: Request, res: Response) {
    try {
      const dto: RemoveDispositionTagFromLeadDto = {
        ...req.body
      };

      const result = await dispositionTagService.removeDispositionTagFromLead(dto);

      const response: ApiResponse<boolean> = {
        status: HttpStatusCode.OK,
        message: 'Disposition tag removed from lead successfully',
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

  async getDispositionTagsByLeadId(req: Request, res: Response) {
    try {
      const { leadId } = req.params;

      const result = await dispositionTagService.getDispositionTagsByLeadId(leadId);

      const response: ApiResponse<typeof result> = {
        status: HttpStatusCode.OK,
        message: 'Disposition tags retrieved for lead successfully',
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
}

export default new DispositionTagController();
