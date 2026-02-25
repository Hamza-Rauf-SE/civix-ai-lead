import { v4 as uuidv4 } from 'uuid';
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, OneToMany, BeforeInsert } from 'typeorm';
import { AutomatedAction } from './AutomatedAction';
import { LeadDispositionTag } from './LeadDispositionTag';

@Entity('disposition_tags')
export class DispositionTag {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ nullable: false })
  name: string;

  @Column({ name: 'background_color', nullable: true })
  backgroundColor?: string;

  @Column({ name: 'font_color', nullable: true })
  fontColor?: string;

  @Column({ name: 'automated_action_id', nullable: true })
  automatedActionId?: string;

  @Column({ default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @Column({ default: () => 'CURRENT_TIMESTAMP' })
  updatedAt: Date;

  @ManyToOne(() => AutomatedAction, (action) => action.dispositionTags, { nullable: true })
  @JoinColumn({ name: 'automated_action_id' })
  automatedAction?: AutomatedAction;

  @OneToMany(() => LeadDispositionTag, (leadDispositionTag) => leadDispositionTag.dispositionTag)
  leadDispositionTags: LeadDispositionTag[];

  @BeforeInsert()
  generateUuid() {
    this.id = uuidv4();
  }
}
