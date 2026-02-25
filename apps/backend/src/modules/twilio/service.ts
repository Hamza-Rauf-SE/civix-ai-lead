import * as twilio from 'twilio';
import TwilioMapper from './mapper';
import { Repository } from 'typeorm';
import { ERRORS } from '../../constant';
import dbManager from '../../db/manager';
import { decrypt, encrypt, retry, sleep } from '../../common/utils';
import { ITwilioService, TwilioApiKey } from './interface';
import { User } from '../../db/entities/User';
import { TwilioSubaccount } from '../../db/entities/TwilioSubaccount';
import { HTTP400Error, HTTP404Error, HTTP500Error } from '../../errors';
import { ApplicationInstance } from 'twilio/lib/rest/api/v2010/account/application';
import Twilio from 'twilio/lib/rest/Twilio';
import { VapiClient } from '@vapi-ai/server-sdk';
import { config } from '../../config/env';
import { PhoneNumber } from '../../db/entities/PhoneNumber';
import {
  BillingResponseDto,
  GetBillingDto,
  UsageRecord,
  PhoneNumberCost,
  TwilioCostDetails,
  VapiCostDetails,
  VapiCallCost
} from './dto';

const { AccessToken } = twilio.jwt;
const { VoiceGrant } = AccessToken;

export class TwilioIntegrationService implements ITwilioService {
  private master: twilio.Twilio;

  private twilioSubAccountRepository!: Repository<TwilioSubaccount>;
  private phoneNumberRepository!: Repository<PhoneNumber>;
  private vapiClient: VapiClient;

  constructor() {
    this.vapiClient = new VapiClient({ token: config.VAPI_API_KEY });
    this.initialize();
  }
  private async initialize() {
    this.twilioSubAccountRepository = await dbManager.getRepository(TwilioSubaccount);
    this.phoneNumberRepository = await dbManager.getRepository(PhoneNumber);
    this.master = twilio(process.env.TWILIO_ACCOUNT_SID!, process.env.TWILIO_AUTH_TOKEN!);
  }

  async generateToken(user: User): Promise<string> {
    try {
      const sub = await this.twilioSubAccountRepository.findOne({ where: { userId: user.id } });
      if (!sub) throw new HTTP400Error('No Twilio sub-account for user');
      if (!sub.apiKeySid || !sub.apiKeySecretEncrypted) throw new HTTP400Error('Missing API Key for sub-account');
      if (!sub.twimlAppSid) throw new HTTP400Error('Missing TwiML App for sub-account');

      const apiKeySecret = decrypt(sub.apiKeySecretEncrypted);
      const token = new AccessToken(sub.sid, sub.apiKeySid, apiKeySecret, {
        identity: `voice-${sub.sid}`,
        ttl: parseInt(process.env.TWILIO_TOKEN_TTL || '3600')
      });

      token.addGrant(
        new VoiceGrant({
          outgoingApplicationSid: sub.twimlAppSid,
          incomingAllow: true
        })
      );
      return token.toJwt();
    } catch (err: any) {
      throw new HTTP500Error(`${ERRORS.TOKEN_GENERATION_FAILED}: ${err?.message || err}`);
    }
  }

  async generateVoiceResponse(
    from: string,
    to: string | undefined,
    accountSid: string,
    callerId?: string
  ): Promise<string> {
    if (!to) {
      throw new HTTP400Error(ERRORS.TWILIO_REQUIRED_FIELDS);
    }

    const twiml = new twilio.twiml.VoiceResponse();
    const isOutboundFromClient = typeof from === 'string' && from.startsWith('client:');

    if (isOutboundFromClient) {
      if (!callerId || !/^\+\d{6,15}$/.test(callerId)) {
        throw new HTTP400Error('A valid E.164 CallerId is required for outbound calls.');
      }
      const subaccount = await this.twilioSubAccountRepository.findOne({ where: { sid: accountSid } });
      if (!subaccount) {
        throw new HTTP404Error('User Sub-account not found.');
      }
      const subaccountClient = twilio(subaccount.sid, decrypt(subaccount.authTokenEncrypted));
      try {
        const phoneNumbers = await subaccountClient.incomingPhoneNumbers.list({
          phoneNumber: callerId,
          limit: 1
        });

        if (phoneNumbers.length === 0) {
          throw new HTTP400Error('The provided CallerId does not belong to this sub-account.');
        }

        if (!phoneNumbers[0].capabilities.voice) {
          throw new HTTP400Error('The provided CallerId is not voice-enabled.');
        }
      } catch (error) {
        console.error('Error verifying caller ID:', error);
        throw new HTTP500Error('Failed to verify the caller ID.');
      }
      const dial = twiml.dial({
        callerId: callerId,
        answerOnBridge: true
      });
      dial.number(
        {
          statusCallback: `${process.env.TWIML_APP_WEBHOOK_BASE_URL}/twilio/call-status`,
          statusCallbackEvent: ['initiated', 'ringing', 'answered', 'completed'],
          statusCallbackMethod: 'POST'
        },
        to
      );
    } else {
      twiml
        .dial({
          callerId: from,
          answerOnBridge: true,
          timeout: 40
        })
        .client(`voice-${accountSid}`);
    }

    return twiml.toString();
  }

