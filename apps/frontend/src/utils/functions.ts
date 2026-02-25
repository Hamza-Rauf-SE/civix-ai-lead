import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import type { AgentAI, AssistantTableRow, LeadTableRow, PhoneNumberRow } from "./types";

dayjs.extend(utc);

export const normalizePhoneNumber = (value: string) => {
  const cleaned = value.replace(/\D/g, "");
  return `+1${cleaned}`;
};

export const formatDuration = (seconds: number): string => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
};

export const formatPhoneNumberForDialer = (value: string) => {
  let cleaned = value.replace(/\D/g, "");
  if (cleaned.length === 11 && cleaned.startsWith("1")) {
    cleaned = cleaned.slice(1);
  }

  const match = cleaned.match(/^(\d{3})(\d{3})(\d{4})$/);
  if (match) {
    return `(${match[1]}) ${match[2]}-${match[3]}`;
  }

  return value;
};

export const formatPhoneNumber = (value: string) => {
  const cleaned = ("" + value).replace(/\D/g, "");
  if (cleaned.length === 10) {
    const match = cleaned.match(/^(\d{3})(\d{3})(\d{4})$/);
    if (match) {
      return `(${match[1]}) ${match[2]}-${match[3]}`;
    }
  }
  return value;
};
/* eslint-disable @typescript-eslint/no-explicit-any */
export const leadsMapper = (leads: any[]): LeadTableRow[] => {
  return leads.map((lead) => ({
    id: lead.id,
    agentId: lead.agentId,
    status: lead.leadStatus,
    lastSmsSent: lead.lastSmsSent,
    lastCalled: lead.lastCalled,
    numberOfCalls: lead.numberOfCalls,
    initialDetails: {
      fullName: lead.name ?? "",
      phone: lead.phone ?? "",
      email: lead.email ?? "",
      address1: lead.street ?? "",
      address2: `${lead.city ?? ""}, ${lead.state ?? ""} ${lead.zip ?? ""}`.replace(/^, | $/g, ""),
      birthday: lead.birthday ?? "",
      quote: lead.quote ?? "Not set",
      localTime: lead.localTime ?? ""
    },
    note: lead.notes ?? "",
    tagsDetails: {
      customFields: lead.customFields ?? {},
      dispositions: lead.dispositionTags ?? []
    },
    extraDetails: {
      receivedOn: lead.receivedOn ?? "",
      title: lead.title ?? "",
      transferredAt: lead.transferredAt ?? "",
      saleAmount: lead.saleAmount ?? "Not set",
      commission: lead.commission ?? "Not set",
      costForLead: lead.costForLead ?? "Not set",
      status: lead.callStatus === "Not called" ? false : true,
      transferred: lead.transferred ?? false
    },
    scheduleTime: lead.scheduleTime ?? ""
  }));
};

/* eslint-disable @typescript-eslint/no-explicit-any */
export const phoneNumberMapper = (apiData: any[]): PhoneNumberRow[] => {
  const statusMap: Record<string, PhoneNumberRow["status"]> = {
    active: "active",
    inactive: "inactive",
    default: "default"
  };
  return apiData.map((item) => {
    const normalizedStatus = String(item.status || "").toLowerCase();
    return {
      id: item.id,
      phoneNumber: item.e164,
      smsEnabled: item.capabilities.sms,
      state: item.region,
      nextRenewalDate: item.renewalDate,
      status: statusMap[normalizedStatus],
      isCompanyNumber: item.isCompanyNumber,
      vapiPhoneNumber: item.vapiPhoneNumber || null
    };
  });
};

export const buildLeadsQueryParams = (filters: any) => {
  const params = new URLSearchParams();

  if (filters.leadVendors) params.append("vendor", filters.leadVendors);
  if (filters.states) params.append("state", filters.states);
  if (filters.timeZones) params.append("timezone", filters.timeZones);
  if (filters.onlyShow) params.append("onlyShow", filters.onlyShow);

  if (filters.namePhoneEmail) params.append("search", filters.namePhoneEmail);

  if (filters.includedTags) params.append("dispositionTags", JSON.stringify([filters.includedTags]));
  if (filters.excludedTags) params.append("excludeDispositionTags", JSON.stringify([filters.excludedTags]));

  if (filters.isBlocked) params.append("blocked", filters.isBlocked);

  return params.toString();
};

