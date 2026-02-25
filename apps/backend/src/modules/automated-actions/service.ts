import { Repository } from 'typeorm';
import dbManager from '../../db/manager';
import { AutomatedAction } from '../../db/entities/AutomatedAction';
import AutomatedActionMapper from './mapper';
import { IAutomatedActionService } from './interface';
import {
  AllAutomatedActionsResponse,
  CreateAutomatedActionDto,
  UpdateAutomatedActionDto,
  AutomatedActionResponseDto,
  GetAllAutomatedActionsDto
} from './dto';
import { HTTP404Error, HTTP500Error } from '../../errors';
import { ERRORS } from '../../constant';
import { getPaginated, Paginate } from '../../common/dto';

class AutomatedActionService implements IAutomatedActionService {
  private automatedActionRepository!: Repository<AutomatedAction>;

  constructor() {
    this.initialize();
  }

  private async initialize(): Promise<void> {
    this.automatedActionRepository = await dbManager.getRepository(AutomatedAction);
  }

  async createAutomatedAction(dto: CreateAutomatedActionDto): Promise<AutomatedActionResponseDto> {
    try {
      const existingAction = await this.automatedActionRepository.findOne({
        where: { name: dto.name }
      });

      if (existingAction) {
        throw new HTTP404Error(ERRORS.AUTOMATED_ACTION_NAME_ALREADY_EXISTS);
      }

      const actionEntity = AutomatedActionMapper.createDtoToEntity(dto);
      const savedAction = await this.automatedActionRepository.save(actionEntity);

      return AutomatedActionMapper.entityToResponseDto(savedAction);
    } catch (error: any) {
      if (error instanceof HTTP404Error) {
        throw error;
      }
      throw new HTTP500Error(ERRORS.ERR_SOMETHING_WENT_WRONG + ': ' + error.message);
    }
  }

  async updateAutomatedAction(dto: UpdateAutomatedActionDto): Promise<AutomatedActionResponseDto> {
    try {
      const action = await this.automatedActionRepository.findOne({
        where: { id: dto.id }
      });

      if (!action) {
        throw new HTTP404Error('Automated action not found');
      }

      if (dto.name && dto.name !== action.name) {
        const existingAction = await this.automatedActionRepository.findOne({
          where: { name: dto.name }
        });

        if (existingAction && existingAction.id !== dto.id) {
          throw new HTTP404Error(ERRORS.AUTOMATED_ACTION_NAME_ALREADY_EXISTS);
        }
      }

      const updateEntity = AutomatedActionMapper.updateDtoToEntity(dto, action);
      const updatedAction = await this.automatedActionRepository.save(updateEntity);

      return AutomatedActionMapper.entityToResponseDto(updatedAction);
    } catch (error: any) {
      if (error instanceof HTTP404Error) {
        throw error;
      }
      throw new HTTP500Error(ERRORS.ERR_SOMETHING_WENT_WRONG + ': ' + error.message);
    }
  }

  async deleteAutomatedAction(id: string): Promise<boolean> {
    try {
      const action = await this.automatedActionRepository.findOne({
        where: { id },
        relations: ['dispositionTags']
      });

      if (!action) {
        throw new HTTP404Error(ERRORS.AUTOMATED_ACTION_NOT_FOUND);
      }

      if (action.dispositionTags && action.dispositionTags.length > 0) {
        throw new HTTP404Error(ERRORS.AUTOMATED_ACTION_IN_USE);
      }

      const result = await this.automatedActionRepository.delete({ id });

      return result.affected !== undefined && result.affected > 0;
    } catch (error: any) {
      if (error instanceof HTTP404Error) {
        throw error;
      }
      throw new HTTP500Error(ERRORS.ERR_SOMETHING_WENT_WRONG + ': ' + error.message);
    }
  }

  async getAutomatedActionById(id: string): Promise<AutomatedActionResponseDto> {
    try {
      const action = await this.automatedActionRepository.findOne({
        where: { id }
      });

      if (!action) {
        throw new HTTP404Error(ERRORS.AUTOMATED_ACTION_NOT_FOUND);
      }

      return AutomatedActionMapper.entityToResponseDto(action);
    } catch (error: any) {
      if (error instanceof HTTP404Error) {
        throw error;
      }
      throw new HTTP500Error(ERRORS.ERR_SOMETHING_WENT_WRONG + ': ' + error.message);
    }
  }

  async getAllAutomatedActions(dto: GetAllAutomatedActionsDto): Promise<AllAutomatedActionsResponse> {
    try {
      const paginate: Paginate = getPaginated(dto.pageNo || 1, dto.pageSize || 10);

      const [actions, total] = await this.automatedActionRepository.findAndCount({
        order: { createdAt: 'DESC' },
        skip: paginate.offset,
        take: paginate.limit
      });

      return {
        automatedActions: actions.map((action) => AutomatedActionMapper.entityToResponseDto(action)),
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
}

export default <IAutomatedActionService>new AutomatedActionService();
