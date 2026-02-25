import * as jwt from 'jsonwebtoken';
import { ERRORS } from '../../constant';
import { SessionPayloadDto } from './dto';
import { compare, hashSync } from 'bcryptjs';

const refreshKey = process.env.JWT_REFRESH_KEY;

class AuthUtils {
  matchedPassword = async (password: string, hashPassword: string): Promise<boolean> => {
    return await compare(password, hashPassword);
  };
  getHashedPassword = async (password: string) => {
    return hashSync(password, 12);
  };
}
export default new AuthUtils();

export const ACCESS_TOKEN_EXPIRATION_IN_SECONDS = 36000;
export const REFRESH_TOKEN_EXPIRATION_IN_SECONDS = 604800;

export const verifyRefreshToken = async (token: string): Promise<SessionPayloadDto> => {
  let data;
  if (!refreshKey) {
    throw new Error(ERRORS.ERR_INVALID_SECRET);
  }
  jwt.verify(token, refreshKey, (err, session) => {
    if (err) {
      throw new Error(ERRORS.ERR_FORBIDEN);
    }
    data = session;
  });
  if (data) {
    return data;
  }
  throw new Error(ERRORS.ERR_FORBIDEN);
};
