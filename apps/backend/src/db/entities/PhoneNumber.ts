import { v4 as uuidv4 } from 'uuid';
import { TwilioSubaccount } from './TwilioSubaccount';
import {
  Entity,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
  PrimaryGeneratedColumn,
  BeforeInsert
} from 'typeorm';
@Entity('twilio_phone_numbers')
export class PhoneNumber {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'subaccount_id', type: 'uuid', nullable: true })
  subaccountId?: string;

  @Column({ nullable: true })
  e164: string;

  @Column({ nullable: true })
  vapiPhoneNumber: string;

  @Column({ nullable: true })
  country?: string;

  @Column({ nullable: true })
  region?: string;

  @Column({ name: 'area_code', nullable: true })
  areaCode?: string;

  @Column({ nullable: true })
  type: string;

  @Column({ nullable: true, default: 'active' })
  status: string;

  @Column({ default: false })
  isCompanyNumber: boolean;

  @Column({ default: false })
  isDefault: boolean;

  @Column({ default: false })
  isSpecial: boolean;

  @Column({ default: false })
  isDeleted: boolean;

  @Column({ type: 'jsonb', nullable: true })
  capabilities?: { voice: boolean; sms: boolean };

  @Column({ unique: true })
  twilioSid: string;

  @Column({ type: 'timestamp' })
  purchaseDate: Date;

  @Column({ type: 'timestamp', nullable: true })
  renewalDate?: Date;

  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;

  @ManyToOne(() => TwilioSubaccount, (sub) => sub.phoneNumbers, {
    onDelete: 'CASCADE',
    nullable: true
  })
  @JoinColumn({ name: 'subaccount_id' })
  subaccount?: TwilioSubaccount;

  @BeforeInsert()
  generateUuid() {
    this.id = uuidv4();
  }
}
