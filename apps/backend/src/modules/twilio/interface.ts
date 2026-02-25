import { TwilioSubaccount } from '../../db/entities/TwilioSubaccount';
import { AccountInstance } from 'twilio/lib/rest/api/v2010/account';
import { User } from '../../db/entities/User';
import { BillingResponseDto, GetBillingDto } from './dto';

export interface ITwilioService {
  ensureSubaccount(userId: string): Promise<TwilioSubaccount>;
  getBillingData(user: User, dto: GetBillingDto): Promise<BillingResponseDto>;
}

export interface ITwilioMapper {
  dtoToEntity(req: AccountInstance, userId: string): Partial<TwilioSubaccount>;
}

export interface TwilioApiKey {
  sid: string;
  secret: string;
}
