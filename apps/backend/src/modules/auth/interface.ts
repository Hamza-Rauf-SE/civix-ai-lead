import { User, Organization, UserAddress } from '../../db/entities';
import {
  UserDto,
  SessionInfo,
  CreateUserDto,
  LoginInputDto,
  updateTokenDto,
  LoginResponseDto,
  SessionPayloadDto
} from './dto';

export interface IAuthService {
  register(req: CreateUserDto): Promise<UserDto>;
  login(req: LoginInputDto): Promise<LoginResponseDto>;
  updateAccessToken(req: updateTokenDto): Promise<SessionInfo>;
  verifyAccessToken(accessToken: string): Promise<UserDto | null>;
}

export interface IAuthMapper {
  entityToDto(req: User): UserDto;
  dtoToEntity(req: CreateUserDto): Partial<User>;
  createSessionDto(user: User): SessionPayloadDto;
  dtoToAddressEntity(req: CreateUserDto, user: User): Partial<UserAddress>;
  dtoToOrganizationEntity(req: CreateUserDto, user: User): Partial<Organization>;
}
