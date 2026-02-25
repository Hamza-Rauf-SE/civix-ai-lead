import { CronJob } from './dto';
import * as cron from 'node-cron';
import LeadService from '../modules/lead/service';
import SQSService, { QueueMessage } from '../services/sqs.service';

const getTestCronPattern = (): string => {
  const now = new Date();
  const testTime = new Date(now.getTime() + 2 * 60 * 1000); // Add 2 minutes
  const minutes = testTime.getMinutes();
  const hours = testTime.getHours();

  console.log(`TEST MODE: Cron job scheduled to run at ${testTime.toLocaleTimeString()}`);
  return `${minutes} ${hours} * * *`; // Run once at the calculated time
};

const cronJobs: CronJob[] = [
  {
    pattern: process.env.NODE_ENV === 'production' ? '0 22 * * *' : getTestCronPattern(), // Production: 10 PM daily, Test: 2 minutes from start
    task: async () => {
      try {
        return;
        console.log('Daily VAPI calling cron job started: Searching for scheduled leads.');

        const leads = await LeadService.getScheduledLeads({ scheduleDate: new Date() });
        console.log(`Found ${leads.length} leads to queue for VAPI calls.`);

        let successCount = 0;
        let errorCount = 0;

        for (const lead of leads) {
          try {
            const user = lead.createdBy;

            if (!user?.twilioSubaccount?.phoneNumbers || user.twilioSubaccount.phoneNumbers.length === 0) {
              console.error(
                `User ${user?.username || 'Unknown'} has no phone numbers configured. Skipping lead ${lead.id}.`
              );
              errorCount++;
              continue;
            }

            const defaultPhoneNumber = user.twilioSubaccount.phoneNumbers.find((p) => p.isDefault);

            if (!defaultPhoneNumber || !defaultPhoneNumber.vapiPhoneNumber) {
              console.error(
                `User ${user.username} has no default or VAPI-enabled phone number. Skipping lead ${lead.id}.`
              );
              errorCount++;
              continue;
            }

            if (!user.address) {
              console.error(`User ${user.username} has no address configured. Skipping lead ${lead.id}.`);
              errorCount++;
              continue;
            }

            const queueMessage: QueueMessage = {
              leadId: lead.id,
              phoneNumberId: defaultPhoneNumber.vapiPhoneNumber,
              leadPhone: lead.phone,
              leadEmail: lead.email,
              leadName: lead.name,
              agent: lead.agent,
              userId: user.id,
              userFirstName: user.firstName,
              userAddress: {
                address: user.address.address,
                city: user.address.city,
                state: user.address.state,
                zipcode: user.address.zipcode
              }
            };

            await SQSService.sendLeadToQueue(queueMessage);
            console.log(`Lead ${lead.id} successfully queued for VAPI call.`);
            successCount++;
          } catch (error) {
            console.error(`Failed to queue lead ${lead.id}:`, error);
            errorCount++;
          }
        }

        console.log(`VAPI calling cron job completed. Successfully queued: ${successCount}, Errors: ${errorCount}`);
      } catch (error) {
        console.error('Critical error in VAPI calling cron job:', error);
      }
    }
  }
];

export const startCronJobs = () => {
  cronJobs.forEach(({ pattern, task }) => {
    cron.schedule(pattern, task).start();
  });
};
