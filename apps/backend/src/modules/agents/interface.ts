import { VapiAgents, User } from '../../db/entities';
import {
  AllAgentsResponse,
  CreateAgentDto,
  GetAllAgentsDto,
  UpdateAgentDto,
  VapiAgentsDto,
  GetVapiBillingDto,
  VapiBillingResponseDto
} from './dto';

export interface IVapiAgentsService {
  deleteAgent(id: string): Promise<boolean>;
  createAgent(req: CreateAgentDto, userId: string): Promise<VapiAgentsDto>;
  updateAgent(req: UpdateAgentDto, userId: string): Promise<VapiAgentsDto>;
  getAllAgents(req: GetAllAgentsDto, userId: string): Promise<AllAgentsResponse>;
  getVapiBilling(user: User, dto: GetVapiBillingDto): Promise<VapiBillingResponseDto>;
}

export interface IVapiAgentsMapper {
  entityToDto(entity: VapiAgents): VapiAgentsDto;
  dtoToEntity(dto: CreateAgentDto, userId: string): Partial<VapiAgents>;
  updateDtoToEntity(dto: UpdateAgentDto, userId: string, entity: VapiAgents): Partial<VapiAgents>;
}
