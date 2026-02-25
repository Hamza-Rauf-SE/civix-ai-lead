import { Request } from 'express';
import { IsOptional, IsDateString } from 'class-validator';

export interface SendSmsDto {
  to: string;
  body: string;
}

export interface TokenResponseDto {
  token: string;
}

export interface VoiceRequest extends Request {
  body: {
    To?: string;
    to?: string;
    From?: string;
    from?: string;
    CallSid?: string;
    AccountSid?: string;
    Direction?: string;
    CallStatus?: string;
  };
}

export class GetBillingDto {
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @IsOptional()
  @IsDateString()
  endDate?: string;
}

export interface UsageRecord {
  category: string;
  description: string;
  accountSid: string;
  startDate: string;
  endDate: string;
  usage: string;
  usageUnit: string;
  count: string;
  countUnit: string;
  price: string;
  priceUnit: string;
  uri: string;
}

export interface PhoneNumberCost {
  phoneNumber: string;
  friendlyName?: string;
}

export interface TwilioCostDetails {
  totalNoOfCalls: number;
  totalCallsCost: number;
  totalCallsDuration: number;
  averageCostPerMinute: number;
  currency: string;
}

export interface VapiCallCost {
  type: string;
  provider?: string;
  minutes?: number;
  cost: number;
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

export interface BillingResponseDto {
  period: {
    startDate: string;
    endDate: string;
  };
  twilioCostSummary: {
    totalCost: string;
    currency: string;
    callsCost: string;
    smsCost: string;
    phoneNumbersCost: string;
    otherCost: string;
  };
  twilioOutboundCallsCost: TwilioCostDetails;
  twilioInboundCallsCost: TwilioCostDetails;
  vapiCost: VapiCostDetails;
  savedByAICalling: number;
  usageRecords: UsageRecord[];
}
