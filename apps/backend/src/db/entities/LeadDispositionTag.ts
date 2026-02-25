import { v4 as uuidv4 } from 'uuid';
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, BeforeInsert } from 'typeorm';
import { Lead } from './Lead';
import { DispositionTag } from './DispositionTag';

@Entity('lead_disposition_tags')
export class LeadDispositionTag {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'lead_id' })
  leadId: string;

  @Column({ name: 'disposition_tag_id' })
  dispositionTagId: string;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  assignedAt: Date;

  @ManyToOne(() => Lead, (lead) => lead.leadDispositionTags, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'lead_id' })
  lead: Lead;

  @ManyToOne(() => DispositionTag, (dispositionTag) => dispositionTag.leadDispositionTags, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'disposition_tag_id' })
  dispositionTag: DispositionTag;

  @BeforeInsert()
  generateUuid() {
    this.id = uuidv4();
  }
}
