import { Lead } from '../../db/entities/Lead';
import {
  CreateLeadDto,
  LeadResponseDto,
  UpdateLeadDto,
  UpdateEmailDto,
  GetScheduledLeadsDto,
  BulkCreateLeadDto,
  BulkCreateLeadResponseDto
} from './dto';

export interface ILeadService {
  deleteLead(id: string): Promise<boolean>;
  createLead(req: CreateLeadDto): Promise<LeadResponseDto>;
  bulkCreateLead(req: BulkCreateLeadDto): Promise<BulkCreateLeadResponseDto>;
  updateLead(dto: UpdateLeadDto): Promise<LeadResponseDto>;
  getScheduledLeads(dto: GetScheduledLeadsDto): Promise<LeadResponseDto[]>;
  updateEmail(dto: UpdateEmailDto): Promise<{ ok: boolean; message: string; data?: any }>;
}

export interface ILeadMapper {
  dtoToEntity(req: CreateLeadDto): Partial<Lead>;
  entityToResponseDto(lead: Lead): LeadResponseDto;
}
