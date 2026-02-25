import { Repository } from 'typeorm';
import dbManager from '../../db/manager';
import { VapiAgents, User, PhoneNumber } from '../../db/entities';
import VapiAgentsMapper from './mapper';
import { IVapiAgentsService } from './interface';
import {
  AllAgentsResponse,
  CreateAgentDto,
  GetAllAgentsDto,
  UpdateAgentDto,
  VapiAgentsDto,
  GetVapiBillingDto,
  VapiBillingResponseDto,
  VapiCallRecord,
  VapiCallCost,
  VapiCostDetails
} from './dto';
import { HTTP404Error, HTTP500Error } from '../../errors';
import { ERRORS } from '../../constant';
import { getPaginated, Paginate } from '../../common/dto';
import { VapiClient } from '@vapi-ai/server-sdk';
import { config } from '../../config/env';

class VapiAgentsService implements IVapiAgentsService {
  private vapiAgentsRepository!: Repository<VapiAgents>;
  private phoneNumberRepository!: Repository<PhoneNumber>;
  private vapiClient: VapiClient;

  constructor() {
    this.vapiClient = new VapiClient({ token: config.VAPI_API_KEY });
    this.initialize();
  }

  private async initialize(): Promise<void> {
    this.vapiAgentsRepository = await dbManager.getRepository(VapiAgents);
    this.phoneNumberRepository = await dbManager.getRepository(PhoneNumber);
  }

  async createAgent(req: CreateAgentDto, userId: string): Promise<VapiAgentsDto> {
    const existingAgent = await this.vapiAgentsRepository.findOne({ where: { name: req.name } });
    if (existingAgent) {
      throw new HTTP404Error(ERRORS.AGENT_NAME_ALREADY_EXISTS);
    }

    const agentEntity = VapiAgentsMapper.dtoToEntity(req, userId);

    const savedAgent = await this.vapiAgentsRepository.save(agentEntity);

    return VapiAgentsMapper.entityToDto(savedAgent);
  }

  async updateAgent(req: UpdateAgentDto, userId: string): Promise<VapiAgentsDto> {
    const agent = await this.vapiAgentsRepository.findOne({ where: { id: req.id } });

    if (!agent) {
      throw new HTTP404Error(ERRORS.AGENT_NOT_FOUND);
    }

    Object.assign(agent, VapiAgentsMapper.updateDtoToEntity(req, userId, agent));

    const updatedAgent = await this.vapiAgentsRepository.save(agent);
    return VapiAgentsMapper.entityToDto(updatedAgent);
  }

  async deleteAgent(id: string): Promise<boolean> {
    const agent = await this.vapiAgentsRepository.findOne({ where: { id } });

    if (!agent) {
      throw new HTTP404Error(ERRORS.AGENT_NOT_FOUND);
    }

    const result = await this.vapiAgentsRepository.delete({ id: agent.id });

    if (result.affected > 0) return true;

    return false;
  }

  async getAllAgents(req: GetAllAgentsDto, userId: string): Promise<AllAgentsResponse> {
    const paginate: Paginate = getPaginated(req.pageNo || 1, req.pageSize || 10);

    const [agents, total] = await this.vapiAgentsRepository.findAndCount({
      where: { createdById: userId },
      order: { createdAt: 'DESC' },
      skip: paginate.offset,
      take: paginate.limit
    });

    return {
      agents: agents.map((agent) => VapiAgentsMapper.entityToDto(agent)),
      meta: {
        count: total,
        page: paginate.pageNo,
        size: paginate.limit,
        pages: Math.ceil(total / paginate.limit)
      }
    };
  }

  async getVapiBilling(user: User, dto: GetVapiBillingDto): Promise<VapiBillingResponseDto> {
    try {
      const endDate = dto.endDate ? new Date(dto.endDate) : new Date();
      const startDate = dto.startDate
        ? new Date(dto.startDate)
        : new Date(endDate.getFullYear(), endDate.getMonth() - 1, endDate.getDate());

      const phoneNumbers = await this.phoneNumberRepository.find({
        where: {
          subaccount: { user: { id: user.id } },
          isDeleted: false
        },
        relations: ['subaccount', 'subaccount.user']
      });

      console.log(`Found ${phoneNumbers.length} phone numbers for user ${user.id}`);

      const vapiPhoneNumberIds = phoneNumbers
        .map((pn) => pn.vapiPhoneNumber)
        .filter((vapiId): vapiId is string => Boolean(vapiId) && vapiId.trim() !== '');

      console.log(`Found ${vapiPhoneNumberIds.length} VAPI phone numbers for user ${user.id}:`, vapiPhoneNumberIds);

      if (vapiPhoneNumberIds.length === 0) {
        console.log(`No VAPI phone numbers found for user ${user.id}, fetching all calls`);
      }

      const allCalls = await this.fetchVapiCalls({
        limit: dto.limit || 100,
        createdAtGe: startDate.toISOString(),
        createdAtLe: endDate.toISOString()
      });

      const userCalls =
        vapiPhoneNumberIds.length > 0
          ? allCalls.filter((call) => {
              const hasMatchingPhoneNumber = call.phoneNumberId && vapiPhoneNumberIds.includes(call.phoneNumberId);
              if (hasMatchingPhoneNumber) {
                console.log(`Call ${call.id} matches user's phone number ${call.phoneNumberId}`);
              }
              return hasMatchingPhoneNumber;
            })
          : allCalls;

      console.log(`Filtered to ${userCalls.length} calls belonging to user's phone numbers`);

      const processedCalls = this.processVapiCalls(userCalls);
      const vapiCostDetails = this.calculateVapiCostDetails(processedCalls);

      console.log(`Processed ${processedCalls.length} calls for billing calculation`);

      return {
        period: {
          startDate: startDate.toISOString().split('T')[0],
          endDate: endDate.toISOString().split('T')[0]
        },
        vapiCost: vapiCostDetails,
        // calls: processedCalls
        calls: []
      };
    } catch (error: any) {
      console.error('Error fetching VAPI billing data:', error);
      throw new HTTP500Error(`Failed to fetch VAPI billing data: ${error.message}`);
    }
  }