  async ensureSubaccount(userId: string): Promise<TwilioSubaccount> {
    const baseUrl = process.env.TWIML_APP_WEBHOOK_BASE_URL;
    if (!baseUrl) throw new HTTP500Error('TWIML_APP_WEBHOOK_BASE_URL is not configured');
    let sub = await this.twilioSubAccountRepository.findOne({ where: { userId } });

    if (!sub) {
      const created = await retry(
        () => this.master.api.v2010.accounts.create({ friendlyName: `user-${userId}` }),
        3,
        400
      );

      sub = await this.twilioSubAccountRepository.save(TwilioMapper.dtoToEntity(created, userId) as TwilioSubaccount);
    }

    if (!sub.authTokenEncrypted) throw new HTTP500Error('Sub-account auth token missing');
    const subClient = twilio(sub.sid, decrypt(sub.authTokenEncrypted));

    if (!sub.apiKeySid || !sub.apiKeySecretEncrypted) {
      const key: TwilioApiKey = await retry(
        () => (subClient as Twilio).newKeys.create({ friendlyName: `key-${userId}` }),
        3,
        400
      );
      if (!key?.sid || !key?.secret) throw new HTTP500Error('Failed to create sub-account API Keys');
      sub.apiKeySid = key.sid;
      sub.apiKeySecretEncrypted = encrypt(key.secret);
      await this.twilioSubAccountRepository.save(sub);
    }
    if (!sub.twimlAppSid) {
      const voiceUrl = new URL('/twilio/voice', baseUrl);
      voiceUrl.searchParams.set('uid', sub.sid);

      const app = await retry(
        () =>
          subClient.applications.create({
            friendlyName: `voice-${userId}`,
            voiceUrl: voiceUrl.toString(),
            voiceMethod: 'POST'
          }),
        3,
        400
      );
      if (!app?.sid) throw new HTTP500Error('Failed to create TwiML App');

      sub.twimlAppSid = app.sid;
      await this.twilioSubAccountRepository.save(sub);
    }

    return sub;
  }

  async clientFor(userId: string): Promise<any> {
    const sa = await this.twilioSubAccountRepository.findOneOrFail({ where: { user: { id: userId } } });
    return twilio(sa.sid, decrypt(sa.authTokenEncrypted));
  }

  async sendSms({ body, to, from }: { body: string; to: string; from?: string }) {
    return this.master.messages.create({
      body,
      to,
      from: from || process.env.TWILIO_PHONE_NUMBER
    });
  }

  async getBillingData(user: User, dto: GetBillingDto): Promise<BillingResponseDto> {
    try {
      const subaccount = await this.twilioSubAccountRepository.findOne({
        where: { userId: user.id },
        relations: ['phoneNumbers']
      });

      if (!subaccount) {
        throw new HTTP404Error('User Twilio subaccount not found');
      }

      const endDate = dto.endDate ? new Date(dto.endDate) : new Date();
      const startDate = dto.startDate
        ? new Date(dto.startDate)
        : new Date(endDate.getFullYear(), endDate.getMonth() - 1, 1);

      const subClient = twilio(subaccount.sid, decrypt(subaccount.authTokenEncrypted));

      const usageRecords = await this.fetchUsageRecords(subClient, startDate, endDate);

      const summary = this.calculateSummary(usageRecords);

      const twilioCostDetails = this.calculateTwilioCostDetails(usageRecords);

      const twilioInboundCostDetails = this.calculateTwilioInboundCostDetails(usageRecords);

      const vapiCostDetails = await this.calculateVapiCostDetails(user, startDate, endDate);

      const savedByAICalling = this.calculateSavedByAICalling(twilioCostDetails, vapiCostDetails);

      return {
        period: {
          startDate: startDate.toISOString().split('T')[0],
          endDate: endDate.toISOString().split('T')[0]
        },
        twilioCostSummary: summary,
        twilioOutboundCallsCost: twilioCostDetails,
        twilioInboundCallsCost: twilioInboundCostDetails,
        vapiCost: vapiCostDetails,
        savedByAICalling,
        usageRecords: []
        // usageRecords: usageRecords.map((record) => ({
        //   category: record.category,
        //   description: record.description,
        //   accountSid: record.accountSid,
        //   startDate: record.startDate,
        //   endDate: record.endDate,
        //   usage: record.usage,
        //   usageUnit: record.usageUnit,
        //   count: record.count,
        //   countUnit: record.countUnit,
        //   price: record.price,
        //   priceUnit: record.priceUnit,
        //   uri: record.uri
        // }))
      };
    } catch (error: any) {
      console.error('Error fetching billing data:', error);
      throw new HTTP500Error(`Failed to fetch billing data: ${error.message}`);
    }
  }

