import AuthMapper from './mapper';
import env from '../../config/env';
import * as jwt from 'jsonwebtoken';
import { Repository } from 'typeorm';
import { ERRORS } from '../../constant';
import dbManager from '../../db/manager';
import { IAuthService } from './interface';
import { User, Organization, UserAddress } from '../../db/entities';
import { HTTP400Error, HTTP404Error, HTTP500Error } from '../../errors';
import TwilioIntegrationService from '../twilio/service';
import {
  UserDto,
  JwtToken,
  SessionInfo,
  CreateUserDto,
  LoginInputDto,
  LoginResponseDto,
  SessionPayloadDto,
  updateTokenDto,
  GetUserByIdDto
} from './dto';
import AuthUtils, {
  ACCESS_TOKEN_EXPIRATION_IN_SECONDS,
  REFRESH_TOKEN_EXPIRATION_IN_SECONDS,
  verifyRefreshToken
} from './utils';

const { JWT_ACCESS_KEY, JWT_REFRESH_KEY } = env;

class AuthService implements IAuthService {
  private userRepository!: Repository<User>;
  private orgRepository!: Repository<Organization>;
  private addressRepository!: Repository<UserAddress>;

  constructor() {
    this.initialize();
  }

  private async initialize(): Promise<void> {
    this.userRepository = await dbManager.getRepository(User);
    this.orgRepository = await dbManager.getRepository(Organization);
    this.addressRepository = await dbManager.getRepository(UserAddress);
  }

  async register(req: CreateUserDto): Promise<UserDto> {
    if (!req.username || !req.email || !req.password) {
      throw new HTTP400Error(ERRORS.USER_MISSING_FIELDS);
    }

    const existingUser = await this.userRepository.findOne({
      where: [{ email: req.email.toLowerCase() }, { username: req.username }]
    });
    if (existingUser) {
      if (existingUser.username === req.username) {
        throw new HTTP400Error(ERRORS.USERNAME_EXISTS);
      }
      if (existingUser.email === req.email) {
        throw new HTTP400Error(ERRORS.EMAIL_EXISTS);
      }
    }

    let organization: Organization | undefined;
    if (req.companyName) {
      organization = await this.orgRepository.findOne({ where: { name: req.companyName } });
      if (!organization) {
        const orgEntity = AuthMapper.dtoToOrganizationEntity(req);
        try {
          organization = await this.orgRepository.save(orgEntity);
        } catch (err: any) {
          throw new HTTP500Error(ERRORS.ORG_CREATION_FAILED + ': ' + (err?.message || err));
        }
      }
    }

    const hashedPassword = await AuthUtils.getHashedPassword(req.password);
    const userEntity = AuthMapper.dtoToEntity({ ...req, password: hashedPassword }, organization);

    let savedUser: User;
    try {
      savedUser = await this.userRepository.save(userEntity);
    } catch (err: any) {
      throw new HTTP500Error(ERRORS.USER_CREATION_FAILED + ': ' + (err?.message || err));
    }

    if (req.address || req.city || req.state || req.zipcode || req.country) {
      const addressEntity = AuthMapper.dtoToAddressEntity(req, savedUser);
      try {
        await this.addressRepository.save(addressEntity);
      } catch (err: any) {
        throw new HTTP500Error(ERRORS.ADDRESS_CREATION_FAILED + ': ' + (err?.message || err));
      }
    }

    try {
      await TwilioIntegrationService.ensureSubaccount(savedUser.id);
    } catch (err) {
      console.error('Twilio sub-account creation failed', err);
    }

    const updatedUser = await this.userRepository.findOne({
      where: { id: savedUser.id },
      relations: { address: true, organization: true }
    });

    if (!updatedUser) {
      throw new HTTP500Error(ERRORS.USER_CREATION_FAILED);
    }

    return AuthMapper.entityToDto(updatedUser);
  }

  login = async ({ email, password }: LoginInputDto): Promise<LoginResponseDto> => {
    const user = await this.userRepository.findOne({
      where: { email: email.toLowerCase() },
      relations: ['organization', 'twilioSubaccount', 'address', 'twilioSubaccount.phoneNumbers', 'vapiAgents']
    });

    if (!user) throw new HTTP404Error(ERRORS.USER_NOT_FOUND);

    if (!(await AuthUtils.matchedPassword(password, user.password))) {
      throw new HTTP404Error(ERRORS.ERR_INVALID_CREDENTIALS);
    }

    const userPayload: SessionPayloadDto = AuthMapper.createSessionDto(user);
    const session: SessionInfo = this.createSession(userPayload);

    return {
      session,
      user: AuthMapper.entityToDto(user)
    };
  };

  private createJwt = (payload: SessionPayloadDto, expiry: number, secret: string): JwtToken => {
    if (!secret) throw new HTTP400Error(ERRORS.ERR_INVALID_SECRET);

    const token = jwt.sign(payload, secret, {
      expiresIn: expiry
    });

    return {
      token,
      expiry
    };
  };

  createSession = (payload: SessionPayloadDto): SessionInfo => {
    try {
      const accessToken: JwtToken = this.createJwt(payload, ACCESS_TOKEN_EXPIRATION_IN_SECONDS, JWT_ACCESS_KEY);
      const refreshToken: JwtToken = this.createJwt(payload, REFRESH_TOKEN_EXPIRATION_IN_SECONDS, JWT_REFRESH_KEY);

      return {
        accessToken,
        refreshToken
      };
    } catch (err) {
      console.log('err', err);
      throw new HTTP400Error(ERRORS.ERR_SOMETHING_WENT_WRONG);
    }
  };

  updateAccessToken = async (req: updateTokenDto): Promise<SessionInfo> => {
    const session: SessionPayloadDto = await verifyRefreshToken(req.refreshToken);
    const user = await this.userRepository.findOne({
      where: { id: session.id }
    });
    if (!user) throw new Error(ERRORS.ERR_FORBIDEN);
    const userPayload: SessionPayloadDto = AuthMapper.createSessionDto(user);
    const token: SessionInfo = this.createSession(userPayload);
    return token;
  };
  async getUserById(req: GetUserByIdDto): Promise<UserDto> {
    const user = await this.userRepository.findOne({
      where: { id: req.userId },
      relations: { organization: true, twilioSubaccount: true, address: true }
    });
    if (!user) throw new HTTP404Error(ERRORS.USER_NOT_FOUND);
    return AuthMapper.entityToDto(user);
  }

  async getUserByIdAuth(req: GetUserByIdDto): Promise<UserDto> {
    return this.getUserById(req);
  }

  verifyAccessToken = async (accessToken: string): Promise<UserDto | null> => {
    const decodedJWT: any = jwt.verify(accessToken, JWT_ACCESS_KEY);
    const data: UserDto | null = await this.getUserByIdAuth({ userId: decodedJWT.id });
    const user = data;

    user.userRole = decodedJWT.userType;
    return user;
  };
}

export default <IAuthService>new AuthService();
