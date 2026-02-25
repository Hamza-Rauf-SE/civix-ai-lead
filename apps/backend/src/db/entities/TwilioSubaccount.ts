import { User } from './User';
import { v4 as uuidv4 } from 'uuid';
import { PhoneNumber } from './PhoneNumber';
import {
  Entity,
  Column,
  OneToOne,
  OneToMany,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
  PrimaryGeneratedColumn,
  BeforeInsert
} from 'typeorm';

@Entity('twilio_subaccounts')
export class TwilioSubaccount {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'user_id', type: 'uuid', nullable: true })
  userId: string;

  @OneToOne(() => User, (u) => u.twilioSubaccount, { nullable: true })
  @JoinColumn({ name: 'user_id' })
  user?: User;

  @Column({ unique: true })
  sid: string;

  @Column({ name: 'auth_token_encrypted', nullable: true })
  authTokenEncrypted: string;

  @Column({ name: 'api_key_sid', nullable: true })
  apiKeySid: string;

  @Column({ name: 'api_key_secret_encrypted', nullable: true })
  apiKeySecretEncrypted: string;

  @Column({ unique: true, nullable: true })
  twimlAppSid: string;

  @Column({ name: 'friendly_name', nullable: true })
  friendlyName?: string;

  @OneToMany(() => PhoneNumber, (phoneNumber) => phoneNumber.subaccount)
  phoneNumbers: PhoneNumber[];

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;

  @BeforeInsert()
  generateUuid() {
    this.id = uuidv4();
  }
}
