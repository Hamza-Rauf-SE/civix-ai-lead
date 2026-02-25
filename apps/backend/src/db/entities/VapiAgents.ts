import { Lead } from './Lead';
import { v4 as uuidv4 } from 'uuid';
import { Entity, PrimaryGeneratedColumn, Column, BeforeInsert, OneToMany, ManyToOne, JoinColumn } from 'typeorm';
import { User } from './User';

@Entity('vapi_agents')
export class VapiAgents {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ nullable: true })
  modalProvider: string;

  @Column({ nullable: true })
  modal: string;

  @Column({ nullable: true })
  prompt: string;

  @Column({ nullable: true })
  voice: string;

  @Column({ nullable: true })
  voiceProvider: string;

  @Column({ nullable: true })
  firstMessage: string;

  @Column({ nullable: true })
  isRecording: boolean;

  @Column('decimal', { precision: 2, scale: 1, nullable: true })
  temperature: number;

  @Column({ name: 'created_by', nullable: true })
  createdById: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'created_by' })
  createdBy: User;

  @Column({ default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @Column({ default: () => 'CURRENT_TIMESTAMP' })
  updatedAt: Date;

  @OneToMany(() => Lead, (lead) => lead.agent)
  leads: Lead[];

  @BeforeInsert()
  generateUuid() {
    this.id = uuidv4();
  }
}
