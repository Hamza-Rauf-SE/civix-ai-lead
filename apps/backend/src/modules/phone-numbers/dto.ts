import { IsString, IsOptional, IsIn, IsBoolean, IsEnum, ValidateIf, IsArray } from 'class-validator';

export enum PurchaseMode {
  STATE = 'state',
  AREA_CODE = 'area_code',
  TOLL_FREE = 'toll_free'
}
export enum PhoneNumberStatus {
  DEFAULT = 'Default',
  ACTIVE = 'Active',
  INACTIVE = 'Inactive',
  PENDING = 'Pending',
  DELETED = 'Deleted'
}

export class PurchasePhoneNumberDto {
  @IsEnum(PurchaseMode)
  mode: PurchaseMode;

  @ValidateIf((o) => o.mode === PurchaseMode.STATE)
  @IsArray()
  @IsOptional()
  states?: { state: string; quantity: number }[];

  @ValidateIf((o) => o.mode === PurchaseMode.AREA_CODE)
  @IsString()
  areaCode?: string;

  @ValidateIf((o) => o.mode === PurchaseMode.TOLL_FREE)
  @IsString()
  tollFreePrefix?: string;

  @IsOptional()
  @IsBoolean()
  isDefault?: boolean;

  @IsOptional()
  @IsBoolean()
  isSpecial?: boolean;
}

export class UpdatePhoneNumberDto {
  @IsString()
  phoneNumberId: string;

  @IsEnum(PhoneNumberStatus)
  @IsOptional()
  status?: PhoneNumberStatus;

  @IsBoolean()
  @IsOptional()
  isCompanyNumber?: boolean;
}

export class VapiCallDto {
  @IsString()
  phoneNumberId: string;

  @IsString()
  leadId: string;

  @IsString()
  leadEmail: string;

  @IsString()
  leadName: string;

  @IsString()
  phone?: string; // Customer's phone number
}
