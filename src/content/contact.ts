import type { PageMeta } from './types';

export const meta: PageMeta = {
  title: 'Contact | Q Capital',
  description:
    'Q Capital welcomes inquiries from business owners, entrepreneurs, management teams, real estate developers, investment professionals, and potential strategic partners.',
};

export const hero = {
  heading: ['Let’s Build Something Lasting.'],
  lead: 'Q Capital welcomes inquiries from business owners, entrepreneurs, management teams, real estate developers, investment professionals, and potential strategic partners.',
};

export const intro =
  'Whether you are considering a transaction, seeking a long-term investment partner, or exploring a real estate opportunity, we welcome the conversation.';

export const form = {
  heading: 'Send an Inquiry',
  note: 'This form opens a draft in your own email app, addressed to our office. Nothing is sent or stored by this website.',
  attachments:
    'To share investment materials, attach a PDF to the email before you send it.',
  sensitive:
    'Please leave out sensitive personal, financial, or confidential information until we have arranged a secure way to transfer it.',
  submit: 'Open Email Draft',
  ready: {
    heading: 'Your draft is ready to send',
    body: 'It should have opened in your email app. Your inquiry reaches us only once you send it from there.',
    fallback: 'If nothing opened, copy the message and email it to us at',
    copy: 'Copy Message',
    copied: 'Message copied',
    copyFailed: 'Copying was blocked by your browser. Please email us directly.',
  },
};
