import { IsOptional, IsDateString } from 'class-validator';

export class ProcessScheduledLeadsDto {
  @IsOptional()
  @IsDateString()
  scheduleDate?: string;
}

export class GetScheduledLeadsDto {
  @IsDateString()
  scheduleDate: string;
}
