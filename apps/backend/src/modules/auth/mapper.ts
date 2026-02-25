import { User } from '../../db/entities/User';
import { UserAddress } from '../../db/entities/UserAddress';
import { Organization } from '../../db/entities/Organization';
import { UserDto, CreateUserDto, SessionPayloadDto } from './dto';

class AuthMapper {
  entityToDto(user: User): UserDto {
    return {
      id: user.id,
      email: user.email,
      username: user.username,
      firstName: user.firstName,
      lastName: user.lastName,
      userRole: user.userRole ?? undefined,
      timezone: user.timezone ?? undefined,
      phoneNumber: user.phoneNumber ?? undefined,
      userAddress: user.address,
      organization: user.organization,
      twilioSubaccount: user.twilioSubaccount,
      vapiAgents: user.vapiAgents
    };
  }

  createSessionDto(user: User): SessionPayloadDto {
    const sessionPayload: SessionPayloadDto = {
      id: user.id,
      email: user.email,
      username: user.username,
      userRole: user.userRole
    };
    return sessionPayload;
  }

  dtoToEntity(req: CreateUserDto, org: Organization): Partial<User> {
    return {
      username: req.username,
      email: req.email,
      password: req.password,
      firstName: req.firstName,
      lastName: req.lastName,
      phoneNumber: req.phoneNumber,
      userRole: req.userRole,
      timezone: req.timezone,
      organizationId: org.id
    };
  }

  dtoToOrganizationEntity(req: CreateUserDto): Partial<Organization> {
    return {
      name: req.companyName,
      website_url: req.companyUrl
    };
  }

  dtoToAddressEntity(req: CreateUserDto, user: User): Partial<UserAddress> {
    return {
      userId: user.id,
      firstName: req.firstName,
      lastName: req.lastName,
      phone: req.phoneNumber,
      address: req.address,
      addressLine2: req.addressLine2,
      city: req.city,
      state: req.state,
      zipcode: req.zipcode,
      country: req.country
    };
  }
}

export default new AuthMapper();
