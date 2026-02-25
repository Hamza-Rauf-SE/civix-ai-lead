import { Lead } from './Lead';
import { Pipeline } from './Pipeline';
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';

@Entity('lead_pipeline')
export class LeadPipeline {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'lead_id' })
  leadId: string;

  @Column({ name: 'pipeline_id' })
  pipelineId: string;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  assignedAt: Date;

  @ManyToOne(() => Lead, (lead) => lead.pipelineRelations)
  @JoinColumn({ name: 'lead_id' })
  lead: Lead;

  @ManyToOne(() => Pipeline, (pipeline) => pipeline.leadRelations)
  @JoinColumn({ name: 'pipeline_id' })
  pipeline: Pipeline;
}
