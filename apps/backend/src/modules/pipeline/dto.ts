import { Lead, VapiAgents } from '../../db/entities';
import { PaginationDto, PaginationResponse } from '../../common/dto';

export interface CreatePipelineDto {
  name: string;
  agentId: string;
  leadIds: string[];
  scheduleDateTime: Date;
}

export interface UpdatePipelineDto {
  id: string;
  name?: string;
  agentId?: string;
  leadIds?: string[];
  scheduleDateTime?: Date;
}

export interface PipelineResponseDto {
  id: string;
  name: string;
  agent: VapiAgents;
  scheduleDateTime: Date;
  createdAt: Date;
  updatedAt: Date;
  leads: Lead[];
}

export class GetAllPipelinesDto extends PaginationDto {}

export class AllPipelinesResponse extends PaginationResponse {
  pipelines: PipelineResponseDto[];
}
