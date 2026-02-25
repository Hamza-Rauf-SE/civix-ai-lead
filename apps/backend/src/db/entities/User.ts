import { v4 as uuidv4 } from 'uuid';
import { UserAddress } from './UserAddress';
import { Organization } from './Organization';
import { Lead } from './Lead';
import { TwilioSubaccount } from './TwilioSubaccount';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  BeforeInsert,
  ManyToOne,
  OneToOne,
  JoinColumn,
  OneToMany
} from 'typeorm';
import { VapiAgents } from './VapiAgents';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  username: string;

  @Column({ name: 'organization_id', nullable: true })
  organizationId: string;

  @Column({ nullable: true })
  firstName: string;

  @Column({ nullable: true })
  phoneNumber: string;

  @Column({ nullable: true })
  timezone: string;

  @Column({ nullable: true })
  lastName: string;

  @Column()
  userRole: string;

  @Column({ unique: true })
  email: string;

  @Column()
  password: string;

  @Column({ default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @Column({ default: () => 'CURRENT_TIMESTAMP' })
  updatedAt: Date;

  @OneToOne(() => UserAddress, (address) => address.user)
  address: UserAddress;

  @ManyToOne(() => Organization, (org) => org.users)
  @JoinColumn({ name: 'organization_id' })
  organization: Organization;

  @OneToMany(() => Lead, (lead) => lead.createdBy)
  createdLeads: Lead[];

  @OneToMany(() => VapiAgents, (agent) => agent.createdBy)
  vapiAgents: VapiAgents[];

  @OneToOne(() => TwilioSubaccount, (subaccount) => subaccount.user)
  twilioSubaccount: TwilioSubaccount;

  @BeforeInsert()
  generateUuid() {
    this.id = uuidv4();
  }
}