  private async fetchUsageRecords(client: any, startDate: Date, endDate: Date): Promise<any[]> {
    try {
      const records = await client.usage.records.list({
        startDate: startDate.toISOString().split('T')[0],
        endDate: endDate.toISOString().split('T')[0],
        limit: 1000
      });

      return records;
    } catch (error) {
      console.error('Error fetching usage records:', error);
      return [];
    }
  }

  private async fetchPhoneNumberCosts(
    client: any,
    startDate: Date,
    endDate: Date,
    usageRecords: any[]
  ): Promise<PhoneNumberCost[]> {
    try {
      const phoneNumbers = await client.incomingPhoneNumbers.list();
      const costs: PhoneNumberCost[] = [];

      for (const phoneNumber of phoneNumbers) {
        costs.push({
          phoneNumber: phoneNumber.phoneNumber,
          friendlyName: phoneNumber.friendlyName
        });
      }

      return costs;
    } catch (error) {
      console.error('Error fetching phone number costs:', error);
      return [];
    }
  }

  private calculateBreakdown(usageRecords: any[]) {
    const breakdown = {
      calls: {
        outbound: { count: 0, cost: '0.0000', duration: '0' },
        inbound: { count: 0, cost: '0.0000', duration: '0' }
      },
      sms: {
        outbound: { count: 0, cost: '0.0000' },
        inbound: { count: 0, cost: '0.0000' }
      }
    };

    usageRecords.forEach((record) => {
      const cost = Math.abs(parseFloat(record.price || '0'));
      const count = parseInt(record.count || '0');
      const usage = record.usage || '0';

      switch (record.category) {
        case 'calls-outbound':
        case 'calls-client':
          breakdown.calls.outbound.count += count;
          breakdown.calls.outbound.cost = (parseFloat(breakdown.calls.outbound.cost) + cost).toFixed(4);
          breakdown.calls.outbound.duration = (
            parseInt(breakdown.calls.outbound.duration) + parseInt(usage)
          ).toString();
          break;
        case 'calls-inbound':
          breakdown.calls.inbound.count += count;
          breakdown.calls.inbound.cost = (parseFloat(breakdown.calls.inbound.cost) + cost).toFixed(4);
          breakdown.calls.inbound.duration = (parseInt(breakdown.calls.inbound.duration) + parseInt(usage)).toString();
          break;
        case 'sms-outbound':
          breakdown.sms.outbound.count += count;
          breakdown.sms.outbound.cost = (parseFloat(breakdown.sms.outbound.cost) + cost).toFixed(4);
          break;
        case 'sms-inbound':
          breakdown.sms.inbound.count += count;
          breakdown.sms.inbound.cost = (parseFloat(breakdown.sms.inbound.cost) + cost).toFixed(4);
          break;
      }
    });

    return breakdown;
  }

