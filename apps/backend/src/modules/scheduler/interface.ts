import { LeadResponseDto } from '../lead/dto';

export interface ISchedulerService {
  processScheduledLeads(scheduleDate?: Date): Promise<ScheduledLeadsProcessResult>;
}

export interface ScheduledLeadsProcessResult {
  totalLeads: number;
  successCount: number;
  errorCount: number;
  errors: ScheduledLeadError[];
  processedAt: Date;
}

export interface ScheduledLeadError {
  leadId: string;
  leadName?: string;
  leadPhone?: string;
  error: string;
  userId?: string;
  username?: string;
}