  private async fetchVapiCalls(params: { limit?: number; createdAtGe?: string; createdAtLe?: string }): Promise<any[]> {
    try {
      const requestParams: any = {};

      if (params.limit) requestParams.limit = params.limit;
      if (params.createdAtGe) requestParams.createdAtGe = params.createdAtGe;
      if (params.createdAtLe) requestParams.createdAtLe = params.createdAtLe;

      console.log('Fetching VAPI calls with params:', requestParams);
      const calls = await this.vapiClient.calls.list(requestParams);
      console.log(`VAPI API returned ${Array.isArray(calls) ? calls.length : 0} calls`);

      return Array.isArray(calls) ? calls : [];
    } catch (error: any) {
      console.error('Error fetching calls from VAPI:', error);
      throw new HTTP500Error(`Failed to fetch calls from VAPI: ${error.message}`);
    }
  }

  private processVapiCalls(calls: any[]): VapiCallRecord[] {
    return calls.map((call) => ({
      id: call.id,
      type: call.type || 'unknown',
      status: call.status || 'unknown',
      startedAt: call.startedAt || null,
      endedAt: call.endedAt || null,
      cost: call.cost || 0,
      costBreakdown: call.costBreakdown
        ? {
            transport: call.costBreakdown.transport || 0,
            stt: call.costBreakdown.stt || 0,
            llm: call.costBreakdown.llm || 0,
            tts: call.costBreakdown.tts || 0,
            vapi: call.costBreakdown.vapi || 0,
            total: call.costBreakdown.total || 0
          }
        : null,
      costs: call.costs
        ? call.costs.map((cost: any) => ({
            type: cost.type,
            provider: cost.provider,
            minutes: cost.minutes,
            cost: cost.cost
          }))
        : null,
      phoneNumberId: call.phoneNumberId || null,
      assistantId: call.assistantId || null,
      to: this.extractDestinationNumber(call),
      createdAt: call.createdAt,
      updatedAt: call.updatedAt
    }));
  }

  private extractDestinationNumber(call: any): string | null {
    if (call.customer?.number) {
      return call.customer.number;
    }
    if (call.destination?.number) {
      return call.destination.number;
    }
    return null;
  }

  private calculateVapiCostDetails(calls: VapiCallRecord[]): VapiCostDetails {
    let totalCost = 0;
    let totalCallsDuration = 0; // in minutes
    let transportTotal = 0;
    let sttTotal = 0;
    let llmTotal = 0;
    let ttsTotal = 0;
    let vapiTotal = 0;

    calls.forEach((call) => {
      if (call.cost) {
        totalCost += call.cost;
      }
      if (call.startedAt && call.endedAt) {
        const startTime = new Date(call.startedAt).getTime();
        const endTime = new Date(call.endedAt).getTime();
        const durationMs = endTime - startTime;
        const durationMinutes = durationMs / (1000 * 60);
        totalCallsDuration += durationMinutes;

        console.log(`Call ${call.id}: Duration = ${Math.round(durationMinutes * 100) / 100} minutes`);
      }

      if (call.costBreakdown) {
        transportTotal += call.costBreakdown.transport || 0;
        sttTotal += call.costBreakdown.stt || 0;
        llmTotal += call.costBreakdown.llm || 0;
        ttsTotal += call.costBreakdown.tts || 0;
        vapiTotal += call.costBreakdown.vapi || 0;
      }
    });
    const averageCostPerMinute = totalCallsDuration > 0 ? totalCost / totalCallsDuration : 0;

    console.log(`Total duration calculated: ${totalCallsDuration} minutes across ${calls.length} calls`);

    return {
      totalNoOfCalls: calls.length,
      totalCost: Math.round(totalCost * 100) / 100,
      totalCallsDuration: Math.floor(totalCallsDuration),
      averageCostPerMinute: Math.round(averageCostPerMinute * 100) / 100,
      currency: 'USD',
      costBreakdownForAllCalls: {
        transport: Math.round(transportTotal * 100) / 100,
        stt: Math.round(sttTotal * 100) / 100,
        llm: Math.round(llmTotal * 100) / 100,
        tts: Math.round(ttsTotal * 100) / 100,
        vapi: Math.round(vapiTotal * 100) / 100,
        total: Math.round((transportTotal + sttTotal + llmTotal + ttsTotal + vapiTotal) * 100) / 100
      }
    };
  }
}

export default <IVapiAgentsService>new VapiAgentsService();
