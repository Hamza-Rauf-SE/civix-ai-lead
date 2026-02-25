import { ReactNode } from "react";

/* eslint-disable @typescript-eslint/no-explicit-any */
export interface PersonalInfoType {
    firstName: string;
    lastName: string;
    username: string;
    phoneNumber: string;
    timezone: string;
}

export interface OrganizationInfoType {
    companyName: string;
    companyWebsite?: string;
}

export interface LoginInfoType {
    email: string;
    password: string;
}

export interface BillingInfoType {
    address: string;
    addressLine1?: string;
    city: string;
    state: string;
    zipCode: string;
}

export interface Option {
    value: string;
    label: string | ReactNode;
}

export enum REQUEST_TYPES {
    GET = "get",
    POST = "post",
    PUT = "put",
    DELETE = "delete",
}

export type TwilioSubaccount = {
    id: string;
    userId: string;
    sid: string;
    apiKeySecretEncrypted: string;
    friendlyName: string;
    phoneNumbers: PhoneNumberRow[];
};

export type UserRoles = "ADMIN" | "USER";

export type User = {
    firstName: string;
    lastName: string;
    username: string;
    phoneNumber: string;
    timezone: string;
    address: string;
    addressLine1?: string;
    city: string;
    state: string;
    zipCode: string;
    email: string;
    password: string;
    companyName: string;
    companyWebsite?: string;
    twilioSubaccount?: TwilioSubaccount;
};

export type AgentAI = {
    firstMessage: string;
    id: string;
    isRecording: boolean;
    modal: string;
    modalProvider: string;
    name: string;
    prompt: string;
    temperature: number;
    voice: string;
    voiceProvider: string;
};

export type LeadTableRow = {
    id: string;
    agentId: string | null;
    status: string;
    lastSmsSent: string | null;
    lastCalled: string | null;
    numberOfCalls: number | null;
    initialDetails: {
        fullName: string;
        phone: string;
        email: string;
        address1: string;
        address2?: string;
        birthday: string;
        quote: string;
        localTime: string;
    };
    note: string;
    tagsDetails: {
        customFields: Record<string, string>;
        dispositions: [];
    };
    extraDetails: {
        receivedOn: string;
        title: string;
        transferredAt: string;
        saleAmount: string;
        commission: string;
        costForLead: string;
        status: boolean;
        transferred: boolean;
    };
    scheduleTime: string;
};

export interface CreateLeadsType {
    leadVendor: string;
    phoneNumber: string;
    fullName: string;
    email: string;
    street: string;
    city: string;
    state: string;
    zip: string;
    birthday: string;
    assistant?: string;
    dispositionTags: string;
    sendTextImmediately?: boolean;
    sendInitialEmail?: boolean;
    excludeFromSmsDrips?: boolean;
    excludeFromEmailDrips?: boolean;
    customFields?: Record<string, string>;
}
export interface CreateAgentType {
    startTime: string;
    endTime: string;
    timeZone: string;
    assignedDays?: (string | undefined)[];
}

export interface DispositionTag {
    id: string;
    name: string;
    backgroundColor?: string;
    fontColor?: string;
    automatedActionId?: string;
    automatedAction?: {
        id: string;
        name: string;
        actionTypes?: string[];
        smsScheduleTime?: string;
        smsText?: string;
        emailSubject?: string;
        emailBody?: string;
    };
    createdAt: Date;
    updatedAt: Date;
}

export type CallStatus =
    | "idle"
    | "connecting"
    | "ringing"
    | "connected"
    | "disconnected"
    | "cancelled"
    | "busy"
    | "failed"
    | "accepted";

export type Activity = {
    accountSid: string;
    available: boolean;
    dateCreated: string;
    dateUpdated: string;
    friendlyName: string;
    sid: string;
    url: string;
    links: any;
};

export interface PhoneStatusLegendItem {
    title: string;
    description: string;
}

export interface PhoneNumberRow {
    id: string;
    phoneNumber: string;
    smsEnabled: boolean;
    state: string;
    nextRenewalDate: string;
    status: "default" | "active" | "inactive" | "deleted";
    isCompanyNumber: boolean;
    vapiPhoneNumber: string | null;
}

export interface ProviderOption {
    value: string;
    label: string;
    icon?: string;
}

export interface ModelOption {
    value: string;
    label: string;
    description?: string;
}

export type AssistantTableRow = {
    id: string;
    name: string;
    modalProvider: string;
    modal: string;
    voiceProvider: string;
    voice: string;
    isRecording: boolean;
    temperature: number;
    firstMessage: string;
    question: string;
};

// Pipeline related types
export interface PipelineLead {
    id: string;
    name: string;
    email: string;
    phone: string;
    lastCalled: string | null;
}

export interface PipelineAgent {
    id: string;
    name: string;
}

export interface Pipeline {
    id: string;
    name: string;
    leads: PipelineLead[];
    agent: PipelineAgent;
    scheduleDateTime: string;
    createdAt: string;
    updatedAt: string;
}

export interface PipelineFormValues {
    name: string;
    agentId: string;
    leads: string[];
    scheduleDate: string;
    time: string;
    period: "AM" | "PM";
}

export interface UpdatePipelineFormValues extends PipelineFormValues {
    id: string;
}

export interface PipelinesResponse {
    pipelines: Pipeline[];
    meta: {
        count: number;
        page: number;
        size: number;
        pages: number;
    };
}

export interface AgentOption {
    label: string;
    value: string;
}

export interface LeadOption {
    label: string;
    value: string;
}
