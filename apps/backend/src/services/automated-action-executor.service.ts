import { Repository, In } from 'typeorm';
const sgMail = require('@sendgrid/mail');
import dbManager from '../db/manager';
import { Lead, DispositionTag, LeadDispositionTag, LeadPipeline } from '../db/entities';
import { ACTION_TYPES, SmsScheduleTime } from '../db/entities/AutomatedAction';
import config from '../config/env';
import twilioService from '../modules/twilio/service';
import schedulerService from '../modules/scheduled-job/scheduler.service';

export interface ActionExecutionResult {
  success: boolean;
  message: string;
  executedActions: string[];
}

class AutomatedActionExecutorService {
  private leadRepository!: Repository<Lead>;
  private dispositionTagRepository!: Repository<DispositionTag>;
  private leadDispositionTagRepository!: Repository<LeadDispositionTag>;
  private leadPipelineRepository!: Repository<LeadPipeline>;

  constructor() {
    this.initialize();
    this.initializeSendGrid();
    this.initializeTwilio();
  }

  private async initialize(): Promise<void> {
    this.leadRepository = await dbManager.getRepository(Lead);
    this.dispositionTagRepository = await dbManager.getRepository(DispositionTag);
    this.leadDispositionTagRepository = await dbManager.getRepository(LeadDispositionTag);
    this.leadPipelineRepository = await dbManager.getRepository(LeadPipeline);
  }

  /**
   * Initialize SendGrid with API key
   */
  private initializeSendGrid(): void {
    if (config.SENDGRID_API_KEY) {
      sgMail.setApiKey(config.SENDGRID_API_KEY);
      console.log('SendGrid initialized successfully');
    } else {
      console.warn('SENDGRID_API_KEY not found in environment variables');
    }
  }

  /**
   * Initialize Twilio for SMS sending
   */
  private initializeTwilio(): void {
    if (config.TWILIO_ACCOUNT_SID && config.TWILIO_AUTH_TOKEN) {
      console.log('Twilio initialized successfully');
    } else {
      console.warn('Twilio credentials not found in environment variables');
    }
  }

  /**
   * Execute automated actions for a lead based on specific disposition tag IDs
   */
  async executeActionsForSpecificTags(leadId: string, dispositionTagIds: string[]): Promise<ActionExecutionResult> {
    const executedActions: string[] = [];
    let success = true;
    let message = 'Actions executed successfully';

    try {
      // Get the lead
      const lead = await this.leadRepository.findOne({
        where: { id: leadId }
      });

      if (!lead) {
        throw new Error('Lead not found');
      }

      // Get the specific disposition tags with their automated actions
      const dispositionTags = await this.dispositionTagRepository.find({
        where: { id: In(dispositionTagIds) },
        relations: ['automatedAction']
      });

      // Process each specific disposition tag's automated action
      for (const dispositionTag of dispositionTags) {
        const automatedAction = dispositionTag.automatedAction;

        if (automatedAction && automatedAction.actionTypes) {
          for (const actionType of automatedAction.actionTypes) {
            try {
              await this.executeAction(lead, actionType, automatedAction);
              executedActions.push(`${actionType} (${dispositionTag.name})`);
            } catch (error: any) {
              console.error(`Error executing action ${actionType} for tag ${dispositionTag.name}:`, error.message);
              success = false;
              message = `Some actions failed: ${error.message}`;
            }
          }
        }
      }

      return {
        success,
        message,
        executedActions
      };
    } catch (error: any) {
      console.error('Error executing automated actions for specific tags:', error);
      return {
        success: false,
        message: error.message || 'Failed to execute automated actions',
        executedActions
      };
    }
  }

