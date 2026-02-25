import * as moment from 'moment';
import * as momentTz from 'moment-timezone';

export const calculateScheduledTime = (option: string): Date => {
  const now = new Date();
  switch (option) {
    case 'immediately':
      return now;
    case '1_day_after':
      return new Date(now.getTime() + 1 * 24 * 60 * 60 * 1000);
    case '2_days_after':
      return new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000);
    case '1_week_after':
      return new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    default:
      return now;
  }
};

export const formatDateTime = (date: Date | string | undefined): string | undefined => {
  if (!date) return undefined;
  return moment(date).format('MM-DD-YYYY h:mm a');
};

export const calculateAge = (birthday?: string): number | undefined => {
  if (!birthday) return undefined;
  const birthDate = new Date(birthday);
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const m = today.getMonth() - birthDate.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  return age;
};

const countryStateToTimezone: Record<string, Record<string, string>> = {
  US: {
    CA: 'America/Los_Angeles',
    NY: 'America/New_York',
    TX: 'America/Chicago',
    default: 'America/New_York'
  },
  PK: {
    default: 'Asia/Karachi'
  },
  IN: {
    default: 'Asia/Kolkata'
  }
  // ...add more countries and states as needed
};

export const getLocalTime = (country?: string, state?: string): string | undefined => {
  if (!country) return undefined;
  const countryCode = country.toUpperCase();
  let timezone = 'UTC';
  if (countryStateToTimezone[countryCode]) {
    timezone =
      (state && countryStateToTimezone[countryCode][state]) || countryStateToTimezone[countryCode].default || 'UTC';
  }
  return momentTz().tz(timezone).format('hh:mm a');
};
