import type { Entry, PageMeta, Prose } from './types';

export const meta: PageMeta = {
  title: 'Our Firm | Q Capital',
  description:
    'Q Capital is the family office of the Valverde family, established to steward, grow, and diversify the family’s investments across private enterprise and real estate.',
};

export const hero = {
  heading: ['Built by Entrepreneurs.', 'Guided by Generations.'],
  lead: 'Q Capital is the family office of the Valverde family, established to steward, grow, and diversify the family’s investments across private enterprise and real estate.',
};

export const intro = [
  'Our foundation is rooted in entrepreneurship. Through the development, acquisition, and growth of operating businesses, the Valverde family has built a diversified investment portfolio and achieved multiple successful exits representing more than $1 billion in aggregate transaction value.',
  'Today, Q Capital continues to build upon that experience with a disciplined approach to capital allocation, strategic growth, and generational wealth creation.',
];

export const philosophy: Prose = {
  heading: 'Our Philosophy',
  body: [
    'We believe that the most compelling investment opportunities emerge at the intersection of exceptional people, sound business fundamentals, and patient capital.',
    'Our approach is informed by firsthand experience building and operating businesses. We understand the challenges entrepreneurs face, the importance of preserving organizational culture, and the responsibility that comes with managing and growing an enterprise.',
    'We approach each investment with an ownership mentality and a commitment to creating value for all stakeholders.',
  ],
};

export const principles: { heading: string; items: Entry[] } = {
  heading: 'Our Guiding Principles',
  items: [
    {
      title: 'Permanent Capital',
      body: [
        'Our family capital allows us to invest with flexibility and patience, making decisions based on the long-term potential of each opportunity.',
      ],
    },
    {
      title: 'Entrepreneurial Experience',
      body: [
        'Our background as business owners provides a practical understanding of the operational, financial, and strategic challenges associated with building successful companies.',
      ],
    },
    {
      title: 'Alignment of Interests',
      body: [
        'We value partnerships built on transparency, mutual respect, shared objectives, and meaningful economic alignment.',
      ],
    },
    {
      title: 'Disciplined Growth',
      body: [
        'We combine rigorous investment analysis with a measured approach to risk, seeking attractive opportunities while maintaining a commitment to capital preservation.',
      ],
    },
    {
      title: 'Integrity and Discretion',
      body: [
        'We recognize that trust is earned over time. We conduct our business with professionalism, confidentiality, and respect for the relationships entrusted to us.',
      ],
    },
  ],
};
