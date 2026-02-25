import LeadMapper from './mapper';
import dbManager from '../../db/manager';
import { ILeadService } from './interface';
import { Lead } from '../../db/entities/Lead';
import { LeadDispositionTag } from '../../db/entities/LeadDispositionTag';
// import TwilioIntegrationService from '../twilio/service';
import { calculateScheduledTime } from './utils';
import { calculateAge, getLocalTime } from './utils';
import { Paginate, getPaginated } from '../../common/dto';
import { HTTP404Error } from '../../errors/http404.error';
import { LEAD_WELCOME_SMS, LeadMessageStatus, ERRORS } from '../../constant';
import automatedActionExecutorService from '../../services/automated-action-executor.service';
import {
  CreateLeadDto,
  LeadResponseDto,
  GetAllLeadsDto,
  AllLeadResponse,
  UpdateLeadDto,
  UpdateEmailDto,
  GetScheduledLeadsDto,
  BulkCreateLeadDto,
  BulkCreateLeadResponseDto,
  BulkCreateLeadError
} from './dto';
import { Between, Repository, In } from 'typeorm';

function isValidFilter(val: any): boolean {
  if (val === null || val === undefined) return false;
  if (typeof val === 'string' && val.trim() === '') return false;
  if (Array.isArray(val) && val.length === 0) return false;
  return true;
}

class LeadService implements ILeadService {
  private leadRepository: Repository<Lead>;

  constructor() {
    this.initialize();
  }

  private async initialize() {
    this.leadRepository = await dbManager.getRepository(Lead);
  }

  async getScheduledLeads(dto: GetScheduledLeadsDto): Promise<LeadResponseDto[]> {
    const startOfDay = new Date(dto.scheduleDate);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(dto.scheduleDate);
    endOfDay.setHours(23, 59, 59, 999);

    const leads = await this.leadRepository.find({
      where: {
        scheduleTime: Between(startOfDay, endOfDay)
      },
      relations: [
        'createdBy',
        'createdBy.twilioSubaccount',
        'createdBy.twilioSubaccount.phoneNumbers',
        'createdBy.address',
        'agent'
      ]
    });

    return leads.map((lead) => LeadMapper.entityToResponseDto(lead));
  }

  async createLead(req: CreateLeadDto): Promise<LeadResponseDto> {
    const leadEntity = LeadMapper.dtoToEntity(req);
    leadEntity.sendInitialTextTiming = req.sendInitialTextTiming;
    leadEntity.scheduledTextSendAt = calculateScheduledTime(req.sendInitialTextTiming);
    leadEntity.textStatus = LeadMessageStatus.SCHEDULED;
    const lead = await this.leadRepository.save(this.leadRepository.create(leadEntity));

    if (req.sendInitialTextTiming === 'immediately' && req.phone) {
      try {
        // await TwilioIntegrationService.sendSms({
        //   body: LEAD_WELCOME_SMS,
        //   to: req.phone
        // });

        lead.textStatus = LeadMessageStatus.SENT;
        await this.leadRepository.save(lead);
      } catch (err) {
        lead.textStatus = LeadMessageStatus.FAILED;
        await this.leadRepository.save(lead);
      }
    }

    if (req.dispositionTags && req.dispositionTags.length > 0) {
      try {
        const leadDispositionTagRepository = await dbManager.getRepository(LeadDispositionTag);
        const dispositionTagAssignments = req.dispositionTags.map((tagId) =>
          leadDispositionTagRepository.create({
            leadId: lead.id,
            dispositionTagId: tagId
          })
        );
        await leadDispositionTagRepository.save(dispositionTagAssignments);

        const actionResult = await automatedActionExecutorService.executeActionsForLead(lead.id);
        console.log(`Automated actions executed for lead ${lead.id}:`, actionResult);
      } catch (error: any) {
        console.error(`Error executing automated actions for lead ${lead.id}:`, error.message);
      }
    }

    return LeadMapper.entityToResponseDto(lead);
  }

