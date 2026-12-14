// Field rules and email draft construction for the contact form. Pure functions
// with no DOM access, so they can be unit tested directly.

export const inquiryTypes = [
  { value: 'general', label: 'General' },
  { value: 'private-investment', label: 'Private Investment' },
  { value: 'real-estate', label: 'Real Estate' },
  { value: 'strategic-partnership', label: 'Strategic Partnership' },
  { value: 'other', label: 'Other' },
] as const;

export type InquiryType = (typeof inquiryTypes)[number]['value'];

export interface Inquiry {
  fullName: string;
  company: string;
  email: string;
  phone: string;
  inquiryType: InquiryType;
  message: string;
}

export type InquiryField = keyof Inquiry;
export type FieldErrors = Partial<Record<InquiryField, string>>;

export type ValidationResult =
  | { ok: true; inquiry: Inquiry }
  | { ok: false; errors: FieldErrors };

export const limits = {
  fullName: { min: 2, max: 120 },
  company: { max: 160 },
  email: { max: 254 },
  phone: { max: 40 },
  // The whole message travels in a mailto: link, and some email apps reject or
  // truncate long ones.
  message: { min: 10, max: 1500 },
};

const DEFAULT_TYPE: InquiryType = 'general';

function isInquiryType(value: unknown): value is InquiryType {
  return inquiryTypes.some((type) => type.value === value);
}

/** Reads the inquiry type from a query string, ignoring values we don't recognise. */
export function inquiryTypeFromQuery(search: string): InquiryType {
  const requested = new URLSearchParams(search).get('type');
  return isInquiryType(requested) ? requested : DEFAULT_TYPE;
}

// Counts characters as people see them, so accented or non-Latin names aren't
// measured in UTF-16 units.
const length = (value: string) => [...value].length;

/** Collapses line breaks and control characters, which have no place in a one-line field. */
const singleLine = (value: string) => value.replace(/[\s\p{Cc}]+/gu, ' ').trim();

const multiLine = (value: string) => value.replace(/\r\n?/g, '\n').trim();

const EMAIL = /^[^\s@<>,;:"()[\]\\]+@[^\s@<>,;:"()[\]\\.]+(\.[^\s@<>,;:"()[\]\\.]+)+$/;

export function validateInquiry(input: Record<InquiryField, string>): ValidationResult {
  const fullName = singleLine(input.fullName);
  const company = singleLine(input.company);
  const email = singleLine(input.email);
  const phone = singleLine(input.phone);
  const message = multiLine(input.message);
  const errors: FieldErrors = {};

  if (length(fullName) < limits.fullName.min) {
    errors.fullName = 'Enter your full name.';
  } else if (length(fullName) > limits.fullName.max) {
    errors.fullName = `Shorten your name to ${limits.fullName.max} characters.`;
  }

  if (length(company) > limits.company.max) {
    errors.company = `Shorten the company name to ${limits.company.max} characters.`;
  }

  if (!email) {
    errors.email = 'Enter your email address.';
  } else if (length(email) > limits.email.max || !EMAIL.test(email)) {
    errors.email = 'Enter a valid email address, such as name@company.com.';
  }

  if (length(phone) > limits.phone.max) {
    errors.phone = `Shorten the phone number to ${limits.phone.max} characters.`;
  }

  if (!isInquiryType(input.inquiryType)) {
    errors.inquiryType = 'Choose the nature of your inquiry.';
  }

  const messageLength = length(message);
  if (messageLength < limits.message.min) {
    errors.message = `Enter a message of at least ${limits.message.min} characters.`;
  } else if (messageLength > limits.message.max) {
    const max = limits.message.max.toLocaleString('en-US');
    const current = messageLength.toLocaleString('en-US');
    errors.message = `Shorten your message to ${max} characters. It is currently ${current}.`;
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors };

  return {
    ok: true,
    inquiry: {
      fullName,
      company,
      email,
      phone,
      inquiryType: input.inquiryType as InquiryType,
      message,
    },
  };
}

export interface EmailDraft {
  subject: string;
  body: string;
}

export function composeDraft(inquiry: Inquiry): EmailDraft {
  const type = inquiryTypes.find(({ value }) => value === inquiry.inquiryType)!.label;
  const sender = inquiry.company
    ? `${inquiry.fullName}, ${inquiry.company}`
    : inquiry.fullName;

  const details = [
    `Name: ${inquiry.fullName}`,
    inquiry.company && `Company: ${inquiry.company}`,
    `Email: ${inquiry.email}`,
    inquiry.phone && `Phone: ${inquiry.phone}`,
    `Nature of inquiry: ${type}`,
  ].filter(Boolean);

  return {
    subject: `${type} inquiry from ${sender}`,
    body: `${details.join('\n')}\n\n${inquiry.message}`,
  };
}

/** Builds a mailto: link. Line breaks are sent as CRLF, as RFC 6068 requires. */
export function mailtoLink(to: string, draft: EmailDraft): string {
  const subject = encodeURIComponent(draft.subject);
  const body = encodeURIComponent(draft.body.replace(/\n/g, '\r\n'));
  return `mailto:${to}?subject=${subject}&body=${body}`;
}
