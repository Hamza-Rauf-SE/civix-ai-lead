import { Pipeline, LeadPipeline } from '../../db/entities';
import {
  PipelineResponseDto,
  CreatePipelineDto,
  GetAllPipelinesDto,
  AllPipelinesResponse,
  UpdatePipelineDto
} from './dto';

export interface IPipelineService {
  deletePipeline(id: string): Promise<boolean>;
  createPipeline(data: CreatePipelineDto): Promise<PipelineResponseDto>;
  updatePipeline(data: UpdatePipelineDto): Promise<PipelineResponseDto>;
  getAllPipelines(req: GetAllPipelinesDto, userId: string): Promise<AllPipelinesResponse>;
}

export interface IPipelineMapper {
  dtoToEntity(dto: CreatePipelineDto): Partial<Pipeline>;
  LeadPipelineDtoToEntity(leadId: string, pipelineId: string): Partial<LeadPipeline>;
  entityToDto(pipeline: Pipeline, leadPiplelines: LeadPipeline[]): PipelineResponseDto;
}
