import { PhoneNumberStatus, PurchasePhoneNumberDto } from './dto';
import { PhoneNumber } from '../../db/entities/PhoneNumber';
import { IncomingPhoneNumberInstance } from 'twilio/lib/rest/api/v2010/account/incomingPhoneNumber';

class PhoneNumberMapper {
  twilioResponseToEntity(
    state: string,
    quantity: number,
    subaccountId: string,
    availableNumber: any,
    dto: PurchasePhoneNumberDto,
    resp: IncomingPhoneNumberInstance,
    isFirstPhoneNumber: boolean,
    vapiPhoneNumber?: string | null
  ): Partial<PhoneNumber>[] {
    const renewalDate = new Date();
    renewalDate.setMonth(renewalDate.getMonth() + 1);

    const phoneNumbers = [];
    for (let i = 0; i < quantity; i++) {
      phoneNumbers.push({
        subaccountId,
        twilioSid: resp.sid,
        e164: resp.phoneNumber,
        country: 'US',
        areaCode: dto.areaCode || resp.phoneNumber.slice(2, 5),
        region: state || availableNumber.region,
        type: dto.mode,
        status: isFirstPhoneNumber ? PhoneNumberStatus.DEFAULT : PhoneNumberStatus.ACTIVE,
        isDefault: isFirstPhoneNumber,
        isSpecial: dto.isSpecial || false,
        capabilities: resp.capabilities,
        purchaseDate: new Date(),
        vapiPhoneNumber: vapiPhoneNumber || null,
        renewalDate: renewalDate
      });
    }

    return phoneNumbers;
  }
}

export default new PhoneNumberMapper();