  private calculateSummary(usageRecords: any[]) {
    const totalPriceRecord = usageRecords.find((record) => record.category === 'totalprice');
    const totalCost = totalPriceRecord ? Math.abs(parseFloat(totalPriceRecord.price || '0')) : 0;
    const callsRecord = usageRecords.find((record) => record.category === 'calls');
    const callsCost = callsRecord ? Math.abs(parseFloat(callsRecord.price || '0')) : 0;

    const smsRecord = usageRecords.find((record) => record.category === 'sms');
    const mmsRecord = usageRecords.find((record) => record.category === 'mms');
    const smsCost =
      (smsRecord ? Math.abs(parseFloat(smsRecord.price || '0')) : 0) +
      (mmsRecord ? Math.abs(parseFloat(mmsRecord.price || '0')) : 0);

    const phoneNumbersRecord = usageRecords.find((record) => record.category === 'phonenumbers');
    const phoneNumbersCost = phoneNumbersRecord ? Math.abs(parseFloat(phoneNumbersRecord.price || '0')) : 0;

    const otherCost = usageRecords
      .filter(
        (record) =>
          record.category !== 'calls' &&
          record.category !== 'sms' &&
          record.category !== 'mms' &&
          record.category !== 'phonenumbers' &&
          record.category !== 'totalprice' &&
          !record.category.startsWith('calls-') &&
          !record.category.startsWith('sms-') &&
          !record.category.startsWith('mms-') &&
          !record.category.startsWith('phonenumbers-')
      )
      .reduce((sum, record) => sum + Math.abs(parseFloat(record.price || '0')), 0);

    return {
      totalCost: totalCost.toFixed(4),
      currency: 'USD',
      callsCost: callsCost.toFixed(4),
      smsCost: smsCost.toFixed(4),
      phoneNumbersCost: phoneNumbersCost.toFixed(4),
      otherCost: otherCost.toFixed(4)
    };
  }

  private calculateTwilioCostDetails(usageRecords: any[]): TwilioCostDetails {
    const outboundCallsRecord = usageRecords.find((record) => record.category === 'calls-outbound');

    let totalNoOfCalls = 0;
    let totalCallsCost = 0;
    let totalCallsDuration = 0;

    if (outboundCallsRecord) {
      totalNoOfCalls = parseInt(outboundCallsRecord.count || '0');
      totalCallsCost = Math.abs(parseFloat(outboundCallsRecord.price || '0'));
      totalCallsDuration = Math.floor(parseInt(outboundCallsRecord.usage || '0')); // Round down to whole minutes
    }
    const averageCostPerMinute = totalCallsDuration > 0 ? totalCallsCost / totalCallsDuration : 0;

    console.log(
      `Twilio Outbound Cost Details: ${totalNoOfCalls} calls, ${totalCallsDuration} minutes, $${totalCallsCost}`
    );

    return {
      totalNoOfCalls,
      totalCallsCost: Math.round(totalCallsCost * 100) / 100,
      totalCallsDuration,
      averageCostPerMinute: Math.round(averageCostPerMinute * 100) / 100,
      currency: 'USD'
    };
  }

  private async calculateVapiCostDetails(user: User, startDate: Date, endDate: Date): Promise<VapiCostDetails> {
    try {
      const phoneNumbers = await this.phoneNumberRepository.find({
        where: {
          subaccount: { user: { id: user.id } },
          isDeleted: false
        },
        relations: ['subaccount', 'subaccount.user']
      });

      const vapiPhoneNumberIds = phoneNumbers
        .map((pn) => pn.vapiPhoneNumber)
        .filter((vapiId): vapiId is string => Boolean(vapiId) && vapiId.trim() !== '');

      console.log(`Found ${vapiPhoneNumberIds.length} VAPI phone numbers for user ${user.id}:`, vapiPhoneNumberIds);

      if (vapiPhoneNumberIds.length === 0) {
        console.log(`No VAPI phone numbers found for user ${user.id}, returning empty cost details`);
        return {
          totalNoOfCalls: 0,
          totalCost: 0,
          totalCallsDuration: 0,
          averageCostPerMinute: 0,
          currency: 'USD',
          costBreakdownForAllCalls: {
            transport: 0,
            stt: 0,
            llm: 0,
            tts: 0,
            vapi: 0,
            total: 0
          }
        };
      }

      const allUserCalls: any[] = [];
      for (const phoneNumberId of vapiPhoneNumberIds) {
        console.log(`Fetching VAPI calls for phone number: ${phoneNumberId}`);
        const callsForPhone = await this.fetchVapiCalls({
          phoneNumberId: phoneNumberId,
          limit: 1000,
          createdAtGe: startDate.toISOString(),
          createdAtLe: endDate.toISOString()
        });
        allUserCalls.push(...callsForPhone);
        console.log(`Found ${callsForPhone.length} calls for phone number ${phoneNumberId}`);
      }

      console.log(`Total VAPI calls found for user: ${allUserCalls.length}`);
      const processedCalls = this.processVapiCalls(allUserCalls);
      return this.aggregateVapiCostDetails(processedCalls);
    } catch (error: any) {
      console.error('Error calculating VAPI costs:', error);
      return {
        totalNoOfCalls: 0,
        totalCost: 0,
        totalCallsDuration: 0,
        averageCostPerMinute: 0,
        currency: 'USD',
        costBreakdownForAllCalls: {
          transport: 0,
          stt: 0,
          llm: 0,
          tts: 0,
          vapi: 0,
          total: 0
        }
      };
    }
  }