  async bulkCreateLead(req: BulkCreateLeadDto): Promise<BulkCreateLeadResponseDto> {
    const createdLeadIds: string[] = [];
    const errors: BulkCreateLeadError[] = [];
    let successCount = 0;
    let errorCount = 0;

    // Prepare all lead entities for bulk insert
    const leadEntities: Partial<Lead>[] = [];

    for (let i = 0; i < req.leads.length; i++) {
      const leadDto = req.leads[i];
      try {
        const leadEntity = LeadMapper.dtoToEntity(leadDto);
        leadEntity.sendInitialTextTiming = leadDto.sendInitialTextTiming;
        leadEntity.scheduledTextSendAt = calculateScheduledTime(leadDto.sendInitialTextTiming);
        leadEntity.textStatus = LeadMessageStatus.SCHEDULED;

        leadEntities.push(leadEntity);
      } catch (error: any) {
        const errorObj: BulkCreateLeadError = {
          index: i,
          lead: leadDto,
          error: error.message || 'Invalid lead data'
        };
        errors.push(errorObj);
        errorCount++;
      }
    }

    // Bulk insert all valid leads
    if (leadEntities.length > 0) {
      try {
        const savedLeads = await this.leadRepository.save(leadEntities);
        createdLeadIds.push(...savedLeads.map((lead) => lead.id));
        successCount = savedLeads.length;

        // Handle SMS for leads that need immediate sending
        for (let i = 0; i < savedLeads.length; i++) {
          const lead = savedLeads[i];
          const originalDto = req.leads.find(
            (_, index) => !errors.some((err) => err.index === index) && lead.phone === req.leads[index].phone
          );

          if (originalDto?.sendInitialTextTiming === 'immediately' && lead.phone) {
            try {
              // await TwilioIntegrationService.sendSms({
              //   body: LEAD_WELCOME_SMS,
              //   to: lead.phone
              // });
              lead.textStatus = LeadMessageStatus.SENT;
              await this.leadRepository.save(lead);
            } catch (err) {
              lead.textStatus = LeadMessageStatus.FAILED;
              await this.leadRepository.save(lead);
            }
          }

          if (originalDto?.dispositionTags && originalDto.dispositionTags.length > 0) {
            try {
              const leadDispositionTagRepository = await dbManager.getRepository(LeadDispositionTag);
              const dispositionTagAssignments = originalDto.dispositionTags.map((tagId) =>
                leadDispositionTagRepository.create({
                  leadId: lead.id,
                  dispositionTagId: tagId
                })
              );
              await leadDispositionTagRepository.save(dispositionTagAssignments);

              // Then execute automated actions
              const actionResult = await automatedActionExecutorService.executeActionsForLead(lead.id);
              console.log(`Automated actions executed for bulk created lead ${lead.id}:`, actionResult);
            } catch (error: any) {
              console.error(`Error executing automated actions for bulk created lead ${lead.id}:`, error.message);
              // Don't fail the bulk creation if automated actions fail
            }
          }
        }
      } catch (error: any) {
        // If bulk insert fails, fall back to individual processing
        return this.fallbackToIndividualProcessing(req);
      }
    }

    return {
      successCount,
      errorCount,
      totalCount: req.leads.length,
      createdLeadIds,
      errors
    };
  }

  private async fallbackToIndividualProcessing(req: BulkCreateLeadDto): Promise<BulkCreateLeadResponseDto> {
    const createdLeadIds: string[] = [];
    const errors: BulkCreateLeadError[] = [];
    let successCount = 0;
    let errorCount = 0;

    for (let i = 0; i < req.leads.length; i++) {
      const leadDto = req.leads[i];
      try {
        const lead = await this.createLead(leadDto);
        createdLeadIds.push(lead.id);
        successCount++;
      } catch (error: any) {
        const errorObj: BulkCreateLeadError = {
          index: i,
          lead: leadDto,
          error: error.message || 'Unknown error occurred'
        };
        errors.push(errorObj);
        errorCount++;
      }
    }

    return {
      successCount,
      errorCount,
      totalCount: req.leads.length,
      createdLeadIds,
      errors
    };
  }

  async getAllLeads(req: GetAllLeadsDto): Promise<AllLeadResponse> {
    const paginate: Paginate = getPaginated(req.pageNo || 1, req.pageSize || 10);
    const leadRepository = await dbManager.getRepository(Lead);
    let qb = leadRepository.createQueryBuilder('lead');

    if (isValidFilter(req.receivedOnFrom)) {
      qb = qb.andWhere('lead.receivedOn >= :from', { from: req.receivedOnFrom });
    }
    if (isValidFilter(req.receivedOnTo)) {
      qb = qb.andWhere('lead.receivedOn <= :to', { to: req.receivedOnTo });
    }

    if (isValidFilter(req.vendor)) {
      qb = qb.andWhere('lead.vendor = :vendor', { vendor: req.vendor });
    }

    if (isValidFilter(req.state)) {
      qb = qb.andWhere('lead.state = :state', { state: req.state });
    }

    if (isValidFilter(req.localTime)) {
      qb = qb.andWhere('lead.localTime = :localTime', { localTime: req.localTime });
    }

    if (isValidFilter(req.organizationId)) {
      qb = qb.andWhere('lead.organizationId = :organizationId', { organizationId: req.organizationId });
    }

    if (isValidFilter(req.dispositionTags)) {
      qb = qb.andWhere('lead.dispositionTags @> CAST(:tags AS jsonb)', { tags: JSON.stringify(req.dispositionTags) });
    }

    // Exclude disposition tags (must NOT include any of these tags)
    if (isValidFilter(req.excludeDispositionTags)) {
      req.excludeDispositionTags.forEach((tag: string, idx: number) => {
        qb = qb.andWhere(`NOT (lead.dispositionTags @> CAST(:excludeTag${idx} AS jsonb))`, {
          [`excludeTag${idx}`]: JSON.stringify([tag])
        });
      });
    }

    if (isValidFilter(req.search)) {
      qb = qb.andWhere('(lead.name ILIKE :search OR lead.email ILIKE :search OR lead.phone ILIKE :search)', {
        search: `%${req.search}%`
      });
    }

    qb = qb.orderBy('lead.createdAt', 'DESC').skip(paginate.offset).take(paginate.limit);

    const [leads, total] = await qb.getManyAndCount();
    return {
      leads: leads.map((lead) => LeadMapper.entityToResponseDto(lead)),
      meta: {
        count: total,
        page: paginate.pageNo,
        size: paginate.limit,
        pages: Math.ceil(total / paginate.limit)
      }
    };
  }

