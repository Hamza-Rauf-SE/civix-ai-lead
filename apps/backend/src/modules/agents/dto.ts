import { PaginationDto, PaginationResponse } from '@app/common/dto';

export class CreateAgentDto {
  name: string;
  modalProvider: string;
  modal: string;
  prompt: string;
  voiceProvider: string;
  voice: string;
  firstMessage: string;
  isRecording: boolean;
  temperature: number;
}
export class UpdateAgentDto {
  id: string;
  name?: string;
  modalProvider?: string;
  modal?: string;
  prompt?: string;
  voiceProvider?: string;
  voice?: string;
  firstMessage?: string;
  isRecording?: boolean;
  temperature?: number;
}

export interface VapiAgentsDto extends CreateAgentDto {
  id: string;
  createdById: string;
  createdAt: Date;
  updatedAt: Date;
}

export class AllAgentsResponse extends PaginationResponse {
  agents: VapiAgentsDto[];
}

export class GetAllAgentsDto extends PaginationDto {}

export interface GetVapiBillingDto {
  startDate?: string;
  endDate?: string;
  limit?: number;
}

export interface VapiCallCost {
  type: string;
  provider?: string;
  minutes?: number;
  cost: number;
}

export interface VapiCallRecord {
  id: string;
  type: string;
  status: string;
  startedAt: string | null;
  endedAt: string | null;
  cost: number | null;
  costBreakdown: {
    transport?: number;
    stt?: number;
    llm?: number;
    tts?: number;
    vapi?: number;
    total?: number;
  } | null;
  costs: VapiCallCost[] | null;
  phoneNumberId?: string | null;
  assistantId?: string | null;
  to?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface VapiBillingSummary {
  totalCost: number;
  currency: string;
  totalCalls: number;
  transportCost: number;
  sttCost: number;
  llmCost: number;
  ttsCost: number;
  vapiCost: number;
  otherCost: number;
}

export interface VapiCostDetails {
  totalNoOfCalls: number;
  totalCost: number;
  totalCallsDuration: number;
  averageCostPerMinute: number;
  currency: string;
  costBreakdownForAllCalls: {
    transport: number;
    stt: number;
    llm: number;
    tts: number;
    vapi: number;
    total: number;
  };
}

export interface VapiBillingResponseDto {
  period: {
    startDate: string;
    endDate: string;
  };
  vapiCost: VapiCostDetails;
  calls: VapiCallRecord[];
}