  /**
   * Execute automated actions for a lead based on assigned disposition tags
   */
  async executeActionsForLead(leadId: string): Promise<ActionExecutionResult> {
    const executedActions: string[] = [];
    let success = true;
    let message = 'Actions executed successfully';

    try {
      // Get the lead with all disposition tags and their automated actions
      const lead = await this.leadRepository.findOne({
        where: { id: leadId },
        relations: [
          'leadDispositionTags',
          'leadDispositionTags.dispositionTag',
          'leadDispositionTags.dispositionTag.automatedAction'
        ]
      });

      if (!lead) {
        throw new Error('Lead not found');
      }

      // Process each disposition tag's automated action
      for (const leadDispositionTag of lead.leadDispositionTags || []) {
        const dispositionTag = leadDispositionTag.dispositionTag;
        const automatedAction = dispositionTag.automatedAction;

        if (automatedAction && automatedAction.actionTypes) {
          for (const actionType of automatedAction.actionTypes) {
            try {
              await this.executeAction(lead, actionType, automatedAction);
              executedActions.push(actionType);
            } catch (error: any) {
              console.error(`Error executing action ${actionType}:`, error.message);
              success = false;
              message = `Some actions failed: ${error.message}`;
            }
          }
        }
      }

      return {
        success,
        message,
        executedActions
      };
    } catch (error: any) {
      console.error('Error executing automated actions:', error);
      return {
        success: false,
        message: error.message || 'Failed to execute automated actions',
        executedActions
      };
    }
  }

  /**
   * Execute a specific action for a lead
   */
  private async executeAction(lead: Lead, actionType: string, automatedAction: any): Promise<void> {
    switch (actionType) {
      case ACTION_TYPES.BLOCK_LEAD:
        await this.blockLead(lead);
        break;

      case ACTION_TYPES.UNBLOCK_LEAD:
        await this.unblockLead(lead);
        break;

      case ACTION_TYPES.MARK_AS_SOLD:
        await this.markAsSold(lead);
        break;

      case ACTION_TYPES.UPDATE_NOTES:
        await this.updateNotes(lead, automatedAction.notesText);
        break;

      case ACTION_TYPES.REMOVE_DISPOSITION_TAGS:
        await this.removeDispositionTags(lead, automatedAction.dispositionTagIds);
        break;

      case ACTION_TYPES.ASSIGN_TO_PIPELINE:
        await this.assignToPipeline(lead, automatedAction.pipelineId);
        break;

      case ACTION_TYPES.EXCLUDE_FROM_SMS_DRIPS:
        await this.excludeFromSmsDrips(lead);
        break;

      case ACTION_TYPES.EXCLUDE_FROM_EMAIL_DRIPS:
        await this.excludeFromEmailDrips(lead);
        break;

      case ACTION_TYPES.SMS:
        await this.handleSmsAction(lead, automatedAction);
        break;

      case ACTION_TYPES.EMAIL:
        await this.sendEmail(lead, automatedAction.emailSubject, automatedAction.emailBody);
        break;

      default:
        console.warn(`Unknown action type: ${actionType}`);
    }
  }

  /**
   * Block a lead
   */
  private async blockLead(lead: Lead): Promise<void> {
    lead.leadStatus = 'blocked';
    await this.leadRepository.save(lead);
    console.log(`Lead ${lead.id} has been blocked`);
  }

  /**
   * Unblock a lead
   */
  private async unblockLead(lead: Lead): Promise<void> {
    lead.leadStatus = 'active';
    await this.leadRepository.save(lead);
    console.log(`Lead ${lead.id} has been unblocked`);
  }

  /**
   * Mark a lead as sold
   */
  private async markAsSold(lead: Lead): Promise<void> {
    lead.leadStatus = 'sold';
    await this.leadRepository.save(lead);
    console.log(`Lead ${lead.id} has been marked as sold`);
  }

  /**
   * Update lead notes
   */
  private async updateNotes(lead: Lead, notesText?: string): Promise<void> {
    if (notesText) {
      const timestamp = new Date().toISOString();
      const newNote = `[${timestamp}] ${notesText}`;

      if (lead.notes) {
        lead.notes = `${lead.notes}\n${newNote}`;
      } else {
        lead.notes = newNote;
      }

      await this.leadRepository.save(lead);
      console.log(`Notes updated for lead ${lead.id}`);
    }
  }

