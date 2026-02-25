import { Lead } from '../../db/entities/Lead';
import { CreateLeadDto, LeadResponseDto } from './dto';
import { formatDateTime, calculateAge, getLocalTime } from './utils';

class LeadMapper {
  dtoToEntity(req: CreateLeadDto): Partial<Lead> {
    return {
      phone: req.phone,
      name: req.fullName,
      email: req.email,
      street: req.street,
      city: req.city,
      state: req.state,
      zip: req.zip,
      agentId: req.agentId,
      birthday: req.birthday,
      customFields: req.customFields,
      vendor: req.vendor,
      receivedOn: new Date(),
      scheduleTime: req.agentId ? new Date() : null,
      source: req.source ?? 'CRM',
      dispositionTags: req.dispositionTags,
      excludeFromSmsDrips: req.excludeFromSmsDrips,
      excludeFromEmailDrips: req.excludeFromEmailDrips,
      sendInitialTextTiming: req.sendInitialTextTiming,
      age: calculateAge(req.birthday),
      localTime: getLocalTime(req.country, req.state),
      organizationId: req.organizationId,
      createdById: req.createdById
    };
  }

  entityToResponseDto(lead: Lead): LeadResponseDto {
    return {
      id: lead.id,
      vendor: lead.vendor,
      phone: lead.phone,
      name: lead.name,
      email: lead.email,
      street: lead.street,
      city: lead.city,
      state: lead.state,
      zip: lead.zip,
      country: lead.country,
      birthday: lead.birthday,
      age: lead.age,
      leadStatus: lead.leadStatus,
      lastSmsSent: lead.lastSmsSent,
      lastCalled: lead.lastCalled,
      numberOfCalls: lead.NumberOfCalls,
      notes: lead.notes,
      quote: lead.quoteStatus,
      localTime: lead.localTime,
      scheduleTime: lead.scheduleTime,
      dispositionTags: lead.dispositionTags,
      customFields: lead.customFields,
      receivedOn: lead.receivedOn,
      source: lead.source,
      transferredOn: lead.transferredOn ? formatDateTime(lead.transferredOn) : undefined,
      saleAmount: lead.saleAmount,
      commission: lead.commission,
      costForLead: lead.costForLead,
      callStatus: lead.callStatus,
      transferStatus: lead.transferStatus,
      scheduledTextSendAt: lead.scheduledTextSendAt,
      scheduledEmailSendAt: lead.scheduledEmailSendAt,
      textStatus: lead.textStatus,
      emailStatus: lead.emailStatus,
      excludeFromSmsDrips: lead.excludeFromSmsDrips,
      excludeFromEmailDrips: lead.excludeFromEmailDrips,
      agentId: lead.agentId,
      createdById: lead.createdById,
      organizationId: lead.organizationId,
      createdBy: lead.createdBy,
      agent: lead.agent
    };
  }
}

export default new LeadMapper();
