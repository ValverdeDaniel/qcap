import { describe, expect, it } from 'vitest';
import {
  composeDraft,
  inquiryTypeFromQuery,
  limits,
  mailtoLink,
  validateInquiry,
  type Inquiry,
} from '../../src/lib/inquiry';

const valid = {
  fullName: 'Jordan Ellis',
  company: '',
  email: 'jordan@example.com',
  phone: '',
  inquiryType: 'general' as const,
  message: 'We would like to discuss a sale.',
};

const errorsFor = (changes: Partial<Record<keyof Inquiry, string>>) => {
  const result = validateInquiry({ ...valid, ...changes });
  return result.ok ? {} : result.errors;
};

describe('inquiryTypeFromQuery', () => {
  it('accepts the types used by the investment links', () => {
    expect(inquiryTypeFromQuery('?type=private-investment')).toBe('private-investment');
    expect(inquiryTypeFromQuery('?type=real-estate')).toBe('real-estate');
  });

  it.each(['', '?type=', '?type=admin', '?type=<script>', '?other=real-estate', '?type=toString'])(
    'falls back to general for %j',
    (search) => {
      expect(inquiryTypeFromQuery(search)).toBe('general');
    },
  );
});

describe('validateInquiry', () => {
  it('accepts an inquiry with the optional fields blank', () => {
    expect(validateInquiry(valid)).toEqual({ ok: true, inquiry: valid });
  });

  it('trims surrounding space', () => {
    const result = validateInquiry({ ...valid, fullName: '  Jordan Ellis ', email: ' jordan@example.com ' });
    expect(result).toEqual({ ok: true, inquiry: valid });
  });

  it.each(['José Ñáñez', '李小龍', "Siobhán O'Néill", 'Нина Иванова'])('accepts the name %s', (fullName) => {
    expect(errorsFor({ fullName })).toEqual({});
  });

  it.each(['+44 20 7946 0958', '+1 (305) 555-0142 ext. 12', '0049-30-901820'])('accepts the phone %s', (phone) => {
    expect(errorsFor({ phone })).toEqual({});
  });

  it('reports every missing required field at once', () => {
    expect(Object.keys(errorsFor({ fullName: ' ', email: '', message: '\n' }))).toEqual([
      'fullName',
      'email',
      'message',
    ]);
  });

  it.each(['jordan', 'jordan@', '@example.com', 'jordan@example', 'a b@example.com', 'a@b@example.com', 'a@example..com'])(
    'rejects the email %s',
    (email) => {
      expect(errorsFor({ email })).toHaveProperty('email');
    },
  );

  it.each([
    ['fullName', 2, 120],
    ['message', 10, limits.message.max],
  ] as const)('enforces the length range on %s', (field, min, max) => {
    expect(errorsFor({ [field]: 'x'.repeat(min - 1) })).toHaveProperty(field);
    expect(errorsFor({ [field]: 'x'.repeat(min) })).toEqual({});
    expect(errorsFor({ [field]: 'x'.repeat(max) })).toEqual({});
    expect(errorsFor({ [field]: 'x'.repeat(max + 1) })).toHaveProperty(field);
  });

  it.each([
    ['company', 160],
    ['phone', 40],
  ] as const)('enforces the maximum length on %s', (field, max) => {
    expect(errorsFor({ [field]: '1'.repeat(max) })).toEqual({});
    expect(errorsFor({ [field]: '1'.repeat(max + 1) })).toHaveProperty(field);
  });

  it('enforces the maximum email length', () => {
    expect(errorsFor({ email: `${'a'.repeat(242)}@example.com` })).toEqual({});
    expect(errorsFor({ email: `${'a'.repeat(243)}@example.com` })).toHaveProperty('email');
  });

  it('rejects an inquiry type that is not on the list', () => {
    expect(errorsFor({ inquiryType: 'sales' })).toHaveProperty('inquiryType');
  });
});

describe('email draft', () => {
  const draftFor = (changes: Partial<Record<keyof Inquiry, string>>) => {
    const result = validateInquiry({ ...valid, ...changes });
    if (!result.ok) throw new Error(JSON.stringify(result.errors));
    return composeDraft(result.inquiry);
  };

  // Reads the link back the way an email app would.
  const read = (link: string) => {
    const [address, query] = link.replace('mailto:', '').split('?');
    const headers = query.split('&').map((pair) => pair.split('=').map(decodeURIComponent));
    return { address, headers };
  };

  it('includes every completed field', () => {
    const draft = draftFor({ company: 'Ellis & Co', phone: '+1 305 555 0142', inquiryType: 'real-estate' });
    expect(draft.subject).toBe('Real Estate inquiry from Jordan Ellis, Ellis & Co');
    expect(draft.body).toBe(
      [
        'Name: Jordan Ellis',
        'Company: Ellis & Co',
        'Email: jordan@example.com',
        'Phone: +1 305 555 0142',
        'Nature of inquiry: Real Estate',
        '',
        'We would like to discuss a sale.',
      ].join('\n'),
    );
  });

  it('leaves out blank optional fields', () => {
    expect(draftFor({}).body).not.toMatch(/Company|Phone/);
  });

  it('survives encoding, including ampersands, percent signs and line breaks', () => {
    const message = 'Terms: 50% & up?\n\nSecond line #2 = yes';
    const { address, headers } = read(mailtoLink('office@example.com', draftFor({ message })));
    expect(address).toBe('office@example.com');
    expect(headers.map(([name]) => name)).toEqual(['subject', 'body']);
    expect(headers[1][1]).toContain(message.replace(/\n/g, '\r\n'));
  });

  it('cannot be used to add recipients or headers', () => {
    const draft = draftFor({
      fullName: 'Jordan\r\nBcc: someone@example.com',
      company: 'Acme&cc=someone@example.com',
    });
    const { headers } = read(mailtoLink('office@example.com', draft));
    expect(headers.map(([name]) => name)).toEqual(['subject', 'body']);
    expect(headers[0][1]).not.toMatch(/[\r\n]/);
  });
});
