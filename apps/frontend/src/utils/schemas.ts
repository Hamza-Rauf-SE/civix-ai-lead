import * as yup from "yup";
import dayjs from "dayjs";
import { VALID_ZIPCODE_REGEX, timezoneOptions } from "./constants";

const timezoneValues = timezoneOptions?.map((option) => option.value);

export const personalInfoSchema = yup
  .object({
    firstName: yup
      .string()
      .trim()
      .required("First name is required.")
      .matches(/^[a-zA-Z]+((['-]?[a-zA-Z])|(\s[a-zA-Z]))*$/, "The name should not contain any numbers."),
    lastName: yup
      .string()
      .trim()
      .required("Last name is required.")
      .matches(/^[a-zA-Z]+((['-]?[a-zA-Z])|(\s[a-zA-Z]))*$/, "The name should not contain any numbers."),
    username: yup.string().trim().required("User name is required."),
    phoneNumber: yup.string().required("Phone number is required."),
    timezone: yup.string().required("Timezone is required.").oneOf(timezoneValues, "Please select a valid timezone.")
  })
  .required();

export const OrganizationInfoSchema = yup
  .object({
    companyName: yup.string().trim().required("Organization name is required."),
    companyWebsite: yup.string()
  })
  .required();

export const LoginInfoSchema = yup
  .object({
    email: yup
      .string()
      .trim()
      .required("Email is required.")
      .matches(/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/, "Please enter a valid email address."),
    password: yup.string().trim().required("Password is required.")
  })
  .required();

export const BillingInfoSchema = yup
  .object({
    address: yup.string().trim().required("Street address is required."),
    city: yup
      .string()
      .trim()
      .required("City is required.")
      .test("has-number", "The city name should not contain any numbers.", (value) => {
        return !/\d/.test(value);
      }),
    state: yup.string().required("State is required."),
    zipCode: yup.string().required("ZIP code is required.").matches(VALID_ZIPCODE_REGEX, "ZIP code must be in xxxxx or xxxxx-xxxx format"),
    addressLine1: yup.string()
  })
  .required();

export const FilterLeadsSchema = yup
  .object({
    leadVendors: yup.string().trim(),
    states: yup.string().trim(),
    timeZones: yup.string().trim(),
    onlyShow: yup.string().trim(),
    includedTags: yup.array().of(yup.string().trim()).nullable(),
    excludedTags: yup.array().of(yup.string().trim()).nullable(),
    namePhoneEmail: yup.string().trim(),
    isBlocked: yup.boolean()
  })
  .required();

export const SelectAgentSchema = yup
  .object({
    agentId: yup.string().trim().required("Please select an AI assistant to proceed.")
  })
  .required();

export const CreateLeadsSchema = yup
  .object({
    leadVendor: yup.string().trim().required("Lead vendor is required."),
    phoneNumber: yup.string().trim().required("Phone number is required."),
    fullName: yup
      .string()
      .trim()
      .required("Name is required.")
      .matches(/^[a-zA-Z]+((['-]?[a-zA-Z])|(\s[a-zA-Z]))*$/, "The name should not contain any numbers."),
    email: yup
      .string()
      .trim()
      .required("Email is required.")
      .matches(/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/, "Please enter a valid email address."),
    street: yup.string().trim().required("Street is required."),
    agentId: yup.string().trim(),
    city: yup
      .string()
      .trim()
      .required("City is required.")
      .test("has-number", "The city name should not contain any numbers.", (value) => {
        return !/\d/.test(value);
      }),
    state: yup.string().trim().required("State is required."),
    zip: yup.string().required("ZIP code is required.").matches(VALID_ZIPCODE_REGEX, "ZIP code must be in xxxxx or xxxxx-xxxx format"),
    birthday: yup.string().trim().required("Birthday is required."),
    assistant: yup.string().trim(),
    dispositionTags: yup.string().trim().required("Disposition tags are required."),
    sendTextImmediately: yup.boolean(),
    sendInitialEmail: yup.boolean(),
    excludeFromSmsDrips: yup.boolean(),
    excludeFromEmailDrips: yup.boolean(),
    customFields: yup.object().shape({}).optional()
  })
  .required();

export const ScheduleAgentSchema = yup
  .object({
    time: yup.string().required("Time is required."),
    period: yup.string().oneOf(["AM", "PM"], "Invalid period.").required("Period is required."),
    scheduleDate: yup
      .string()
      .required("Date is required.")
      .test("is-future", "Date must be in the future.", (value) => {
        if (!value) return false;
        return dayjs(value).isAfter(dayjs(), "day");
      })
  })
  .required();

export const DialingSchema = yup
  .object({
    phoneNumber: yup.string().trim().required("Phone number is required."),
    callerID: yup.string().trim().required("Caller ID is required."),
    recordCall: yup.boolean()
  })
  .required();

export const AssistantRegisterSchema = yup
  .object({
    name: yup.string().trim().required("Assistant Name is required."),
    modalProvider: yup.string().trim().required("Modal Provider is required."),
    modal: yup.string().trim().required("Modal Model is required."),
    voiceProvider: yup.string().trim().required("Voice Provider is required."),
    voice: yup.string().trim().required("Voice Model is required."),
    isRecording: yup.boolean().required("Record Audio is required."),
    temperature: yup.number().min(0).max(100).required("Slider Value is required."),
    firstMessage: yup.string().trim().required("First Message is required."),
    prompt: yup.string().trim().required("Prompt is required.")
  })
  .required();

export const FilterAssistantSchema = yup
  .object({
    name: yup.string().trim(),
    modalProvider: yup.string().trim(),
    modal: yup.string().trim(),
    voiceProvider: yup.string().trim(),
    voice: yup.string().trim(),
    isRecording: yup.boolean(),
    temperature: yup.number().min(0).max(100),
    firstMessage: yup.string().trim(),
    question: yup.string().trim()
  })
  .required();
