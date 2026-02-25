import { User } from './User';
import { VapiAgents } from './VapiAgents';
import { Organization } from './Organization';
import { LeadMessageStatus } from '../../constant';
import { LeadDispositionTag } from './LeadDispositionTag';
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { LeadPipeline } from './LeadPipeline';

@Entity('leads')
export class Lead {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ nullable: true })
  name: string;

  @Column({ nullable: true })
  phone: string;

  @Column({ nullable: true })
  email: string;

  @Column({ nullable: true })
  street: string;

  @Column({ nullable: true })
  city: string;

  @Column({ nullable: true })
  state: string;

  @Column({ nullable: true })
  zip: string;

  @Column({ type: 'date', nullable: true })
  birthday: string;

  @Column({ nullable: true })
  quoteStatus: string;

  @Column({ nullable: true })
  localTime: string;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column({ type: 'int', nullable: true })
  age: number;

  @Column({ nullable: true })
  country: string;

  @Column({ type: 'jsonb', nullable: true })
  customFields: Record<string, any>;

  @Column({ nullable: true })
  vendor: string;

  @Column({ type: 'jsonb', nullable: true })
  dispositionTags: string[];

  @Column({ type: 'boolean', nullable: true })
  excludeFromSmsDrips: boolean;

  @Column({ type: 'boolean', nullable: true })
  excludeFromEmailDrips: boolean;

  @Column({ nullable: true })
  sendInitialTextTiming: string;

  @Column({ type: 'timestamp', nullable: true })
  receivedOn: Date;

  @Column({ nullable: true })
  source: string;

  @Column({ type: 'timestamp', nullable: true })
  transferredOn: Date;

  @Column({ type: 'timestamp', nullable: true })
  lastSmsSent: Date;

  @Column({ type: 'timestamp', nullable: true })
  lastCalled: Date;

  @Column({ nullable: true })
  NumberOfCalls: number;

  @Column({ nullable: true, default: 'active' })
  leadStatus: string;

  @Column({ type: 'decimal', nullable: true })
  saleAmount: number;

  @Column({ type: 'decimal', nullable: true })
  commission: number;

  @Column({ type: 'decimal', nullable: true })
  costForLead: number;

  @Column({ nullable: true })
  callStatus: string;

  @Column({ nullable: true })
  vapiCallId: string;

  @Column({ nullable: true })
  transferStatus: string;

  @Column({ type: 'timestamp', nullable: true })
  scheduledTextSendAt: Date;

  @Column({ type: 'timestamp', nullable: true })
  scheduledEmailSendAt: Date;

  @Column({ default: LeadMessageStatus.NOT_SCHEDULED })
  textStatus: LeadMessageStatus;

  @Column({ default: LeadMessageStatus.NOT_SCHEDULED })
  emailStatus: LeadMessageStatus;

  @Column({ default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @Column({ default: () => 'CURRENT_TIMESTAMP' })
  updatedAt: Date;

  @Column({ name: 'organization_id', nullable: true })
  organizationId: string;

  @Column({ name: 'agent_id', nullable: true })
  agentId: string;

  @ManyToOne(() => Organization)
  @JoinColumn({ name: 'organization_id' })
  organization: Organization;

  @ManyToOne(() => VapiAgents)
  @JoinColumn({ name: 'agent_id' })
  agent: VapiAgents;

  @OneToMany(() => LeadPipeline, (leadPipeline) => leadPipeline.lead)
  pipelineRelations: LeadPipeline[];

  @OneToMany(() => LeadDispositionTag, (leadDispositionTag) => leadDispositionTag.lead)
  leadDispositionTags: LeadDispositionTag[];

  @Column({ name: 'created_by', nullable: true })
  createdById: string;

  @Column({ nullable: true })
  scheduleTime: Date;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'created_by' })
  createdBy: User;
}
