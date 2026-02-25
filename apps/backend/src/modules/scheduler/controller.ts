import { Request, Response } from 'express';
import SchedulerService from './service';
import { ApiResponse } from '../../types/response';
import { HttpStatusCode, ERRORS } from '../../constant';
import { ProcessScheduledLeadsDto, GetScheduledLeadsDto } from './dto';

class SchedulerController {
  async processScheduledLeads(req: Request, res: Response) {
    try {
      const dto: ProcessScheduledLeadsDto = req.body;
      const scheduleDate = dto?.scheduleDate ? new Date(dto.scheduleDate) : new Date();

      const result = await SchedulerService.processScheduledLeads(scheduleDate);

      const response: ApiResponse<typeof result> = {
        status: HttpStatusCode.OK,
        message: `Processed ${result.totalLeads} scheduled leads. Success: ${result.successCount}, Errors: ${result.errorCount}`,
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

export default new SchedulerController();
