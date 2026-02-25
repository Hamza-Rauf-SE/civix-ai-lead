import { IPipelineMapper } from './interface';
import { Pipeline, LeadPipeline } from '../../db/entities';
import { PipelineResponseDto, CreatePipelineDto } from './dto';

class PipeLineMapper implements IPipelineMapper {
  entityToDto(pipeline: Pipeline, leadPiplelines: LeadPipeline[]): PipelineResponseDto {
    return {
      id: pipeline.id,
      name: pipeline.name,
      agent: pipeline.agent,
      createdAt: pipeline.createdAt,
      updatedAt: pipeline.updatedAt,
      leads: leadPiplelines.map((lp) => lp.lead),
      scheduleDateTime: pipeline.scheduleDateTime
    };
  }
  dtoToEntity(dto: CreatePipelineDto): Partial<Pipeline> {
    return {
      name: dto.name,
      agentId: dto.agentId,
      scheduleDateTime: dto.scheduleDateTime
    };
  }
  LeadPipelineDtoToEntity(leadId: string, pipelineId: string): Partial<LeadPipeline> {
    return {
      leadId,
      pipelineId
    };
  }
}

export default new PipeLineMapper();
