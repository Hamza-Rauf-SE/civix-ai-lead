import { Twilio } from 'twilio';
import { ERRORS } from '../../constant';
import dbManager from '../../db/manager';
import PhoneNumberMapper from './mapper';
import { decrypt } from '../../common/utils';
import { VapiClient } from '@vapi-ai/server-sdk';
import { IPhoneNumberService } from './interface';
import TwilioIntegrationService from '../twilio/service';
import { HTTP404Error, HTTP400Error } from '../../errors';
import { PhoneNumber, TwilioSubaccount, User } from '../../db/entities';
import { PhoneNumberStatus, PurchaseMode, PurchasePhoneNumberDto, UpdatePhoneNumberDto, VapiCallDto } from './dto';
import { Repository } from 'typeorm';
import { PhoneNumbersCreateResponse } from '@vapi-ai/server-sdk/dist/cjs/api';
import { UserDto } from '../auth/dto';
import { QueueMessage } from '@app/services/sqs.service';

class PhoneNumberService implements IPhoneNumberService {
  private phoneRepo: any;
  private vapi: VapiClient;
  private twilioSubAccountRepository!: Repository<TwilioSubaccount>;

  constructor() {
    this.initialize();
  }

  private async initialize() {
    this.phoneRepo = await dbManager.getRepository(PhoneNumber);
    this.twilioSubAccountRepository = await dbManager.getRepository(TwilioSubaccount);
    this.vapi = new VapiClient({
      token: process.env.VAPI_API_KEY || ''
    });
  }

  async registerVapiNumber(phone: string, sid: string, authToken: string): Promise<PhoneNumbersCreateResponse> {
    try {
      const phoneNumber = await this.vapi.phoneNumbers.create({
        number: phone,
        provider: 'twilio',
        twilioAccountSid: sid,
        twilioAuthToken: decrypt(authToken)
      });

      return phoneNumber;
    } catch (error) {
      throw error;
    }
  }

