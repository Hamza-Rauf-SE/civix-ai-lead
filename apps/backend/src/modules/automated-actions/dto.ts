import { PaginationDto, PaginationResponse } from '../../common/dto';
import { IsString, IsOptional, IsArray, IsEnum } from 'class-validator';
import { SmsScheduleTime, ACTION_TYPES, ActionType } from '../../db/entities/AutomatedAction';

export class CreateAutomatedActionDto {
  @IsString()
  name: string;

  @IsOptional()
  @IsArray()
  actionTypes?: string[];

  @IsOptional()
  @IsEnum(SmsScheduleTime)
  smsScheduleTime?: SmsScheduleTime;

  @IsOptional()
  @IsString()
  smsText?: string;

  @IsOptional()
  @IsString()
  emailSubject?: string;

  @IsOptional()
  @IsString()
  emailBody?: string;

  @IsOptional()
  @IsArray()
  dispositionTagIds?: string[];

  @IsOptional()
  @IsString()
  pipelineId?: string;

  @IsOptional()
  @IsString()
  notesText?: string;
}

export class UpdateAutomatedActionDto {
  @IsString()
  id: string;

  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsArray()
  actionTypes?: string[];

  @IsOptional()
  @IsEnum(SmsScheduleTime)
  smsScheduleTime?: SmsScheduleTime;

  @IsOptional()
  @IsString()
  smsText?: string;

  @IsOptional()
  @IsString()
  emailSubject?: string;

  @IsOptional()
  @IsString()
  emailBody?: string;

  @IsOptional()
  @IsArray()
  dispositionTagIds?: string[];

  @IsOptional()
  @IsString()
  pipelineId?: string;

  @IsOptional()
  @IsString()
  notesText?: string;
}

export interface AutomatedActionResponseDto {
  id: string;
  name: string;
  actionTypes?: string[];
  smsScheduleTime?: SmsScheduleTime;
  smsText?: string;
  emailSubject?: string;
  emailBody?: string;
  dispositionTagIds?: string[];
  pipelineId?: string;
  notesText?: string;
  createdAt: Date;
  updatedAt: Date;
}

export class GetAllAutomatedActionsDto extends PaginationDto {}

export class AllAutomatedActionsResponse extends PaginationResponse {
  automatedActions: AutomatedActionResponseDto[];
}

export { ACTION_TYPES, ActionType, SmsScheduleTime };