  /**
   * Remove disposition tags from lead
   */
  private async removeDispositionTags(lead: Lead, dispositionTagIds?: string[]): Promise<void> {
    if (dispositionTagIds && dispositionTagIds.length > 0) {
      for (const tagId of dispositionTagIds) {
        await this.leadDispositionTagRepository.delete({
          leadId: lead.id,
          dispositionTagId: tagId
        });
      }
      console.log(`Removed disposition tags ${dispositionTagIds.join(', ')} from lead ${lead.id}`);
    }
  }

  /**
   * Assign lead to pipeline
   */
  private async assignToPipeline(lead: Lead, pipelineId?: string): Promise<void> {
    if (pipelineId) {
      // Check if lead is already assigned to this pipeline
      const existingAssignment = await this.leadPipelineRepository.findOne({
        where: {
          leadId: lead.id,
          pipelineId: pipelineId
        }
      });

      if (!existingAssignment) {
        const leadPipeline = this.leadPipelineRepository.create({
          leadId: lead.id,
          pipelineId: pipelineId
        });

        await this.leadPipelineRepository.save(leadPipeline);
        console.log(`Lead ${lead.id} assigned to pipeline ${pipelineId}`);
      } else {
        console.log(`Lead ${lead.id} is already assigned to pipeline ${pipelineId}`);
      }
    }
  }

  /**
   * Exclude lead from SMS drips
   */
  private async excludeFromSmsDrips(lead: Lead): Promise<void> {
    lead.excludeFromSmsDrips = true;
    await this.leadRepository.save(lead);
    console.log(`Lead ${lead.id} excluded from SMS drips`);
  }

  /**
   * Exclude lead from email drips
   */
  private async excludeFromEmailDrips(lead: Lead): Promise<void> {
    lead.excludeFromEmailDrips = true;
    await this.leadRepository.save(lead);
    console.log(`Lead ${lead.id} excluded from email drips`);
  }

  /**
   * Handle SMS action based on schedule time
   */
  private async handleSmsAction(lead: Lead, automatedAction: any): Promise<void> {
    if (!automatedAction.smsText || !lead.phone) {
      console.warn('SMS sending skipped: missing SMS text or lead phone number');
      return;
    }

    const scheduleTime = automatedAction.smsScheduleTime || SmsScheduleTime.IMMEDIATELY;

    if (scheduleTime === SmsScheduleTime.IMMEDIATELY) {
      await this.sendSms(lead, automatedAction.smsText);
    } else {
      // Handle all other scheduling options
      await this.scheduleSms(lead, automatedAction);
    }
  }

  /**
   * Schedule SMS for later sending using EventBridge
   */
  private async scheduleSms(lead: Lead, automatedAction: any): Promise<void> {
    try {
      // Calculate when to send the SMS based on schedule time
      const scheduleTime = automatedAction.smsScheduleTime || SmsScheduleTime.FIVE_MINUTES;
      const delayMinutes = this.getDelayMinutes(scheduleTime);
      const scheduledFor = new Date(Date.now() + delayMinutes * 60 * 1000);

      // Format for EventBridge (at() format) - always use UTC
      const scheduleTimeUTC = this.formatDateTimeForEventBridge(scheduledFor);
      const scheduleExpression = `at(${scheduleTimeUTC})`;
      console.log(`SMS scheduled for UTC: ${scheduleTimeUTC} (${delayMinutes} minutes from now)`);

      // Create unique schedule name (AWS EventBridge has 64 char limit)
      const leadIdShort = lead.id.substring(0, 8);
      const actionIdShort = automatedAction.id.substring(0, 8);
      const timestamp = Date.now().toString().slice(-8);
      const scheduleName = `sms-${leadIdShort}-${actionIdShort}-${timestamp}`;

      // Validate schedule name length
      if (scheduleName.length > 64) {
        throw new Error(`Schedule name too long: ${scheduleName.length} characters (max 64)`);
      }

      // Create job payload
      const payload = {
        leadId: lead.id,
        leadPhone: lead.phone,
        smsText: automatedAction.smsText,
        automatedActionId: automatedAction.id
      };

      await schedulerService.scheduleOneTimeJob(
        scheduleName,
        scheduleExpression,
        'UTC',
        'send_sms',
        payload,
        `sms-${leadIdShort}-${timestamp}`
      );

      console.log(
        `SMS scheduled for ${scheduleTimeUTC} (${delayMinutes} minutes from now) to ${lead.phone}: ${automatedAction.smsText}`
      );
    } catch (error: any) {
      console.error('Error scheduling SMS:', error);
      throw new Error(`Failed to schedule SMS: ${error.message}`);
    }
  }

