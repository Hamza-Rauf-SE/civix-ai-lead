import { DispositionTag } from '../../db/entities/DispositionTag';
import { IDispositionTagMapper } from './interface';
import { DispositionTagResponseDto, CreateDispositionTagDto, UpdateDispositionTagDto } from './dto';

class DispositionTagMapper implements IDispositionTagMapper {
  entityToResponseDto(entity: DispositionTag): DispositionTagResponseDto {
    return {
      id: entity.id,
      name: entity.name,
      backgroundColor: entity.backgroundColor,
      fontColor: entity.fontColor,
      automatedActionId: entity.automatedActionId,
      automatedAction: entity.automatedAction
        ? {
            id: entity.automatedAction.id,
            name: entity.automatedAction.name,
            actionTypes: entity.automatedAction.actionTypes,
            smsScheduleTime: entity.automatedAction.smsScheduleTime,
            smsText: entity.automatedAction.smsText,
            emailSubject: entity.automatedAction.emailSubject,
            emailBody: entity.automatedAction.emailBody
          }
        : undefined,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt
    };
  }

  createDtoToEntity(dto: CreateDispositionTagDto): Partial<DispositionTag> {
    return {
      name: dto.name,
      backgroundColor: dto.backgroundColor,
      fontColor: dto.fontColor,
      automatedActionId: dto.automatedActionId
    };
  }

  updateDtoToEntity(dto: UpdateDispositionTagDto, entity: DispositionTag): Partial<DispositionTag> {
    return {
      id: entity.id,
      name: dto.name ?? entity.name,
      backgroundColor: dto.backgroundColor ?? entity.backgroundColor,
      fontColor: dto.fontColor ?? entity.fontColor,
      automatedActionId: dto.automatedActionId ?? entity.automatedActionId
    };
  }
}

export default new DispositionTagMapper();
