import {
  SchedulerClient,
  CreateScheduleCommand,
  DeleteScheduleCommand,
  UpdateScheduleCommand,
  GetScheduleCommand
} from '@aws-sdk/client-scheduler';
import { config } from '../../config/env';
import { ISchedulerService } from './interface';
import { CreateScheduleDto, ScheduleResponseDto, UpdateScheduleStateDto } from './dto';

class SchedulerService implements ISchedulerService {
  private client: SchedulerClient;

  constructor() {
    if (!process.env.AWS_ACCESS_KEY_ID) {
      throw new Error('AWS_ACCESS_KEY_ID environment variable is required');
    }
    if (!process.env.AWS_SECRET_ACCESS_KEY) {
      throw new Error('AWS_SECRET_ACCESS_KEY environment variable is required');
    }

    console.log('🔧 Initializing EventBridge Scheduler Client----');

    this.client = new SchedulerClient({
      region: config.AWS_REGION || 'us-east-2',
      credentials: {
        accessKeyId: config.AWS_ACCESS_KEY_ID,
        secretAccessKey: config.AWS_SECRET_ACCESS_KEY
      }
    });
  }

  async createSchedule(data: CreateScheduleDto): Promise<ScheduleResponseDto> {
    try {
      console.log('Creating schedule:', data.name);

      const command = new CreateScheduleCommand({
        Name: data.name,
        ScheduleExpression: data.scheduleExpression,
        ScheduleExpressionTimezone: data.scheduleExpressionTimezone || 'UTC',
        FlexibleTimeWindow: { Mode: 'OFF' },
        ActionAfterCompletion: 'DELETE',
        Target: {
          Arn: config.EVENTBRIDGE_LAMBDA_ARN,
          RoleArn: config.EVENTBRIDGE_SCHEDULER_ROLE_ARN,
          Input: JSON.stringify({
            job: data.job,
            payload: data.payload,
            runId: data.runId
          })
        },
        State: 'ENABLED'
      });

      const result = await this.client.send(command);

      console.log(`Schedule ${data.name} created successfully. ARN: ${result.ScheduleArn}`);

      return {
        scheduleArn: result.ScheduleArn || '',
        name: data.name,
        message: 'Schedule created successfully'
      };
    } catch (error) {
      console.error('Error creating schedule:', error);
      throw error;
    }
  }

  async deleteSchedule(scheduleName: string): Promise<boolean> {
    try {
      console.log('Deleting schedule:', scheduleName);

      const command = new DeleteScheduleCommand({
        Name: scheduleName
      });

      await this.client.send(command);
      console.log(`Schedule ${scheduleName} deleted successfully`);

      return true;
    } catch (error) {
      console.error('Error deleting schedule:', error);
      throw error;
    }
  }

  async scheduleOneTimeJob(
    name: string,
    scheduleTime: string,
    timezone: string,
    job: string,
    payload: any,
    runId: string
  ): Promise<ScheduleResponseDto> {
    const scheduleData: CreateScheduleDto = {
      name,
      scheduleExpression: scheduleTime,
      scheduleExpressionTimezone: timezone,
      job,
      payload,
      runId
    };

    return this.createSchedule(scheduleData);
  }

  async scheduleRecurringJob(
    name: string,
    cronExpression: string,
    timezone: string,
    job: string,
    payload: any,
    runId: string
  ): Promise<ScheduleResponseDto> {
    const scheduleData: CreateScheduleDto = {
      name,
      scheduleExpression: `cron(${cronExpression})`,
      scheduleExpressionTimezone: timezone,
      job,
      payload,
      runId
    };

    return this.createSchedule(scheduleData);
  }

  async updateScheduleState(data: UpdateScheduleStateDto): Promise<boolean> {
    try {
      console.log(`Updating schedule ${data.name} state to ${data.state}`);
      const getCommand = new GetScheduleCommand({
        Name: data.name
      });

      const existingSchedule = await this.client.send(getCommand);

      if (!existingSchedule) {
        throw new Error(`Schedule ${data.name} not found`);
      }

      const updateCommand = new UpdateScheduleCommand({
        Name: data.name,
        ScheduleExpression: existingSchedule.ScheduleExpression!,
        ScheduleExpressionTimezone: existingSchedule.ScheduleExpressionTimezone,
        FlexibleTimeWindow: existingSchedule.FlexibleTimeWindow!,
        Target: existingSchedule.Target!,
        State: data.state,
        ActionAfterCompletion: existingSchedule.ActionAfterCompletion
      });

      await this.client.send(updateCommand);
      console.log(`Schedule ${data.name} state updated to ${data.state} successfully`);

      return true;
    } catch (error) {
      console.error('Error updating schedule state:', error);
      throw error;
    }
  }

  async enableSchedule(scheduleName: string): Promise<boolean> {
    return this.updateScheduleState({ name: scheduleName, state: 'ENABLED' });
  }

  async disableSchedule(scheduleName: string): Promise<boolean> {
    return this.updateScheduleState({ name: scheduleName, state: 'DISABLED' });
  }
}

export default new SchedulerService();
