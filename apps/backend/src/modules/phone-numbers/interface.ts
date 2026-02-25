import { UserDto } from '../auth/dto';
import { PhoneNumber, TwilioSubaccount, User } from '../../db/entities';
import { PurchasePhoneNumberDto, UpdatePhoneNumberDto, VapiCallDto } from './dto';
import { IncomingPhoneNumberInstance } from 'twilio/lib/rest/api/v2010/account/incomingPhoneNumber';

export interface IPhoneNumberService {
  getAllPhoneNumbers(user: User): Promise<PhoneNumber[]>;
  UpdatePhoneNumber(dto: UpdatePhoneNumberDto, user: User): Promise<boolean>;
  purchaseNumber(input: PurchasePhoneNumberDto, user: User): Promise<TwilioSubaccount>;
  vapiOutboundCall(req: VapiCallDto, user: UserDto): Promise<any>;
}

export interface IPhoneNumberMapper {
  twilioResponseToEntity(
    state: string,
    quantity: number,
    subaccountId: string,
    availableNumber: any,
    dto: PurchasePhoneNumberDto,
    resp: IncomingPhoneNumberInstance,
    isFirstPhoneNumber: boolean,
    vapiPhoneNumber?: string | null
  ): Partial<PhoneNumber>;
}
