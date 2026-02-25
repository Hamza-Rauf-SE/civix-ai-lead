import { VapiAgents } from './VapiAgents';
import { LeadPipeline } from './LeadPipeline';
import {
  Entity,
  Column,
  OneToOne,
  OneToMany,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
  PrimaryGeneratedColumn
} from 'typeorm';

@Entity('pipelines')
export class Pipeline {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ nullable: false })
  name: string;

  @Column({ type: 'timestamp', nullable: false })
  scheduleDateTime: Date;

  @Column({ name: 'agent_id', nullable: true })
  agentId: string;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;

  @OneToOne(() => VapiAgents)
  @JoinColumn({ name: 'agent_id' })
  agent: VapiAgents;

  @OneToMany(() => LeadPipeline, (leadPipeline) => leadPipeline.pipeline)
  leadRelations: LeadPipeline[];
}