  async updateLead(dto: UpdateLeadDto): Promise<LeadResponseDto> {
    const leadRepository = await dbManager.getRepository(Lead);
    const lead = await leadRepository.findOne({ where: { id: dto.id } });
    if (!lead) {
      throw new HTTP404Error(ERRORS.LEAD_NOT_FOUND);
    }
    Object.assign(lead, dto);
    if (dto.birthday) {
      lead.age = calculateAge(dto.birthday);
    }
    if (dto.country || dto.state) {
      lead.localTime = getLocalTime(dto.country || lead.country, dto.state || lead.state);
    }
    const updatedLead = await leadRepository.save(lead);

    // Handle disposition tag updates and execute automated actions
    if (dto.dispositionTags !== undefined) {
      try {
        const leadDispositionTagRepository = await dbManager.getRepository(LeadDispositionTag);

        const existingAssignments = await leadDispositionTagRepository.find({
          where: { leadId: dto.id },
          select: ['dispositionTagId']
        });
        const existingTagIds = existingAssignments.map((assignment: LeadDispositionTag) => assignment.dispositionTagId);

        const newTagIds = dto.dispositionTags.filter((tagId) => !existingTagIds.includes(tagId));

        const tagsToRemove = existingTagIds.filter((tagId) => !dto.dispositionTags.includes(tagId));

        if (tagsToRemove.length > 0) {
          await leadDispositionTagRepository.delete({
            leadId: dto.id,
            dispositionTagId: In(tagsToRemove)
          });
        }

        if (newTagIds.length > 0) {
          const dispositionTagAssignments = newTagIds.map((tagId) =>
            leadDispositionTagRepository.create({
              leadId: dto.id,
              dispositionTagId: tagId
            })
          );
          await leadDispositionTagRepository.save(dispositionTagAssignments);
        }

        if (newTagIds.length > 0) {
          const actionResult = await automatedActionExecutorService.executeActionsForSpecificTags(dto.id, newTagIds);
          console.log(`Automated actions executed for updated lead ${dto.id} with new tags:`, newTagIds, actionResult);
        } else {
          console.log(`No new disposition tags assigned to lead ${dto.id}, skipping automated actions`);
        }
      } catch (error: any) {
        console.error(`Error executing automated actions for updated lead ${dto.id}:`, error.message);
        // Don't fail the lead update if automated actions fail
      }
    }

    return LeadMapper.entityToResponseDto(updatedLead);
  }

  async deleteLead(id: string): Promise<boolean> {
    const leadRepository = await dbManager.getRepository(Lead);
    const lead = await leadRepository.findOne({ where: { id } });

    if (!lead) {
      throw new HTTP404Error(ERRORS.LEAD_NOT_FOUND);
    }

    const result = await leadRepository.delete({ id: lead.id });

    if (result.affected > 0) return true;

    return false;
  }

  async updateEmail(dto: UpdateEmailDto): Promise<{ ok: boolean; message: string; data?: any }> {
    try {
      console.log('Updating email with data:', dto);
      if (!dto.userId || !dto.email) {
        return {
          ok: false,
          message: 'Missing required parameters: userId and email must not be empty'
        };
      }

      const leadRepository = await dbManager.getRepository(Lead);
      const lead = await leadRepository.findOne({ where: { id: dto.userId } });

      if (!lead) {
        return {
          ok: false,
          message: 'Lead not found with the provided ID'
        };
      }
      const timestamp = new Date().toISOString();
      const noteEntry = `[${timestamp}] Email updated from ${lead.email || 'null'} to ${dto.email}`;
      lead.email = dto.email;

      lead.notes = noteEntry;
      await leadRepository.save(lead);

      return {
        ok: true,
        message: 'Email updated successfully',
        data: {
          leadId: dto.userId,
          email: dto.email
        }
      };
    } catch (error: any) {
      console.error('Error updating email:', error);
      return {
        ok: false,
        message: error.message || 'Error updating email'
      };
    }
  }
}

export default new LeadService();
