import SQSService, { QueueMessage } from '../services/sqs.service';
import PhoneNumberService from '../modules/phone-numbers/service';
import { VapiCallDto } from '../modules/phone-numbers/dto';
import { UserDto } from '../modules/auth/dto';
import dbManager from '../db/manager';
import { Lead } from '../db/entities';

const DELAY_BETWEEN_CALLS = parseInt(process.env.VAPI_CALL_DELAY_MINUTES || '3') * 60 * 1000;
const MAX_RETRY_ATTEMPTS = 3;
const POLLING_INTERVAL = 10 * 1000;

class VapiQueueProcessor {
  private isProcessing: boolean = false;
  private shouldStop: boolean = false;

  /**
   * Start the queue processor
   */
  async start(): Promise<void> {
    console.log('VAPI Queue Processor started. Waiting for messages...');
    this.shouldStop = false;

    while (!this.shouldStop) {
      try {
        await this.processMessages();
        if (!this.isProcessing) {
          await this.delay(POLLING_INTERVAL);
        }
      } catch (error) {
        console.error('Error in queue processor main loop:', error);
        await this.delay(POLLING_INTERVAL);
      }
    }

    console.log('VAPI Queue Processor stopped.');
  }

  /**
   * Stop the queue processor
   */
  stop(): void {
    console.log('VAPI Queue Processor stopping...');
    this.shouldStop = true;
  }

  /**
   * Process messages from the queue
   */
  private async processMessages(): Promise<void> {
    try {
      const messages = await SQSService.receiveMessages(1);

      if (!messages || messages.length === 0) {
        this.isProcessing = false;
        return;
      }

      this.isProcessing = true;

      for (const message of messages) {
        await this.processMessage(message);
      }

      this.isProcessing = false;
    } catch (error) {
      console.error('Error processing messages:', error);
      this.isProcessing = false;
      throw error;
    }
  }

  /**
   * Process a single message (VAPI call)
   */
  private async processMessage(message: any): Promise<void> {
    let queueMessage: QueueMessage;
    let attempt = 0;

    try {
      queueMessage = JSON.parse(message.Body);
      console.log(`Processing VAPI call for lead ${queueMessage.leadId}`);

      // if (!this.isValidQueueMessage(queueMessage)) {
      //   console.error(`Invalid message structure for lead ${queueMessage}. Deleting message.`);
      //   await SQSService.deleteMessage(message.ReceiptHandle);
      //   return;
      // }
      while (attempt < MAX_RETRY_ATTEMPTS) {
        attempt++;

        try {
          await this.makeVapiCall(queueMessage);
          console.log(`VAPI call successful for lead ${queueMessage.leadId} on attempt ${attempt}`);
          await SQSService.deleteMessage(message.ReceiptHandle);
          if (!this.shouldStop) {
            console.log(`Waiting ${DELAY_BETWEEN_CALLS / 1000} seconds before processing next call...`);
            await this.delay(DELAY_BETWEEN_CALLS);
          }
          return;
        } catch (error) {
          console.error(`VAPI call failed for lead ${queueMessage.leadId} on attempt ${attempt}:`, error);
          if (attempt === MAX_RETRY_ATTEMPTS) {
            console.error(
              `Max retry attempts reached for lead ${queueMessage.leadId}. Moving to dead letter queue or logging for manual review.`
            );
            await this.logFailedCall(queueMessage, error as Error);
            await SQSService.deleteMessage(message.ReceiptHandle);
          } else {
            const retryDelay = Math.pow(2, attempt) * 1000; // 2s, 4s, 8s...
            console.log(`Retrying in ${retryDelay / 1000} seconds...`);
            await this.delay(retryDelay);
          }
        }
      }
    } catch (error) {
      console.error('Error processing message:', error);

      // If we can't even parse the message, delete it
      try {
        await SQSService.deleteMessage(message.ReceiptHandle);
      } catch (deleteError) {
        console.error('Error deleting invalid message:', deleteError);
      }
    }
  }

  /**
   * Make the actual VAPI call
   */
  private async makeVapiCall(queueMessage: QueueMessage): Promise<void> {
    try {
      const userDto: UserDto = {
        id: queueMessage.userId,
        firstName: queueMessage.userFirstName,
        userAddress: queueMessage.userAddress
      } as UserDto;
      const result = await PhoneNumberService.vapiOutboundCall(queueMessage, userDto);
      console.log(`VAPI call initiated successfully for lead ${queueMessage.leadId}. Call ID: ${result?.id || 'N/A'}`);

      if (result?.id) {
        try {
          const leadRepository = await dbManager.getRepository(Lead);
          await leadRepository.update(
            { id: queueMessage.leadId },
            {
              vapiCallId: result.id,
              lastCalled: new Date()
            }
          );
          console.log(`Updated lead ${queueMessage.leadId} with VAPI call ID: ${result.id} and lastCalled timestamp`);
        } catch (error) {
          console.error(`Failed to update lead ${queueMessage.leadId} with call ID:`, error);
        }
      }
    } catch (error) {
      console.error(`VAPI call failed for lead ${queueMessage.leadId}:`, error);
      throw error;
    }
  }

  /**
   * Validate queue message structure
   */
  private isValidQueueMessage(message: any): message is QueueMessage {
    return (
      message &&
      typeof message.leadId === 'string' &&
      typeof message.phoneNumberId === 'string' &&
      typeof message.leadPhone === 'string' &&
      typeof message.leadEmail === 'string' &&
      typeof message.userId === 'string' &&
      typeof message.leadName === 'string' &&
      typeof message.agent === 'object' &&
      message.agent !== null &&
      typeof message.agent.id === 'string' &&
      typeof message.agent.name === 'string' &&
      typeof message.agent.question === 'string' &&
      typeof message.agent.firstMessage === 'string' &&
      typeof message.agent.voice === 'string' &&
      message.userAddress &&
      typeof message.userAddress.address === 'string' &&
      typeof message.userAddress.city === 'string' &&
      typeof message.userAddress.state === 'string' &&
      typeof message.userAddress.zipcode === 'string'
    );
  }

  /**
   * Log failed calls for manual review
   */
  private async logFailedCall(queueMessage: QueueMessage, error: Error): Promise<void> {
    const errorLog = {
      timestamp: new Date().toISOString(),
      leadId: queueMessage.leadId,
      leadPhone: queueMessage.leadPhone,
      userId: queueMessage.userId,
      error: {
        message: error.message,
        stack: error.stack,
        name: error.name
      },
      queueMessage
    };

    console.error('FAILED VAPI CALL - Manual Review Required:', JSON.stringify(errorLog, null, 2));

    // TODO: You might want to save this to a database table for failed calls
    // or send to a monitoring service like CloudWatch, Datadog, etc.
  }

  /**
   * Utility function to create delays
   */
  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}

export default new VapiQueueProcessor();
