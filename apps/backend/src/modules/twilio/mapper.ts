import { ITwilioMapper } from './interface';
import { encrypt } from '../../common/utils';
import { TwilioSubaccount } from '../../db/entities/TwilioSubaccount';
import { AccountInstance } from 'twilio/lib/rest/api/v2010/account';

class TwilioMapper implements ITwilioMapper {
  dtoToEntity(req: AccountInstance, userId: string): Partial<TwilioSubaccount> {
    return {
      sid: req.sid,
      userId: userId,
      createdAt: new Date(),
      updatedAt: new Date(),
      friendlyName: req.friendlyName,
      authTokenEncrypted: encrypt(req.authToken)
    };
  }
}

export default new TwilioMapper();
