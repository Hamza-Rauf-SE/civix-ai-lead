import PipeLineMapper from './mapper';
import { In, Repository } from 'typeorm';
import dbManager from '../../db/manager';
import { ERRORS } from '../../constant';
import { HTTP404Error } from '../../errors';
import { IPipelineService } from './interface';
import { getPaginated, Paginate } from '../../common/dto';
import { Pipeline, LeadPipeline } from '../../db/entities';
import {
  AllPipelinesResponse,
  CreatePipelineDto,
  GetAllPipelinesDto,
  PipelineResponseDto,
  UpdatePipelineDto
} from './dto';

class PipelineService implements IPipelineService {
  private pipelineRepository!: Repository<Pipeline>;
  private leadPipleRepository!: Repository<LeadPipeline>;

  constructor() {
    this.initialize();
  }

  private async initialize(): Promise<void> {
    this.pipelineRepository = await dbManager.getRepository(Pipeline);
    this.leadPipleRepository = await dbManager.getRepository(LeadPipeline);
  }
  async createPipeline(data: CreatePipelineDto): Promise<PipelineResponseDto> {
    const pipeline = await this.pipelineRepository.findOne({ where: { agentId: data.agentId } });
    if (pipeline) {
      throw new Error('Pipeline with the same agentId already exists');
    }

    const pipelineEntity = PipeLineMapper.dtoToEntity(data);
    const newPipeline = await this.pipelineRepository.save(pipelineEntity);

    const leadPipelines = data.leadIds.map((leadId) => PipeLineMapper.LeadPipelineDtoToEntity(leadId, newPipeline.id));

    const response = await this.leadPipleRepository.save(leadPipelines);

    const leadIds = response.map((lp) => lp.leadId);

    const leadPipelinesFetched = await this.leadPipleRepository.find({
      where: { leadId: In(leadIds), pipelineId: newPipeline.id },
      relations: ['lead']
    });

    const pipelineFetched = await this.pipelineRepository.findOne({
      where: { id: newPipeline.id },
      relations: ['agent']
    });

    const returnedResponse = PipeLineMapper.entityToDto(pipelineFetched, leadPipelinesFetched);
    return returnedResponse;
  }

  async deletePipeline(id: string): Promise<boolean> {
    const pipeline = await this.pipelineRepository.findOne({
      where: { id: id },
      relations: ['leadRelations']
    });

    if (!pipeline) {
      throw new HTTP404Error(ERRORS.PIPELINE_NOT_FOUND);
    }
    const resultLeadPipeline = await this.leadPipleRepository.delete({ pipelineId: pipeline.id });

    if (resultLeadPipeline.affected > 0) {
      const resultPipeline = await this.pipelineRepository.delete(id);

      if (resultPipeline.affected > 0) {
        return true;
      }
    }

    return false;
  }

  async updatePipeline(data: UpdatePipelineDto): Promise<PipelineResponseDto> {
    const pipeline = await this.pipelineRepository.findOne({ where: { id: data.id } });

    if (!pipeline) {
      throw new HTTP404Error(ERRORS.PIPELINE_NOT_FOUND);
    }

    pipeline.name = data.name ?? pipeline.name;
    pipeline.agentId = data.agentId ?? pipeline.agentId;
    pipeline.scheduleDateTime = data.scheduleDateTime ?? pipeline.scheduleDateTime;

    await this.pipelineRepository.save(pipeline);

    if (data.leadIds) {
      const existingRelations = await this.leadPipleRepository.find({ where: { pipelineId: pipeline.id } });
      const existingLeadIds = new Set(existingRelations.map((lr) => lr.leadId));
      const desiredLeadIds = new Set(data.leadIds);

      const leadsToAdd = data.leadIds.filter((id) => !existingLeadIds.has(id));
      const leadsToRemove = Array.from(existingLeadIds).filter((id) => !desiredLeadIds.has(id));

      if (leadsToAdd.length > 0) {
        const newRelations = leadsToAdd.map((leadId) => PipeLineMapper.LeadPipelineDtoToEntity(leadId, pipeline.id));
        await this.leadPipleRepository.save(newRelations);
      }

      if (leadsToRemove.length > 0) {
        await this.leadPipleRepository.delete({ pipelineId: pipeline.id, leadId: In(leadsToRemove) });
      }
    }
    const leadPipelinesFetched = await this.leadPipleRepository.find({
      where: { pipelineId: pipeline.id },
      relations: ['lead']
    });

    const pipelineFetched = await this.pipelineRepository.findOne({
      where: { id: pipeline.id },
      relations: ['agent']
    });

    return PipeLineMapper.entityToDto(pipelineFetched, leadPipelinesFetched);
  }

  async getAllPipelines(req: GetAllPipelinesDto, userId: string): Promise<AllPipelinesResponse> {
    const paginate: Paginate = getPaginated(req.pageNo || 1, req.pageSize || 10);
    const [pipelines, total] = await this.pipelineRepository.findAndCount({
      skip: paginate.offset,
      take: paginate.limit,
      relations: ['agent', 'leadRelations'],
      order: { scheduleDateTime: 'ASC' }
    });

    const pipelinesResponse = pipelines.map(async (pipeline) => {
      const leadPipelines = await this.leadPipleRepository.find({
        where: { pipelineId: pipeline.id },
        relations: ['lead']
      });

      return PipeLineMapper.entityToDto(pipeline, leadPipelines);
    });

    const pipelinesMapped = await Promise.all(pipelinesResponse);

    const response = {
      pipelines: pipelinesMapped,
      meta: {
        count: total,
        page: paginate.pageNo,
        size: paginate.limit,
        pages: Math.ceil(total / paginate.limit)
      }
    };

    return response;
  }
}

export default <IPipelineService>new PipelineService();