export const buildAssistantQueryParams = (filters: any) => {
  const params = new URLSearchParams();

  if (filters.name) params.append("name", filters.name);
  if (filters.modalProvider) params.append("modalProvider", filters.modalProvider);
  if (filters.modal) params.append("modal", filters.modal);
  if (filters.voiceProvider) params.append("voiceProvider", filters.voiceProvider);
  if (filters.voice) params.append("voice", filters.voice);
  if (filters.isRecording !== undefined) params.append("isRecording", String(filters.isRecording));
  if (filters.temperature) params.append("temperature", String(filters.temperature));
  if (filters.firstMessage) params.append("firstMessage", filters.firstMessage);
  if (filters.question) params.append("question", filters.question);

  return params.toString();
};

export const formatDate = (dateString: string) => {
  const date = new Date(dateString);

  const options: Intl.DateTimeFormatOptions = {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true
  };

  const formattedDate = new Intl.DateTimeFormat("en-US", options).format(date);

  const [month, day, year, hour, minute] = formattedDate.split(/[\s,\/:-]+/);

  const period = hour >= "12" ? "pm" : "am";
  const formattedTime = `${month}-${day}-${year} ${hour}:${minute} ${period}`;

  return formattedTime;
};

export const mapAgentsToDropdownOptions = (agents: AgentAI[]) => {
  return agents.map((agent) => ({
    label: agent.name,
    value: agent.id
  }));
};

/* eslint-disable @typescript-eslint/no-explicit-any */
export const agentMapper = (assistants: any[]): AssistantTableRow[] => {
  return assistants.map((assistant) => ({
    id: assistant.id,
    name: assistant.name ?? "",
    modalProvider: assistant.modalProvider ?? "",
    modal: assistant.modal ?? "",
    voiceProvider: assistant.voiceProvider ?? "",
    voice: assistant.voice ?? "",
    isRecording: assistant.isRecording ?? false,
    temperature: assistant.temperature ?? 0,
    firstMessage: assistant.firstMessage ?? "",
    question: assistant.question ?? ""
  }));
};

export const TIME_OPTIONS = Array.from({ length: 12 }, (_, i) => {
  const hour12 = (i + 1) % 12 === 0 ? 12 : (i + 1) % 12;
  return { label: `${hour12}:00`, value: `${hour12}:00` };
});

export const transformToScheduleTime = (scheduleDate: string, time: string, period: "AM" | "PM"): string => {
  const dt = dayjs(`${scheduleDate} ${time} ${period}`, "YYYY-MM-DD h:mm A");

  if (!dt.isValid()) {
    throw new Error("Invalid date or time format.");
  }

  return dt.utc().format("YYYY-MM-DD HH:mm:ss.SSS") + "000";
};

export const transformToFields = (scheduleTime: string) => {
  if (!scheduleTime) {
    return { scheduleDate: "", time: "", period: "AM" as "AM" | "PM" };
  }
  const dt = dayjs.utc(scheduleTime).local();

  if (!dt.isValid()) {
    throw new Error("Invalid scheduleTime format.");
  }

  const scheduleDate = dt.format("YYYY-MM-DD");
  const time = dt.format("h:mm");
  const period: "AM" | "PM" = dt.hour() >= 12 ? "PM" : "AM";

  return { scheduleDate, time, period };
};
export const formatCallDuration = (minutes: number) => {
   const hours = Math.floor(minutes / 60);
   const mins = minutes % 60;
   return `${hours}h ${mins}m`;
};

export const formatCallCurrency = (amount: number) => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2
  }).format(amount);
};

