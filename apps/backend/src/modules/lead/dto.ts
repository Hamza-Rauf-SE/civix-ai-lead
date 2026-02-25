import { User, VapiAgents } from '../../db/entities';
import { PaginationDto, PaginationResponse } from '../../common/dto';
import { IsString, IsOptional, IsArray, IsBoolean, IsEmail, IsNumber, IsNotEmpty } from 'class-validator';

export class CreateLeadDto {
  @IsOptional()
  @IsString()
  vendor?: string;

  @IsOptional()
  @IsString()
  agentId?: string;

  @IsString()
  phone: string;

  @IsOptional()
  @IsString()
  fullName?: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsString()
  street?: string;

  @IsOptional()
  @IsString()
  city?: string;

  @IsOptional()
  @IsString()
  state?: string;

  @IsOptional()
  @IsString()
  zip?: string;

  @IsOptional()
  @IsString()
  source?: string;

  @IsOptional()
  @IsString()
  country?: string = 'US';

  @IsOptional()
  @IsString()
  birthday?: string;

  @IsOptional()
  @IsArray()
  dispositionTags?: string[];

  @IsOptional()
  customFields?: Record<string, any>;

  @IsOptional()
  @IsString()
  sendInitialTextTiming?: string;

  @IsOptional()
  @IsBoolean()
  sendInitialEmail?: boolean;

  @IsOptional()
  @IsBoolean()
  excludeFromSmsDrips?: boolean;

  @IsOptional()
  @IsBoolean()
  excludeFromEmailDrips?: boolean;

  @IsOptional()
  @IsBoolean()
  organizationId?: string;

  @IsOptional()
  @IsBoolean()
  createdById?: string;

  @IsOptional()
  @IsBoolean()
  scheduleTime?: string;
}

export interface LeadResponseDto {
  id: string;
  vendor?: string;
  phone: string;
  name?: string;
  email?: string;
  street?: string;
  city?: string;
  state?: string;
  zip?: string;
  country?: string;
  birthday?: string;
  age?: number;
  notes?: string;
  quote?: string;
  localTime?: string;
  dispositionTags?: string[];
  customFields?: Record<string, any>;
  receivedOn?: Date;
  source?: string;
  leadStatus?: string;
  lastSmsSent?: Date;
  lastCalled?: Date;
  numberOfCalls?: number;
  transferredOn?: string;
  saleAmount?: number;
  commission?: number;
  costForLead?: number;
  callStatus?: string;
  transferStatus?: string;
  scheduledTextSendAt?: Date;
  scheduledEmailSendAt?: Date;
  textStatus: string;
  emailStatus: string;
  excludeFromSmsDrips?: boolean;
  excludeFromEmailDrips?: boolean;
  organizationId?: string;
  createdById?: string;
  agentId?: string;
  createdBy?: User;
  agent?: VapiAgents;
  scheduleTime?: Date;
}

export class GetAllLeadsDto extends PaginationDto {
  @IsOptional()
  @IsString()
  receivedOnFrom?: string;

  @IsOptional()
  @IsString()
  receivedOnTo?: string;

  @IsOptional()
  @IsString()
  vendor?: string;

  @IsOptional()
  @IsString()
  state?: string;

  @IsOptional()
  @IsString()
  localTime?: string;

  @IsOptional()
  @IsArray()
  dispositionTags?: string[];

  @IsOptional()
  @IsArray()
  excludeDispositionTags?: string[];

  @IsOptional()
  @IsString()
  search?: string; // name, email, or phone

  @IsOptional()
  @IsBoolean()
  showBlocked?: boolean;

  @IsOptional()
  @IsString()
  organizationId?: string;
}

export class AllLeadResponse extends PaginationResponse {
  leads: LeadResponseDto[];
}

export class UpdateLeadDto {
  @IsString()
  id: string;

  @IsOptional()
  @IsString()
  fullName?: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsString()
  street?: string;

  @IsOptional()
  @IsString()
  city?: string;

  @IsOptional()
  @IsString()
  state?: string;

  @IsOptional()
  @IsString()
  zip?: string;

  @IsOptional()
  @IsString()
  birthday?: string;

  @IsOptional()
  @IsString()
  quoteStatus?: string;

  @IsOptional()
  @IsString()
  leadStatus?: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsString()
  country?: string;

  @IsOptional()
  @IsArray()
  dispositionTags?: string[];

  @IsOptional()
  customFields?: Record<string, any>;

  @IsOptional()
  @IsNumber()
  saleAmount?: number;

  @IsOptional()
  @IsNumber()
  commission?: number;

  @IsOptional()
  @IsNumber()
  costForLead?: number;

  @IsOptional()
  @IsNumber()
  scheduleTime?: Date;
}

export class UpdateEmailDto {
  @IsNotEmpty()
  @IsString()
  userId: string;

  @IsNotEmpty()
  @IsEmail()
  email: string;
}

export class GetScheduledLeadsDto {
  scheduleDate: Date;
}

export class BulkCreateLeadDto {
  @IsArray()
  leads: CreateLeadDto[];
}

export interface BulkCreateLeadResponseDto {
  successCount: number;
  errorCount: number;
  totalCount: number;
  createdLeadIds: string[];
  errors: BulkCreateLeadError[];
}

export interface BulkCreateLeadError {
  index: number;
  lead: CreateLeadDto;
  error: string;
}
