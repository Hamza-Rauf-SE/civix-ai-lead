import { AutomatedAction } from '../../db/entities/AutomatedAction';
import { IAutomatedActionMapper } from './interface';
import { AutomatedActionResponseDto, CreateAutomatedActionDto, UpdateAutomatedActionDto } from './dto';

class AutomatedActionMapper implements IAutomatedActionMapper {
  entityToResponseDto(entity: AutomatedAction): AutomatedActionResponseDto {
    return {
      id: entity.id,
      name: entity.name,
      actionTypes: entity.actionTypes,
      smsScheduleTime: entity.smsScheduleTime,
      smsText: entity.smsText,
      emailSubject: entity.emailSubject,
      emailBody: entity.emailBody,
      dispositionTagIds: entity.dispositionTagIds,
      pipelineId: entity.pipelineId,
      notesText: entity.notesText,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt
    };
  }

  createDtoToEntity(dto: CreateAutomatedActionDto): Partial<AutomatedAction> {
    return {
      name: dto.name,
      actionTypes: dto.actionTypes,
      smsScheduleTime: dto.smsScheduleTime,
      smsText: dto.smsText,
      emailSubject: dto.emailSubject,
      emailBody: dto.emailBody,
      dispositionTagIds: dto.dispositionTagIds,
      pipelineId: dto.pipelineId,
      notesText: dto.notesText
    };
  }

  updateDtoToEntity(dto: UpdateAutomatedActionDto, entity: AutomatedAction): Partial<AutomatedAction> {
    return {
      id: entity.id,
      name: dto.name ?? entity.name,
      actionTypes: dto.actionTypes ?? entity.actionTypes,
      smsScheduleTime: dto.smsScheduleTime ?? entity.smsScheduleTime,
      smsText: dto.smsText ?? entity.smsText,
      emailSubject: dto.emailSubject ?? entity.emailSubject,
      emailBody: dto.emailBody ?? entity.emailBody,
      dispositionTagIds: dto.dispositionTagIds ?? entity.dispositionTagIds,
      pipelineId: dto.pipelineId ?? entity.pipelineId,
      notesText: dto.notesText ?? entity.notesText
    };
  }
}

export default new AutomatedActionMapper();