export const formatLastCalledDate = (dateString: string | null): string => {
  if (!dateString) return "Never";
  
  const date = new Date(dateString);

  if (isNaN(date.getTime())) return "Invalid date";
  
  const options: Intl.DateTimeFormatOptions = {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "numeric",
    minute: "2-digit",
    hour12: true
  };
  
  const formatter = new Intl.DateTimeFormat("en-US", options);
  const parts = formatter.formatToParts(date);
  
  const month = parts.find(part => part.type === "month")?.value;
  const day = parts.find(part => part.type === "day")?.value;
  const year = parts.find(part => part.type === "year")?.value;
  const hour = parts.find(part => part.type === "hour")?.value;
  const minute = parts.find(part => part.type === "minute")?.value;
  const dayPeriod = parts.find(part => part.type === "dayPeriod")?.value;
  
  return `${month} ${day} ${year} at ${hour}:${minute} ${dayPeriod}`;
};

/* eslint-disable @typescript-eslint/no-explicit-any */
export const leadsReverseMapper = (leadTableRows: LeadTableRow[]): any[] => {
  return leadTableRows.map((lead) => ({
    agentId: lead.agentId || undefined,
    leadStatus: lead.status || "New",
    lastSmsSent: lead.lastSmsSent || null,
    lastCalled: lead.lastCalled || null,
    numberOfCalls: lead.numberOfCalls || 0,
    name: lead.initialDetails.fullName,
    phone: lead.initialDetails.phone,
    email: lead.initialDetails.email,
    street: lead.initialDetails.address1,
    city: lead.initialDetails.address2?.split(',')[0]?.trim() || "",
    state: lead.initialDetails.address2?.split(',')[1]?.trim().split(' ')[0] || "",
    zip: lead.initialDetails.address2?.split(',')[1]?.trim().split(' ')[1] || "",
    birthday: lead.initialDetails.birthday,
    quote: lead.initialDetails.quote === "Not set" ? null : lead.initialDetails.quote,
    localTime: lead.initialDetails.localTime || null,
    notes: lead.note,
    customFields: lead.tagsDetails.customFields,
    dispositionTags: lead.tagsDetails.dispositions,
    
    receivedOn: lead.extraDetails.receivedOn || new Date().toISOString(),
    title: lead.extraDetails.title || null, 
    transferredAt: lead.extraDetails.transferredAt || null,
    saleAmount: lead.extraDetails.saleAmount === "Not set" ? null : lead.extraDetails.saleAmount,
    commission: lead.extraDetails.commission === "Not set" ? null : lead.extraDetails.commission,
    costForLead: lead.extraDetails.costForLead === "Not set" ? null : lead.extraDetails.costForLead,
    callStatus: lead.extraDetails.status ? "Called" : "Not called",
    transferred: lead.extraDetails.transferred || false,
    scheduleTime: lead.scheduleTime || null,
    
    vendor: "CSV Import", 
    source: "CSV Import", 
    country: "US",
    excludeFromSmsDrips: false,
    excludeFromEmailDrips: false
  }));
};

// Test function to verify the reverse mapper works correctly
export const testReverseMapper = () => {
  // Sample LeadTableRow data (as it would come from the CSV)
  const sampleLeadTableRow: LeadTableRow = {
    id: "test-id-123",
    agentId: "agent-456",
    status: "New",
    lastSmsSent: "2024-01-15T10:30:00Z",
    lastCalled: "2024-01-15T11:00:00Z",
    numberOfCalls: 2,
    initialDetails: {
      fullName: "John Doe",
      phone: "+1234567890",
      email: "john@example.com",
      address1: "123 Main St",
      address2: "New York, NY 10001",
      birthday: "1990-01-01",
      quote: "50000",
      localTime: "EST"
    },
    note: "Interested in life insurance",
    tagsDetails: {
      customFields: {}, // Simplified template doesn't include custom fields
      dispositions: [] // Simplified template doesn't include disposition tags
    },
    extraDetails: {
      receivedOn: "2024-01-15T09:00:00Z",
      title: "", // Simplified template doesn't include title
      transferredAt: "",
      saleAmount: "50000",
      commission: "5000",
      costForLead: "100",
      status: true,
      transferred: false
    },
    scheduleTime: "2024-01-16T14:00:00Z"
  };

  const result = leadsReverseMapper([sampleLeadTableRow]);
  console.log("=== REVERSE MAPPER TEST ===");
  console.log("Input (LeadTableRow):", sampleLeadTableRow);
  console.log("Output (Backend format):", result[0]);
  console.log("=== END TEST ===");
  
  return result;
};
