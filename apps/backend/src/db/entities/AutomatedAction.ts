import { v4 as uuidv4 } from 'uuid';
import { Entity, PrimaryGeneratedColumn, Column, OneToMany, BeforeInsert } from 'typeorm';
import { DispositionTag } from './DispositionTag';

export enum SmsScheduleTime {
  IMMEDIATELY = 'immediately',
  FIVE_MINUTES = '5_minutes',
  FIFTEEN_MINUTES = '15_minutes',
  THIRTY_MINUTES = '30_minutes',
  ONE_HOUR = '1_hour',
  TWO_HOURS = '2_hours',
  FOUR_HOURS = '4_hours',
  EIGHT_HOURS = '8_hours',
  TWELVE_HOURS = '12_hours',
  TWENTY_FOUR_HOURS = '24_hours'
}

// Common action types that can be used
export const ACTION_TYPES = {
  SMS: 'sms',
  EMAIL: 'email',
  BLOCK_LEAD: 'block_lead',
  UNBLOCK_LEAD: 'unblock_lead',
  MARK_AS_SOLD: 'mark_as_sold',
  REMOVE_DISPOSITION_TAGS: 'remove_disposition_tags',
  ASSIGN_TO_PIPELINE: 'assign_to_pipeline',
  UPDATE_NOTES: 'update_notes',
  EXCLUDE_FROM_SMS_DRIPS: 'exclude_from_sms_drips',
  EXCLUDE_FROM_EMAIL_DRIPS: 'exclude_from_email_drips'
} as const;

export type ActionType = (typeof ACTION_TYPES)[keyof typeof ACTION_TYPES];

@Entity('automated_actions')
export class AutomatedAction {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ nullable: false })
  name: string;

  @Column({
    type: 'jsonb',
    nullable: true
  })
  actionTypes?: string[];

  @Column({
    name: 'sms_schedule_time',
    type: 'enum',
    enum: SmsScheduleTime,
    default: SmsScheduleTime.IMMEDIATELY,
    nullable: true
  })
  smsScheduleTime?: SmsScheduleTime;

  @Column({ name: 'sms_text', type: 'text', nullable: true })
  smsText?: string;

  @Column({ name: 'email_subject', type: 'text', nullable: true })
  emailSubject?: string;

  @Column({ name: 'email_body', type: 'text', nullable: true })
  emailBody?: string;

  @Column({ name: 'disposition_tag_ids', type: 'jsonb', nullable: true })
  dispositionTagIds?: string[];

  @Column({ name: 'pipeline_id', nullable: true })
  pipelineId?: string;

  @Column({ name: 'notes_text', type: 'text', nullable: true })
  notesText?: string;

  @Column({ default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @Column({ default: () => 'CURRENT_TIMESTAMP' })
  updatedAt: Date;

  @OneToMany(() => DispositionTag, (dispositionTag) => dispositionTag.automatedAction)
  dispositionTags: DispositionTag[];

  @BeforeInsert()
  generateUuid() {
    this.id = uuidv4();
  }
}