  async vapiOutboundCall(req: QueueMessage, user: UserDto): Promise<any> {
    try {
      const call = await this.vapi.calls.create({
        assistantId: process.env.VAPI_ASSISTANT_ID || '',
        phoneNumberId: req.phoneNumberId,
        customer: {
          number: req.leadPhone,
          externalId: req.leadId
        },
        assistantOverrides: {
          variableValues: {
            name: req.leadName,
            address: `${user.userAddress.address}, ${user.userAddress.city}, ${user.userAddress.state} ${user.userAddress.zipcode}`,
            email: req.leadEmail,
            leadQuestion: req.agent.prompt
          },
          voice: {
            voiceId: req.agent.voice,
            provider: req.agent.voiceProvider as any
          },
          model: {
            model: req.agent.modal,
            provider: req.agent.modalProvider as any,
            messages: [{ role: 'system', content: req.agent.prompt }]
          },
          firstMessage: req.agent.firstMessage,
          server: { url: process.env.VAPI_SERVER_URL! },
          serverMessages: ['end-of-call-report'],
          analysisPlan: {
            summaryPrompt:
              'Summarize the call as a concise list of Q/A pairs in order: for each AI question, include the user’s direct answer if present.',
            structuredDataPrompt:
              'Extract every assistant-authored question and the caller’s corresponding answer (if present), in chronological order.',
            structuredDataSchema: {
              type: 'object',
              properties: {
                qa: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      question: { type: 'string', description: 'Exact assistant question' },
                      answer: { type: 'string', description: 'Caller’s answer (empty if none)' }
                    },
                    required: ['question']
                  }
                }
              },
              required: ['qa']
            }
          } as any
        }
      });
      return call;
    } catch (error) {
      console.error('Error making outbound call:', error);
      throw error;
    }
  }

  async purchaseNumber(dto: PurchasePhoneNumberDto, user: User): Promise<TwilioSubaccount> {
    const subaccount = await TwilioIntegrationService.ensureSubaccount(user.id);

    if (!subaccount) {
      throw new HTTP404Error(ERRORS.SUBACCOUNT_NOT_FOUND);
    }

    const decryptedToken = decrypt(subaccount.authTokenEncrypted);
    const twilioClient = new Twilio(subaccount.sid, decryptedToken, { accountSid: subaccount.sid });

    const purchasedPhoneNumbers: PhoneNumber[] = [];
    const sub = await this.twilioSubAccountRepository.findOne({ where: { userId: user.id } });

    const existingPhoneNumbers = await this.phoneRepo.find({ where: { subaccountId: subaccount.id } });

    let isFirstPhoneNumber = existingPhoneNumbers.length === 0;

    if (dto.mode === PurchaseMode.STATE) {
      for (const stateData of dto.states || []) {
        const searchResult = await twilioClient
          .availablePhoneNumbers('US')
          .local.list({ inRegion: stateData.state, limit: stateData.quantity });

        if (!searchResult || searchResult.length === 0) {
          throw new HTTP400Error(ERRORS.PHONE_NUMBER_NOT_AVAILABLE);
        }

        for (const availableNumber of searchResult) {
          const purchased = await twilioClient.incomingPhoneNumbers.create({
            phoneNumber: availableNumber.phoneNumber,
            voiceApplicationSid: sub.twimlAppSid
          });

          const phoneNumberEntity = PhoneNumberMapper.twilioResponseToEntity(
            stateData.state,
            stateData.quantity,
            subaccount.id,
            availableNumber,
            dto,
            purchased,
            isFirstPhoneNumber
          );

          const savedPhoneNumber = await this.phoneRepo.save(phoneNumberEntity);
          purchasedPhoneNumbers.push(savedPhoneNumber);

          if (isFirstPhoneNumber) {
            isFirstPhoneNumber = false;
            const vapiNumber = await this.registerVapiNumber(
              purchased.phoneNumber,
              subaccount.sid,
              subaccount.authTokenEncrypted
            );
            savedPhoneNumber[0].vapiPhoneNumber = vapiNumber.id;
            await this.phoneRepo.save(savedPhoneNumber);
          }
        }
      }
    } else if (dto.mode === PurchaseMode.AREA_CODE) {
      const searchResult = await twilioClient
        .availablePhoneNumbers('US')
        .local.list({ areaCode: Number(dto.areaCode), limit: 1 });

      if (!searchResult || searchResult.length === 0) {
        throw new HTTP400Error(ERRORS.PHONE_NUMBER_NOT_AVAILABLE);
      }

      const availableNumber = searchResult[0];

      const purchased = await twilioClient.incomingPhoneNumbers.create({
        phoneNumber: availableNumber.phoneNumber,
        voiceApplicationSid: sub.twimlAppSid
      });

      const phoneNumberEntity = PhoneNumberMapper.twilioResponseToEntity(
        availableNumber.region,
        1,
        subaccount.id,
        availableNumber,
        dto,
        purchased,
        isFirstPhoneNumber
      );

      const savedPhoneNumber = await this.phoneRepo.save(phoneNumberEntity);
      purchasedPhoneNumbers.push(savedPhoneNumber);

      if (isFirstPhoneNumber) {
        isFirstPhoneNumber = false;
        const vapiNumber = await this.registerVapiNumber(
          purchased.phoneNumber,
          subaccount.sid,
          subaccount.authTokenEncrypted
        );
        savedPhoneNumber[0].vapiPhoneNumber = vapiNumber.id;
        await this.phoneRepo.save(savedPhoneNumber);
      }
    } else if (dto.mode === PurchaseMode.TOLL_FREE) {
      let searchResult;

      if (Number(dto.tollFreePrefix)) {
        searchResult = await twilioClient
          .availablePhoneNumbers('US')
          .tollFree.list({ areaCode: Number(dto.tollFreePrefix), limit: 1 });
      } else {
        searchResult = await twilioClient.availablePhoneNumbers('US').tollFree.list({ limit: 1 });
      }

      if (!searchResult || searchResult.length === 0) {
        throw new HTTP400Error(ERRORS.PHONE_NUMBER_NOT_AVAILABLE);
      }

      const availableNumber = searchResult[0];

      const purchased = await twilioClient.incomingPhoneNumbers.create({
        phoneNumber: availableNumber.phoneNumber,
        voiceApplicationSid: sub.twimlAppSid
      });

      const phoneNumberEntity = PhoneNumberMapper.twilioResponseToEntity(
        availableNumber.region,
        1,
        subaccount.id,
        availableNumber,
        dto,
        purchased,
        isFirstPhoneNumber
      );

      const savedPhoneNumber = await this.phoneRepo.save(phoneNumberEntity);
      purchasedPhoneNumbers.push(savedPhoneNumber);

      if (isFirstPhoneNumber) {
        isFirstPhoneNumber = false;
        const vapiNumber = await this.registerVapiNumber(
          purchased.phoneNumber,
          subaccount.sid,
          subaccount.authTokenEncrypted
        );
        savedPhoneNumber.vapiPhoneNumber = vapiNumber.id;
        await this.phoneRepo.save(savedPhoneNumber);
      }
    }

    const subAccount = await this.twilioSubAccountRepository.findOne({
      where: { id: subaccount.id },
      relations: { phoneNumbers: true }
    });
    if (!subAccount) {
      throw new HTTP404Error(ERRORS.SUBACCOUNT_NOT_FOUND);
    }

    return subAccount;
  }

  async getAllPhoneNumbers(user: User): Promise<PhoneNumber[]> {
    if (!user.twilioSubaccount) {
      throw new HTTP404Error(ERRORS.SUBACCOUNT_NOT_FOUND);
    }

    const phoneNumbers = await this.phoneRepo.find({
      where: { subaccountId: user.twilioSubaccount.id }
    });

    return phoneNumbers;
  }

  async UpdatePhoneNumber(dto: UpdatePhoneNumberDto, user: User): Promise<boolean> {
    const phoneNumber: PhoneNumber = await this.phoneRepo.findOne({
      where: { id: dto.phoneNumberId, subaccountId: user.twilioSubaccount.id }
    });

    if (!phoneNumber) {
      throw new HTTP404Error(ERRORS.PHONE_NUMBER_NOT_FOUND);
    }

    if (dto.status && !Object.values(PhoneNumberStatus).includes(dto.status)) {
      throw new HTTP400Error(ERRORS.INVALID_PHONE_NUMBER_STATUS);
    }

    if (dto.status === PhoneNumberStatus.DELETED) {
      const result = await this.phoneRepo.delete({ id: phoneNumber.id });
      if (result.affected > 0) return true;
      return false;
    }

    if (dto.status === PhoneNumberStatus.DEFAULT) {
      const otherDefaults = await this.phoneRepo.find({
        where: { subaccountId: user.twilioSubaccount.id, status: PhoneNumberStatus.DEFAULT }
      });

      if (otherDefaults.length > 0) {
        for (const other of otherDefaults) {
          if (other.id !== dto.phoneNumberId) {
            other.isDefault = false;
            other.status = PhoneNumberStatus.ACTIVE;
            other.updatedAt = new Date();
            await this.phoneRepo.save(other);
          }
        }
      }
    }

    phoneNumber.status = dto.status ?? phoneNumber.status;
    phoneNumber.isCompanyNumber = dto.isCompanyNumber ?? phoneNumber.isCompanyNumber;
    phoneNumber.isDefault = dto.status === PhoneNumberStatus.DEFAULT;
    phoneNumber.updatedAt = new Date();

    await this.phoneRepo.save(phoneNumber);
    return true;
  }
}

export default new PhoneNumberService();