  /**
   * Format date for EventBridge - always returns UTC time without milliseconds
   * EventBridge expects UTC time in format: YYYY-MM-DDTHH:mm:ss
   */
  private formatDateTimeForEventBridge(date: Date): string {
    return date.toISOString().split('.')[0];
  }

  /**
   * Get delay in minutes based on schedule time option
   */
  private getDelayMinutes(scheduleTime: string): number {
    switch (scheduleTime) {
      case SmsScheduleTime.IMMEDIATELY:
        return 0;
      case SmsScheduleTime.FIVE_MINUTES:
        return 5;
      case SmsScheduleTime.FIFTEEN_MINUTES:
        return 15;
      case SmsScheduleTime.THIRTY_MINUTES:
        return 30;
      case SmsScheduleTime.ONE_HOUR:
        return 60;
      case SmsScheduleTime.TWO_HOURS:
        return 120;
      case SmsScheduleTime.FOUR_HOURS:
        return 240;
      case SmsScheduleTime.EIGHT_HOURS:
        return 480;
      case SmsScheduleTime.TWELVE_HOURS:
        return 720;
      case SmsScheduleTime.TWENTY_FOUR_HOURS:
        return 1440;
      default:
        return 0; // Default to 5 minutes for 'scheduled'
    }
  }

  /**
   * Send SMS to lead using Twilio
   */
  private async sendSms(lead: Lead, smsText?: string): Promise<void> {
    if (!smsText || !lead.phone) {
      console.warn('SMS sending skipped: missing SMS text or lead phone number');
      return;
    }

    if (!config.TWILIO_ACCOUNT_SID || !config.TWILIO_AUTH_TOKEN) {
      throw new Error('Twilio credentials not configured');
    }

    if (!config.TWILIO_NUMBER) {
      throw new Error('Twilio phone number not configured');
    }

    try {
      await twilioService.sendSms({
        body: smsText,
        to: lead.phone,
        from: config.TWILIO_NUMBER
      });
      console.log(`SMS sent successfully to ${lead.phone}: ${smsText}`);
    } catch (error: any) {
      console.error('Error sending SMS:', error);
      if (error.response) {
        console.error('Twilio error response:', error.response.body);
      }
      throw new Error(`Failed to send SMS: ${error.message}`);
    }
  }

  /**
   * Send email to lead using SendGrid
   */
  private async sendEmail(lead: Lead, emailSubject?: string, emailBody?: string): Promise<void> {
    if (!emailSubject || !emailBody || !lead.email) {
      console.warn('Email sending skipped: missing subject, body, or lead email');
      return;
    }

    if (!config.SENDGRID_API_KEY) {
      throw new Error('SendGrid API key not configured');
    }

    if (!config.SENDGRID_FROM_EMAIL) {
      throw new Error('SendGrid from email not configured');
    }

    try {
      const msg = {
        to: lead.email,
        from: config.SENDGRID_FROM_EMAIL,
        subject: emailSubject,
        text: emailBody,
        html: emailBody.replace(/\n/g, '<br>') // Convert line breaks to HTML
      };

      await sgMail.send(msg);
      console.log(`Email sent successfully to ${lead.email}: ${emailSubject}`);
    } catch (error: any) {
      console.error('Error sending email:', error);
      if (error.response) {
        console.error('SendGrid error response:', error.response.body);
      }
      throw new Error(`Failed to send email: ${error.message}`);
    }
  }
}

export default new AutomatedActionExecutorService();
