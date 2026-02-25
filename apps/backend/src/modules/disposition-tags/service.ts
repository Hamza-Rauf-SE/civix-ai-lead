import { Repository } from 'typeorm';
import dbManager from '../../db/manager';
import { DispositionTag, Lead, LeadDispositionTag } from '../../db/entities';
import DispositionTagMapper from './mapper';
import { IDispositionTagService } from './interface';
import {
  AllDispositionTagsResponse,
  CreateDispositionTagDto,
  UpdateDispositionTagDto,
  DispositionTagResponseDto,
  GetAllDispositionTagsDto,
  AssignDispositionTagToLeadDto,
  RemoveDispositionTagFromLeadDto
} from './dto';
import { HTTP404Error, HTTP500Error } from '../../errors';
import { ERRORS } from '../../constant';
import { getPaginated, Paginate } from '../../common/dto';
import { Like } from 'typeorm';

class DispositionTagService implements IDispositionTagService {
  private dispositionTagRepository!: Repository<DispositionTag>;
  private leadRepository!: Repository<Lead>;
  private leadDispositionTagRepository!: Repository<LeadDispositionTag>;

  constructor() {
    this.initialize();
  }

  private async initialize(): Promise<void> {
    this.dispositionTagRepository = await dbManager.getRepository(DispositionTag);
    this.leadRepository = await dbManager.getRepository(Lead);
    this.leadDispositionTagRepository = await dbManager.getRepository(LeadDispositionTag);
  }

  async createDispositionTag(dto: CreateDispositionTagDto): Promise<DispositionTagResponseDto> {
    try {
      const existingTag = await this.dispositionTagRepository.findOne({
        where: { name: dto.name }
      });

      if (existingTag) {
        throw new HTTP404Error(ERRORS.DISPOSITION_TAG_NAME_ALREADY_EXISTS);
      }

      if (dto.automatedActionId) {
        const automatedActionRepository = await dbManager.getRepository('AutomatedAction');
        const automatedAction = await automatedActionRepository.findOne({
          where: { id: dto.automatedActionId }
        });

        if (!automatedAction) {
          throw new HTTP404Error('Automated action not found');
        }
      }

      const tagEntity = DispositionTagMapper.createDtoToEntity(dto);
      const savedTag = await this.dispositionTagRepository.save(tagEntity);

      const tagWithRelations = await this.dispositionTagRepository.findOne({
        where: { id: savedTag.id },
        relations: ['automatedAction']
      });

      return DispositionTagMapper.entityToResponseDto(tagWithRelations!);
    } catch (error: any) {
      if (error instanceof HTTP404Error) {
        throw error;
      }
      throw new HTTP500Error(ERRORS.ERR_SOMETHING_WENT_WRONG + ': ' + error.message);
    }
  }

  async updateDispositionTag(dto: UpdateDispositionTagDto): Promise<DispositionTagResponseDto> {
    try {
      const tag = await this.dispositionTagRepository.findOne({
        where: { id: dto.id },
        relations: ['automatedAction']
      });

      if (!tag) {
        throw new HTTP404Error(ERRORS.DISPOSITION_TAG_NOT_FOUND);
      }

      if (dto.name && dto.name !== tag.name) {
        const existingTag = await this.dispositionTagRepository.findOne({
          where: { name: dto.name }
        });

        if (existingTag && existingTag.id !== dto.id) {
          throw new HTTP404Error(ERRORS.DISPOSITION_TAG_NAME_ALREADY_EXISTS);
        }
      }

      if (dto.automatedActionId) {
        const automatedActionRepository = await dbManager.getRepository('AutomatedAction');
        const automatedAction = await automatedActionRepository.findOne({
          where: { id: dto.automatedActionId }
        });

        if (!automatedAction) {
          throw new HTTP404Error('Automated action not found');
        }
      }

      const updateEntity = DispositionTagMapper.updateDtoToEntity(dto, tag);
      const updatedTag = await this.dispositionTagRepository.save(updateEntity);

      const tagWithRelations = await this.dispositionTagRepository.findOne({
        where: { id: updatedTag.id },
        relations: ['automatedAction']
      });

      return DispositionTagMapper.entityToResponseDto(tagWithRelations!);
    } catch (error: any) {
      if (error instanceof HTTP404Error) {
        throw error;
      }
      throw new HTTP500Error(ERRORS.ERR_SOMETHING_WENT_WRONG + ': ' + error.message);
    }
  }

  async deleteDispositionTag(id: string): Promise<boolean> {
    try {
      const tag = await this.dispositionTagRepository.findOne({
        where: { id },
        relations: ['leadDispositionTags']
      });

      if (!tag) {
        throw new HTTP404Error(ERRORS.DISPOSITION_TAG_NOT_FOUND);
      }

      if (tag.leadDispositionTags && tag.leadDispositionTags.length > 0) {
        throw new HTTP404Error(ERRORS.DISPOSITION_TAG_IN_USE);
      }

      const result = await this.dispositionTagRepository.delete({ id });

      return result.affected !== undefined && result.affected > 0;
    } catch (error: any) {
      if (error instanceof HTTP404Error) {
        throw error;
      }
      throw new HTTP500Error(ERRORS.ERR_SOMETHING_WENT_WRONG + ': ' + error.message);
    }
  }

