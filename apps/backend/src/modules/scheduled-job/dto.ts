export class ScheduledJobDto {
  job: string;
  payload: any;
  runId: string;
}

export class ScheduledJobResponseDto {
  ok: boolean;
  message?: string;
}

export class CreateScheduleDto {
  name: string;
  scheduleExpression: string;
  scheduleExpressionTimezone?: string;
  job: string;
  payload: any;
  runId: string;
}

export class ScheduleResponseDto {
  scheduleArn: string;
  name: string;
  message: string;
}

export class UpdateScheduleStateDto {
  name: string;
  state: 'ENABLED' | 'DISABLED';
}
