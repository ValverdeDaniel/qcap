import type { Entry, ListSection, PageMeta } from './types';

export const meta: PageMeta = {
  title: 'Private Investments | Q Capital',
  description:
    'Q Capital invests in insurance, payroll, technology, and healthcare services businesses with strong fundamentals and meaningful opportunities for growth.',
};

export const hero = {
  heading: ['Investing in Exceptional Businesses and the People Behind Them.'],
  lead: 'Q Capital invests in businesses with strong fundamentals, differentiated market positions, and meaningful opportunities for growth.',
};

export const intro = [
  'Our experience extends across the full lifecycle of a business, from early-stage development and strategic acquisitions to operational expansion and successful liquidity events.',
  'We bring an entrepreneurial perspective to each investment, working alongside founders and management teams to identify opportunities, navigate challenges, and build lasting enterprise value.',
];

export const sectors: { heading: string; items: Entry[] } = {
  heading: 'Areas of Investment',
  items: [
    {
      title: 'Insurance',
      body: [
        'Our experience in the insurance industry encompasses commercial property and casualty insurance, employee benefits, risk management, and insurance distribution.',
        'We are particularly interested in businesses that benefit from recurring revenue, strong client relationships, specialized expertise, and opportunities for organic and acquisition-driven growth.',
      ],
    },
    {
      title: 'Payroll & Human Capital Management',
      body: [
        'We invest in businesses that simplify the complexities of workforce management, including payroll processing, human resources, benefits administration, and employer services.',
        'We see significant opportunities in the convergence of technology, financial services, and workforce management.',
      ],
    },
    {
      title: 'Technology',
      body: [
        'We seek opportunities in technology-enabled businesses that improve operational efficiency, streamline complex processes, and deliver measurable value to their customers.',
        'Our interests include enterprise software, automation, digital infrastructure, and technology platforms serving established industries.',
      ],
    },
    {
      title: 'Healthcare Services',
      body: [
        'We invest in healthcare services businesses that enhance the delivery, accessibility, and efficiency of care.',
        'We are particularly attracted to scalable operating models, specialized service providers, and businesses positioned to address the evolving needs of the healthcare ecosystem.',
      ],
    },
  ],
};

export const approach: ListSection = {
  heading: 'Our Investment Approach',
  intro: 'Q Capital evaluates a variety of transaction structures, including:',
  items: [
    'Majority and minority equity investments',
    'Strategic acquisitions',
    'Growth capital',
    'Founder and shareholder liquidity',
    'Recapitalizations',
    'Management buyouts',
    'Joint ventures',
    'Strategic co-investments',
  ],
};

export const beyondCapital = {
  heading: 'Beyond Capital',
  body: [
    'Our involvement is tailored to the needs of each business. Where appropriate, we contribute experience and resources across strategic planning, mergers and acquisitions, business development, operational improvement, and capital allocation.',
    'We understand what it means to sit on both sides of a transaction. That perspective shapes how we work with founders, protect the legacy of the businesses we invest in, and approach future growth.',
  ],
  link: {
    label: 'Discuss an Investment Opportunity',
    path: '/contact/?type=private-investment#inquiry',
  },
};
