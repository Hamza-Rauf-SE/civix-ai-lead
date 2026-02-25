import { IScheduledJobService } from './interface';
import { ScheduledJobDto, ScheduledJobResponseDto } from './dto';
import twilioService from '../twilio/service';
import config from '../../config/env';

class ScheduledJobService implements IScheduledJobService {
  async processScheduledJob(data: ScheduledJobDto): Promise<ScheduledJobResponseDto> {
    console.log('Received scheduled job:', data);
    console.log('Job:', data.job);
    console.log('Payload:', data.payload);
    console.log('Run ID:', data.runId);

    // Return response immediately for Lambda function timeout
    const response = {
      ok: true,
      message: 'Job received and queued for processing'
    };

    // Process job asynchronously in the background
    this.processJobAsync(data).catch((error) => {
      console.error('Error processing job asynchronously:', error);
    });

    return response;
  }

  private async processJobAsync(data: ScheduledJobDto): Promise<void> {
    try {
      console.log('Starting background processing for job:', data.runId);
      console.log('Job type:', data.job);
      console.log('Payload:', data.payload);

      // Handle different job types
      switch (data.job) {
        case 'send_sms':
          await this.processSmsJob(data.payload);
          break;
        default:
          console.log(`Unknown job type: ${data.job}, skipping processing`);
      }

      console.log('Background processing completed for job:', data.runId);
    } catch (error) {
      console.error('Background processing failed for job:', data.runId, error);
      // TODO: Implement retry logic or dead letter queue handling
      throw error;
    }
  }

  /**
   * Process SMS job
   */
  private async processSmsJob(payload: any): Promise<void> {
    try {
      const { leadId, leadPhone, smsText, automatedActionId } = payload;

      if (!leadPhone || !smsText) {
        throw new Error('Missing required SMS data: leadPhone or smsText');
      }

      if (!config.TWILIO_ACCOUNT_SID || !config.TWILIO_AUTH_TOKEN) {
        throw new Error('Twilio credentials not configured');
      }

      if (!config.TWILIO_NUMBER) {
        throw new Error('Twilio phone number not configured');
      }

      // Send SMS using Twilio
      await twilioService.sendSms({
        body: smsText,
        to: leadPhone,
        from: config.TWILIO_NUMBER
      });

      console.log(`Scheduled SMS sent successfully to ${leadPhone} for lead ${leadId}`);
    } catch (error: any) {
      console.error('Error processing SMS job:', error);
      throw new Error(`Failed to process SMS job: ${error.message}`);
    }
  }
}

export default new ScheduledJobService();
