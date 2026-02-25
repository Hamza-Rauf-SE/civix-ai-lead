import {
  ScheduledJobDto,
  ScheduledJobResponseDto,
  CreateScheduleDto,
  ScheduleResponseDto,
  UpdateScheduleStateDto
} from './dto';

export interface IScheduledJobService {
  processScheduledJob(data: ScheduledJobDto): Promise<ScheduledJobResponseDto>;
}

export interface ISchedulerService {
  createSchedule(data: CreateScheduleDto): Promise<ScheduleResponseDto>;
  deleteSchedule(scheduleName: string): Promise<boolean>;
  updateScheduleState(data: UpdateScheduleStateDto): Promise<boolean>;
  enableSchedule(scheduleName: string): Promise<boolean>;
  disableSchedule(scheduleName: string): Promise<boolean>;
}