  private async fetchVapiCalls(params: {
    phoneNumberId?: string;
    limit?: number;
    createdAtGe?: string;
    createdAtLe?: string;
  }): Promise<any[]> {
    try {
      const requestParams: any = {};

      if (params.phoneNumberId) requestParams.phoneNumberId = params.phoneNumberId;
      if (params.limit) requestParams.limit = params.limit;
      if (params.createdAtGe) requestParams.createdAtGe = params.createdAtGe;
      if (params.createdAtLe) requestParams.createdAtLe = params.createdAtLe;

      console.log('Fetching VAPI calls with params:', requestParams);
      const calls = await this.vapiClient.calls.list(requestParams);
      console.log(`VAPI API returned ${Array.isArray(calls) ? calls.length : 0} calls`);

      return Array.isArray(calls) ? calls : [];
    } catch (error: any) {
      console.error('Error fetching calls from VAPI:', error);
      return [];
    }
  }

  private processVapiCalls(calls: any[]): any[] {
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
      createdAt: call.createdAt,
      updatedAt: call.updatedAt
    }));
  }

  private aggregateVapiCostDetails(calls: any[]): VapiCostDetails {
    let totalCost = 0;
    let totalCallsDuration = 0;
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
        const durationMinutes = durationMs / (1000 * 60); // Convert milliseconds to minutes
        totalCallsDuration += durationMinutes;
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

    console.log(`VAPI Cost Details: ${calls.length} calls, ${Math.floor(totalCallsDuration)} minutes, $${totalCost}`);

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

  private calculateTwilioInboundCostDetails(usageRecords: any[]): TwilioCostDetails {
    const inboundRecords = usageRecords.filter(
      (record) =>
        record.category === 'calls-inbound' ||
        record.category === 'calls-inbound-local' ||
        record.category === 'calls-inbound-mobile' ||
        record.category === 'calls-inbound-tollfree'
    );

    let totalNoOfCalls = 0;
    let totalCallsCost = 0;
    let totalCallsDuration = 0;

    inboundRecords.forEach((record) => {
      totalNoOfCalls += parseInt(record.count || '0');
      totalCallsCost += Math.abs(parseFloat(record.price || '0'));
      totalCallsDuration += Math.floor(parseInt(record.usage || '0'));
    });

    const averageCostPerMinute = totalCallsDuration > 0 ? totalCallsCost / totalCallsDuration : 0;

    console.log(
      `Twilio Inbound Cost Details: ${totalNoOfCalls} calls, ${totalCallsDuration} minutes, $${totalCallsCost}`
    );

    return {
      totalNoOfCalls,
      totalCallsCost: Math.round(totalCallsCost * 100) / 100,
      totalCallsDuration,
      averageCostPerMinute: Math.round(averageCostPerMinute * 100) / 100,
      currency: 'USD'
    };
  }

  private calculateSavedByAICalling(twilioCost: TwilioCostDetails, vapiCost: VapiCostDetails): number {
    const twilioAverageCostPerMinute = twilioCost.averageCostPerMinute;
    const vapiCallDuration = vapiCost.totalCallsDuration;
    const vapiActualCost = vapiCost.totalCost;

    if (twilioAverageCostPerMinute === 0 || vapiCallDuration === 0 || vapiActualCost === 0) {
      console.log('Cannot calculate savings: insufficient data for comparison');
      return 0;
    }

    const estimatedTwilioCostForVapiCalls = twilioAverageCostPerMinute * vapiCallDuration;

    const savings = estimatedTwilioCostForVapiCalls - vapiActualCost;
    const savingsPercentage = (savings / estimatedTwilioCostForVapiCalls) * 100;

    console.log(
      `Savings calculation: VAPI ${vapiCost.totalNoOfCalls} calls (${vapiCallDuration} min) cost $${vapiActualCost}`
    );
    console.log(`Same calls via Twilio would cost: $${estimatedTwilioCostForVapiCalls.toFixed(4)}`);
    console.log(`Savings: $${savings.toFixed(4)} (${savingsPercentage.toFixed(1)}%)`);

    return Math.max(0, Math.round(savingsPercentage * 100) / 100);
  }
}

export default new TwilioIntegrationService();
