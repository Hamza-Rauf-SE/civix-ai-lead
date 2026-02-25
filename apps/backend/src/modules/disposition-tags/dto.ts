import { PaginationDto, PaginationResponse } from '../../common/dto';
import { IsString, IsOptional, IsUUID } from 'class-validator';

export class CreateDispositionTagDto {
  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  backgroundColor?: string;

  @IsOptional()
  @IsString()
  fontColor?: string;

  @IsOptional()
  @IsUUID()
  automatedActionId?: string;
}

export class UpdateDispositionTagDto {
  @IsString()
  id: string;

  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  backgroundColor?: string;

  @IsOptional()
  @IsString()
  fontColor?: string;

  @IsOptional()
  @IsUUID()
  automatedActionId?: string;
}

export interface DispositionTagResponseDto {
  id: string;
  name: string;
  backgroundColor?: string;
  fontColor?: string;
  automatedActionId?: string;
  automatedAction?: {
    id: string;
    name: string;
    actionTypes?: string[];
    smsScheduleTime?: string;
    smsText?: string;
    emailSubject?: string;
    emailBody?: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

export class GetAllDispositionTagsDto extends PaginationDto {
  @IsOptional()
  @IsString()
  search?: string; // Search by name

  @IsOptional()
  @IsUUID()
  automatedActionId?: string; // Filter by automated action
}

export class AllDispositionTagsResponse extends PaginationResponse {
  dispositionTags: DispositionTagResponseDto[];
}

export class AssignDispositionTagToLeadDto {
  @IsString()
  leadId: string;

  @IsString()
  dispositionTagId: string;
}

export class RemoveDispositionTagFromLeadDto {
  @IsString()
  leadId: string;

  @IsString()
  dispositionTagId: string;
}
