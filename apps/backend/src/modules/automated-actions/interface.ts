import { AutomatedAction } from '../../db/entities/AutomatedAction';
import {
  AllAutomatedActionsResponse,
  CreateAutomatedActionDto,
  UpdateAutomatedActionDto,
  AutomatedActionResponseDto,
  GetAllAutomatedActionsDto
} from './dto';

export interface IAutomatedActionService {
  createAutomatedAction(dto: CreateAutomatedActionDto): Promise<AutomatedActionResponseDto>;
  updateAutomatedAction(dto: UpdateAutomatedActionDto): Promise<AutomatedActionResponseDto>;
  deleteAutomatedAction(id: string): Promise<boolean>;
  getAutomatedActionById(id: string): Promise<AutomatedActionResponseDto>;
  getAllAutomatedActions(dto: GetAllAutomatedActionsDto): Promise<AllAutomatedActionsResponse>;
}

export interface IAutomatedActionMapper {
  entityToResponseDto(entity: AutomatedAction): AutomatedActionResponseDto;
  createDtoToEntity(dto: CreateAutomatedActionDto): Partial<AutomatedAction>;
  updateDtoToEntity(dto: UpdateAutomatedActionDto, entity: AutomatedAction): Partial<AutomatedAction>;
}
