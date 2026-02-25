import { In, LessThanOrEqual, Repository } from 'typeorm';
import SQSService, { QueueMessage } from '../../services/sqs.service';
import { ISchedulerService, ScheduledLeadsProcessResult, ScheduledLeadError } from './interface';
import dbManager from '../../db/manager';
import { Pipeline, LeadPipeline } from '../../db/entities';

class SchedulerService implements ISchedulerService {
  private pipelineRepository!: Repository<Pipeline>;
  private leadPipelineRepository!: Repository<LeadPipeline>;

  private async initialize(): Promise<void> {
    if (!this.pipelineRepository) {
      this.pipelineRepository = await dbManager.getRepository(Pipeline);
    }
    if (!this.leadPipelineRepository) {
      this.leadPipelineRepository = await dbManager.getRepository(LeadPipeline);
    }
  }

  async processScheduledLeads(scheduleDate?: Date): Promise<ScheduledLeadsProcessResult> {
    const targetDate = scheduleDate || new Date();

    try {
      await this.initialize();
      const pipelines = await this.pipelineRepository.find({
        where: { scheduleDateTime: LessThanOrEqual(targetDate) },
        order: { scheduleDateTime: 'ASC' },
        relations: ['agent']
      });

      let successCount = 0;
      let errorCount = 0;
      const errors: ScheduledLeadError[] = [];

      for (const pipeline of pipelines) {
        console.log(`Processing pipeline ${pipeline.id} - ${pipeline.name}`);
        const leadPipelines = await this.leadPipelineRepository.find({
          where: { pipelineId: pipeline.id },
          relations: [
            'lead',
            'lead.createdBy',
            'lead.createdBy.twilioSubaccount',
            'lead.createdBy.twilioSubaccount.phoneNumbers',
            'lead.createdBy.address',
            'lead.agent'
          ]
        });

        for (const lp of leadPipelines) {
          const lead = lp.lead as any;
          try {
            const user = lead.createdBy;

            if (!user?.twilioSubaccount?.phoneNumbers || user.twilioSubaccount.phoneNumbers.length === 0) {
              const errorMessage = `User ${user?.username || 'Unknown'} has no phone numbers configured. Skipping lead ${lead.id}.`;
              console.error(errorMessage);

              errors.push({
                leadId: lead.id,
                leadName: lead.name,
                leadPhone: lead.phone,
                error: 'No phone numbers configured',
                userId: user?.id,
                username: user?.username
              });
              errorCount++;
              continue;
            }

            const defaultPhoneNumber = user.twilioSubaccount.phoneNumbers.find((p: any) => p.isDefault);

            if (!defaultPhoneNumber || !defaultPhoneNumber.vapiPhoneNumber) {
              const errorMessage = `User ${user.username} has no default or VAPI-enabled phone number. Skipping lead ${lead.id}.`;
              console.error(errorMessage);

              errors.push({
                leadId: lead.id,
                leadName: lead.name,
                leadPhone: lead.phone,
                error: 'No default or VAPI-enabled phone number',
                userId: user.id,
                username: user.username
              });
              errorCount++;
              continue;
            }

            if (!user.address) {
              const errorMessage = `User ${user.username} has no address configured. Skipping lead ${lead.id}.`;
              console.error(errorMessage);

              errors.push({
                leadId: lead.id,
                leadName: lead.name,
                leadPhone: lead.phone,
                error: 'No address configured',
                userId: user.id,
                username: user.username
              });
              errorCount++;
              continue;
            }

            const agent = (pipeline as any).agent || lead.agent;

            const queueMessage: QueueMessage = {
              leadId: lead.id,
              phoneNumberId: defaultPhoneNumber.vapiPhoneNumber,
              leadPhone: lead.phone,
              leadEmail: lead.email,
              leadName: lead.name,
              agent,
              userId: lead.id,
              userFirstName: lead.name,
              userAddress: {
                address: lead.street,
                city: lead.city,
                state: lead.state,
                zipcode: lead.zip
              }
            };

            await SQSService.sendLeadToQueue(queueMessage);
            console.log(`Lead ${lead.id} queued from pipeline ${pipeline.id}.`);
            successCount++;
          } catch (error) {
            const errorMessage = `Failed to queue lead ${lead.id} from pipeline ${pipeline.id}: ${error instanceof Error ? error.message : String(error)}`;
            console.error(errorMessage);

            errors.push({
              leadId: lead.id,
              leadName: lead.name,
              leadPhone: lead.phone,
              error: errorMessage,
              userId: lead.createdBy?.id,
              username: lead.createdBy?.username
            });
            errorCount++;
          }
        }
      }

      const result: ScheduledLeadsProcessResult = {
        totalLeads: successCount + errorCount,
        successCount,
        errorCount,
        errors,
        processedAt: new Date()
      };

      console.log(`Scheduled leads processing completed. Successfully queued: ${successCount}, Errors: ${errorCount}`);

      return result;
    } catch (error) {
      console.error('Critical error in scheduled leads processing:', error);

      return {
        totalLeads: 0,
        successCount: 0,
        errorCount: 1,
        errors: [
          {
            leadId: 'unknown',
            error: `Critical processing error: ${error instanceof Error ? error.message : String(error)}`
          }
        ],
        processedAt: new Date()
      };
    }
  }
}

export default new SchedulerService();
