import { DispositionTag } from '../../db/entities/DispositionTag';
import {
  AllDispositionTagsResponse,
  CreateDispositionTagDto,
  UpdateDispositionTagDto,
  DispositionTagResponseDto,
  GetAllDispositionTagsDto,
  AssignDispositionTagToLeadDto,
  RemoveDispositionTagFromLeadDto
} from './dto';

export interface IDispositionTagService {
  createDispositionTag(dto: CreateDispositionTagDto): Promise<DispositionTagResponseDto>;
  updateDispositionTag(dto: UpdateDispositionTagDto): Promise<DispositionTagResponseDto>;
  deleteDispositionTag(id: string): Promise<boolean>;
  getDispositionTagById(id: string): Promise<DispositionTagResponseDto>;
  getAllDispositionTags(dto: GetAllDispositionTagsDto): Promise<AllDispositionTagsResponse>;
  assignDispositionTagToLead(dto: AssignDispositionTagToLeadDto): Promise<boolean>;
  removeDispositionTagFromLead(dto: RemoveDispositionTagFromLeadDto): Promise<boolean>;
  getDispositionTagsByLeadId(leadId: string): Promise<DispositionTagResponseDto[]>;
}

export interface IDispositionTagMapper {
  entityToResponseDto(entity: DispositionTag): DispositionTagResponseDto;
  createDtoToEntity(dto: CreateDispositionTagDto): Partial<DispositionTag>;
  updateDtoToEntity(dto: UpdateDispositionTagDto, entity: DispositionTag): Partial<DispositionTag>;
}
