import { VapiAgents } from '../../db/entities';
import { IsEmail, IsOptional, IsUUID, Length } from 'class-validator';

export class SessionPayloadDto {
  id: string;
  email: string;
  username: string;
  userRole: string;
}

export class updateTokenDto {
  refreshToken: string;
}

export class GetUserByIdDto {
  @IsUUID()
  userId: string;
}

export class UserAddressDto {
  id: string;
  firstName: string;
  lastName: string;
  phone: string;
  address: string;
  addressLine2: string;
  city: string;
  state: string;
  zipcode: string;
  country: string;
}

export class OrganizationDto {
  id: string;
  name: string;
  website_url: string;
  createdAt: Date;
  updatedAt: Date;
}

export class SubAccoutDto {
  id: string;
  sid: string;
  friendlyName?: string;
  api_key_secret_encrypted?: string;
}
export class UserDto {
  id: string;
  username: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  timezone: string;
  email: string;
  userRole?: string;
  userAddress?: UserAddressDto;
  organization?: OrganizationDto;
  subaccountId?: string;
  twilioSubaccount?: SubAccoutDto;
  vapiAgents: VapiAgents[];
}

export class CreateUserDto {
  @Length(3, 255)
  username: string;

  @Length(6, 255)
  password: string;

  @IsEmail()
  @Length(3, 255)
  email: string;

  @Length(3, 255)
  firstName: string;

  @Length(3, 255)
  lastName: string;

  @IsOptional()
  phoneNumber?: string;

  @IsOptional()
  userRole: string;

  companyName: string;

  timezone: string;

  @IsOptional()
  companyUrl: string;

  @IsOptional()
  address: string;

  @IsOptional()
  addressLine2: string;

  @IsOptional()
  city: string;

  @IsOptional()
  state: string;

  @IsOptional()
  zipcode: string;

  @IsOptional()
  country: string;
}

export class LoginInputDto {
  @Length(3, 255)
  email: string;

  @Length(6, 255)
  password: string;

  role?: 'admin' | 'user';
}

export interface LoginResponseDto {
  user: UserDto;
  session: SessionInfo;
}

export class SessionInfo {
  accessToken: JwtToken;
  refreshToken: JwtToken;
}

export class JwtToken {
  token: string | undefined;
  expiry: number;
}
