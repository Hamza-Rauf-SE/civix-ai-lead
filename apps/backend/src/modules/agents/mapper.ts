import { VapiAgents } from '../../db/entities';
import { IVapiAgentsMapper } from './interface';
import { VapiAgentsDto, CreateAgentDto, UpdateAgentDto } from './dto';

class VapiAgentsMapper implements IVapiAgentsMapper {
  entityToDto(entity: VapiAgents): VapiAgentsDto {
    return {
      id: entity.id,
      name: entity.name,
      modal: entity.modal,
      voice: entity.voice,
      prompt: entity.prompt,
      updatedAt: entity.updatedAt,
      createdAt: entity.createdAt,
      temperature: entity.temperature,
      createdById: entity.createdById,
      isRecording: entity.isRecording,
      firstMessage: entity.firstMessage,
      modalProvider: entity.modalProvider,
      voiceProvider: entity.voiceProvider
    };
  }
  dtoToEntity(dto: CreateAgentDto, userId: string): Partial<VapiAgents> {
    return {
      name: dto.name,
      modalProvider: dto.modalProvider,
      modal: dto.modal,
      prompt: dto.prompt,
      voiceProvider: dto.voiceProvider,
      voice: dto.voice,
      firstMessage: dto.firstMessage,
      isRecording: dto.isRecording,
      temperature: dto.temperature,
      createdById: userId
    };
  }

  updateDtoToEntity(dto: UpdateAgentDto, userId: string, entity: VapiAgents): Partial<VapiAgents> {
    const updateEntity: Partial<VapiAgents> = {
      id: entity.id,
      createdById: userId,
      name: dto.name ?? entity.name,
      modalProvider: dto.modalProvider ?? entity.modalProvider,
      modal: dto.modal ?? entity.modal,
      prompt: dto.prompt ?? entity.prompt,
      voiceProvider: dto.voiceProvider ?? entity.voiceProvider,
      voice: dto.voice ?? entity.voice,
      firstMessage: dto.firstMessage ?? entity.firstMessage,
      isRecording: dto.isRecording ?? entity.isRecording,
      temperature: dto.temperature ?? entity.temperature
    };

    return updateEntity;
  }
}

export default new VapiAgentsMapper();