  async getDispositionTagById(id: string): Promise<DispositionTagResponseDto> {
    try {
      const tag = await this.dispositionTagRepository.findOne({
        where: { id },
        relations: ['automatedAction']
      });

      if (!tag) {
        throw new HTTP404Error(ERRORS.DISPOSITION_TAG_NOT_FOUND);
      }

      return DispositionTagMapper.entityToResponseDto(tag);
    } catch (error: any) {
      if (error instanceof HTTP404Error) {
        throw error;
      }
      throw new HTTP500Error(ERRORS.ERR_SOMETHING_WENT_WRONG + ': ' + error.message);
    }
  }

  async getAllDispositionTags(dto: GetAllDispositionTagsDto): Promise<AllDispositionTagsResponse> {
    try {
      const paginate: Paginate = getPaginated(dto.pageNo || 1, dto.pageSize || 10);

      const whereConditions: any = {};

      if (dto.search) {
        whereConditions.name = Like(`%${dto.search}%`);
      }

      if (dto.automatedActionId) {
        whereConditions.automatedActionId = dto.automatedActionId;
      }

      const [tags, total] = await this.dispositionTagRepository.findAndCount({
        where: whereConditions,
        relations: ['automatedAction'],
        order: { createdAt: 'DESC' },
        skip: paginate.offset,
        take: paginate.limit
      });

      return {
        dispositionTags: tags.map((tag) => DispositionTagMapper.entityToResponseDto(tag)),
        meta: {
          count: total,
          page: paginate.pageNo,
          size: paginate.limit,
          pages: Math.ceil(total / paginate.limit)
        }
      };
    } catch (error: any) {
      throw new HTTP500Error(ERRORS.ERR_SOMETHING_WENT_WRONG + ': ' + error.message);
    }
  }

  async assignDispositionTagToLead(dto: AssignDispositionTagToLeadDto): Promise<boolean> {
    try {
      const lead = await this.leadRepository.findOne({
        where: { id: dto.leadId }
      });

      if (!lead) {
        throw new HTTP404Error('Lead not found');
      }

      const tag = await this.dispositionTagRepository.findOne({
        where: { id: dto.dispositionTagId }
      });

      if (!tag) {
        throw new HTTP404Error(ERRORS.DISPOSITION_TAG_NOT_FOUND);
      }

      const existingAssignment = await this.leadDispositionTagRepository.findOne({
        where: {
          leadId: dto.leadId,
          dispositionTagId: dto.dispositionTagId
        }
      });

      if (existingAssignment) {
        throw new HTTP404Error('Disposition tag is already assigned to this lead');
      }

      const assignment = this.leadDispositionTagRepository.create({
        leadId: dto.leadId,
        dispositionTagId: dto.dispositionTagId
      });

      await this.leadDispositionTagRepository.save(assignment);

      return true;
    } catch (error: any) {
      if (error instanceof HTTP404Error) {
        throw error;
      }
      throw new HTTP500Error(ERRORS.ERR_SOMETHING_WENT_WRONG + ': ' + error.message);
    }
  }

  async removeDispositionTagFromLead(dto: RemoveDispositionTagFromLeadDto): Promise<boolean> {
    try {
      const assignment = await this.leadDispositionTagRepository.findOne({
        where: {
          leadId: dto.leadId,
          dispositionTagId: dto.dispositionTagId
        }
      });

      if (!assignment) {
        throw new HTTP404Error('Disposition tag assignment not found');
      }

      const result = await this.leadDispositionTagRepository.delete({
        leadId: dto.leadId,
        dispositionTagId: dto.dispositionTagId
      });

      return result.affected !== undefined && result.affected > 0;
    } catch (error: any) {
      if (error instanceof HTTP404Error) {
        throw error;
      }
      throw new HTTP500Error(ERRORS.ERR_SOMETHING_WENT_WRONG + ': ' + error.message);
    }
  }

  async getDispositionTagsByLeadId(leadId: string): Promise<DispositionTagResponseDto[]> {
    try {
      const lead = await this.leadRepository.findOne({
        where: { id: leadId }
      });

      if (!lead) {
        throw new HTTP404Error(ERRORS.LEAD_NOT_FOUND);
      }

      const assignments = await this.leadDispositionTagRepository.find({
        where: { leadId },
        relations: ['dispositionTag', 'dispositionTag.automatedAction']
      });

      return assignments.map((assignment) => DispositionTagMapper.entityToResponseDto(assignment.dispositionTag));
    } catch (error: any) {
      if (error instanceof HTTP404Error) {
        throw error;
      }
      throw new HTTP500Error(ERRORS.ERR_SOMETHING_WENT_WRONG + ': ' + error.message);
    }
  }
}

export default <IDispositionTagService>new DispositionTagService();
