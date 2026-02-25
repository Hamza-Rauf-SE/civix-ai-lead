import {
  SQSClient,
  SendMessageCommand,
  ReceiveMessageCommand,
  DeleteMessageCommand,
  GetQueueUrlCommand
} from '@aws-sdk/client-sqs';
import { config as dotenvConfig } from 'dotenv';
import { config } from '../config/env';
import { VapiAgents } from '@app/db/entities';

// Ensure environment variables are loaded
dotenvConfig();

export interface QueueMessage {
  leadId: string;
  phoneNumberId: string;
  leadPhone: string;
  leadEmail: string;
  leadName: string;
  agent: VapiAgents;
  userId: string;
  userFirstName: string;
  userAddress: {
    address: string;
    city: string;
    state: string;
    zipcode: string;
  };
}

class SQSService {
  private client: SQSClient;
  private queueUrl: string;

  constructor() {
    if (!process.env.AWS_ACCESS_KEY_ID) {
      throw new Error('AWS_ACCESS_KEY_ID environment variable is required');
    }
    if (!process.env.AWS_SECRET_ACCESS_KEY) {
      throw new Error('AWS_SECRET_ACCESS_KEY environment variable is required');
    }
    if (!process.env.AWS_SQS_VAPI_QUEUE_URL) {
      throw new Error('AWS_SQS_VAPI_QUEUE_URL environment variable is required');
    }

    console.log('🔧 Initializing SQS Client----');

    this.client = new SQSClient({
      region: process.env.AWS_REGION || 'us-east-2',
      credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
      }
    });
    this.queueUrl = process.env.AWS_SQS_VAPI_QUEUE_URL;
  }

  /**
   * Send a lead to the VAPI calling queue
   */
  async sendLeadToQueue(message: QueueMessage): Promise<void> {
    try {
      const command = new SendMessageCommand({
        QueueUrl: this.queueUrl,
        MessageBody: JSON.stringify(message),
        MessageAttributes: {
          leadId: {
            DataType: 'String',
            StringValue: message.leadId
          },
          messageType: {
            DataType: 'String',
            StringValue: 'VAPI_CALL_REQUEST'
          }
        }
      });

      const result = await this.client.send(command);
      console.log(`Lead ${message.leadId} sent to queue. MessageId: ${result.MessageId}`);
    } catch (error) {
      console.error('Error sending lead to queue:', error);
      throw error;
    }
  }

  /**
   * Receive messages from the queue (for processing)
   */
  async receiveMessages(maxMessages: number = 1): Promise<any[]> {
    try {
      const command = new ReceiveMessageCommand({
        QueueUrl: this.queueUrl,
        MaxNumberOfMessages: maxMessages,
        WaitTimeSeconds: 20, // Long polling
        MessageAttributeNames: ['All'],
        AttributeNames: ['All']
      });

      const result = await this.client.send(command);
      return result.Messages || [];
    } catch (error) {
      console.error('Error receiving messages from queue:', error);
      throw error;
    }
  }

  /**
   * Delete a processed message from the queue
   */
  async deleteMessage(receiptHandle: string): Promise<void> {
    try {
      const command = new DeleteMessageCommand({
        QueueUrl: this.queueUrl,
        ReceiptHandle: receiptHandle
      });

      await this.client.send(command);
      console.log('Message deleted from queue');
    } catch (error) {
      console.error('Error deleting message from queue:', error);
      throw error;
    }
  }

  /**
   * Get queue URL by name (helper method)
   */
  async getQueueUrl(queueName: string): Promise<string> {
    try {
      const command = new GetQueueUrlCommand({
        QueueName: queueName
      });

      const result = await this.client.send(command);
      return result.QueueUrl || '';
    } catch (error) {
      console.error('Error getting queue URL:', error);
      throw error;
    }
  }
}

export default new SQSService();
