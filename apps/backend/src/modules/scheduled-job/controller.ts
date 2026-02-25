import { Request, Response } from 'express';
import { ApiResponse } from '../../types/response';
import { HttpStatusCode, ERRORS } from '../../constant';
import { ScheduledJobDto, CreateScheduleDto, UpdateScheduleStateDto } from './dto';
import scheduledJobService from './service';
import schedulerService from './scheduler.service';

class ScheduledJobController {
  async processScheduledJob(req: Request, res: Response) {
    try {
      console.log('Request body:', req.body);

      const { job, payload, runId } = req.body || {};
      console.log('Job:', job);
      console.log('Payload:', payload);
      console.log('Run ID:', runId);

      const dto: ScheduledJobDto = {
        job,
        payload,
        runId
      };

      const result = await scheduledJobService.processScheduledJob(dto);

      const response: ApiResponse<typeof result> = {
        status: HttpStatusCode.OK,
        message: 'Job processed successfully',
        data: result
      };

      res.status(HttpStatusCode.OK).json(response);
    } catch (error: any) {
      console.error('Error processing scheduled job:', error);

      const response: ApiResponse<null> = {
        status: HttpStatusCode.INTERNAL_SERVER_ERROR,
        message: error.message || ERRORS.ERR_SOMETHING_WENT_WRONG,
        data: null
      };

      res.status(HttpStatusCode.INTERNAL_SERVER_ERROR).json(response);
    }
  }

  async createSchedule(req: Request, res: Response) {
    try {
      console.log('Creating schedule request:', req.body);

      const dto: CreateScheduleDto = {
        ...req.body
      };

      const result = await schedulerService.createSchedule(dto);

      const response: ApiResponse<typeof result> = {
        status: HttpStatusCode.CREATED,
        message: 'Schedule created successfully',
        data: result
      };

      res.status(HttpStatusCode.OK).json(response);
    } catch (error: any) {
      console.error('Error creating schedule:', error);

      const response: ApiResponse<null> = {
        status: HttpStatusCode.INTERNAL_SERVER_ERROR,
        message: error.message || ERRORS.ERR_SOMETHING_WENT_WRONG,
        data: null
      };

      res.status(HttpStatusCode.INTERNAL_SERVER_ERROR).json(response);
    }
  }

  async deleteSchedule(req: Request, res: Response) {
    try {
      const { scheduleName } = req.params;
      console.log('Deleting schedule:', scheduleName);

      const result = await schedulerService.deleteSchedule(scheduleName);

      const response: ApiResponse<{ deleted: boolean }> = {
        status: HttpStatusCode.OK,
        message: 'Schedule deleted successfully',
        data: { deleted: result }
      };

      res.status(HttpStatusCode.OK).json(response);
    } catch (error: any) {
      console.error('Error deleting schedule:', error);

      const response: ApiResponse<null> = {
        status: HttpStatusCode.INTERNAL_SERVER_ERROR,
        message: error.message || ERRORS.ERR_SOMETHING_WENT_WRONG,
        data: null
      };

      res.status(HttpStatusCode.INTERNAL_SERVER_ERROR).json(response);
    }
  }

  async scheduleOneTimeJob(req: Request, res: Response) {
    try {
      console.log('Scheduling one-time job:', req.body);

      const { name, scheduleTime, timezone, job, payload, runId } = req.body;

      const result = await schedulerService.scheduleOneTimeJob(name, scheduleTime, timezone, job, payload, runId);

      const response: ApiResponse<typeof result> = {
        status: HttpStatusCode.CREATED,
        message: 'One-time job scheduled successfully',
        data: result
      };

      res.status(HttpStatusCode.OK).json(response);
    } catch (error: any) {
      console.error('Error scheduling one-time job:', error);

      const response: ApiResponse<null> = {
        status: HttpStatusCode.INTERNAL_SERVER_ERROR,
        message: error.message || ERRORS.ERR_SOMETHING_WENT_WRONG,
        data: null
      };

      res.status(HttpStatusCode.INTERNAL_SERVER_ERROR).json(response);
    }
  }

  async updateScheduleState(req: Request, res: Response) {
    try {
      console.log('Updating schedule state:', req.body);

      const dto: UpdateScheduleStateDto = {
        ...req.body
      };

      const result = await schedulerService.updateScheduleState(dto);

      const response: ApiResponse<{ updated: boolean }> = {
        status: HttpStatusCode.OK,
        message: `Schedule ${dto.state.toLowerCase()} successfully`,
        data: { updated: result }
      };

      res.status(HttpStatusCode.OK).json(response);
    } catch (error: any) {
      console.error('Error updating schedule state:', error);

      const response: ApiResponse<null> = {
        status: HttpStatusCode.INTERNAL_SERVER_ERROR,
        message: error.message || ERRORS.ERR_SOMETHING_WENT_WRONG,
        data: null
      };

      res.status(HttpStatusCode.INTERNAL_SERVER_ERROR).json(response);
    }
  }

  async enableSchedule(req: Request, res: Response) {
    try {
      const { scheduleName } = req.params;
      console.log('Enabling schedule:', scheduleName);

      const result = await schedulerService.enableSchedule(scheduleName);

      const response: ApiResponse<{ enabled: boolean }> = {
        status: HttpStatusCode.OK,
        message: 'Schedule enabled successfully',
        data: { enabled: result }
      };

      res.status(HttpStatusCode.OK).json(response);
    } catch (error: any) {
      console.error('Error enabling schedule:', error);

      const response: ApiResponse<null> = {
        status: HttpStatusCode.INTERNAL_SERVER_ERROR,
        message: error.message || ERRORS.ERR_SOMETHING_WENT_WRONG,
        data: null
      };

      res.status(HttpStatusCode.INTERNAL_SERVER_ERROR).json(response);
    }
  }

  async disableSchedule(req: Request, res: Response) {
    try {
      const { scheduleName } = req.params;
      console.log('Disabling schedule:', scheduleName);

      const result = await schedulerService.disableSchedule(scheduleName);

      const response: ApiResponse<{ disabled: boolean }> = {
        status: HttpStatusCode.OK,
        message: 'Schedule disabled successfully',
        data: { disabled: result }
      };

      res.status(HttpStatusCode.OK).json(response);
    } catch (error: any) {
      console.error('Error disabling schedule:', error);

      const response: ApiResponse<null> = {
        status: HttpStatusCode.INTERNAL_SERVER_ERROR,
        message: error.message || ERRORS.ERR_SOMETHING_WENT_WRONG,
        data: null
      };

      res.status(HttpStatusCode.INTERNAL_SERVER_ERROR).json(response);
    }
  }
}

export default new ScheduledJobController();
