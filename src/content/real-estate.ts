import type { Entry, ListSection, PageMeta } from './types';

export type AssetClass = 'residential' | 'office' | 'retail' | 'multifamily' | 'hospitality';

export const meta: PageMeta = {
  title: 'Real Estate | Q Capital',
  description:
    'Q Capital owns and manages a diversified portfolio of real estate assets valued in excess of $500 million across residential, commercial, and hospitality sectors.',
};

export const hero = {
  heading: ['Enduring Assets.', 'Disciplined Ownership.'],
  lead: 'Real estate represents a cornerstone of the Valverde family’s investment strategy.',
};

export const intro = [
  'Q Capital owns and manages a diversified portfolio of real estate assets valued in excess of $500 million across residential, commercial, and hospitality sectors.',
  'Our investment approach combines disciplined underwriting, active asset management, and a long-term ownership perspective. We seek opportunities where thoughtful capital allocation, operational improvements, and strategic positioning can enhance both income generation and asset value.',
];

export const portfolio: { heading: string; items: (Entry & { id: AssetClass })[] } = {
  heading: 'Our Real Estate Portfolio',
  items: [
    {
      id: 'residential',
      title: 'Luxury Residential',
      body: [
        'We invest in high-end residential properties in desirable and supply-constrained markets, with an emphasis on exceptional locations, architectural quality, and long-term appreciation.',
        'Our strategy includes the acquisition, development, renovation, and repositioning of distinctive residential assets.',
      ],
    },
    {
      id: 'office',
      title: 'Commercial & Office',
      body: [
        'We invest in commercial and office properties with attractive underlying fundamentals and opportunities to enhance value through leasing, capital improvements, and active management.',
        'We place particular emphasis on location, tenant quality, replacement costs, and the adaptability of each asset.',
      ],
    },
    {
      id: 'retail',
      title: 'Retail',
      body: [
        'Our retail investments focus on well-positioned properties that benefit from strong demographics, accessibility, and sustained consumer demand.',
        'We seek assets with durable tenancy and opportunities to enhance performance through strategic leasing and property improvements.',
      ],
    },
    {
      id: 'multifamily',
      title: 'Multifamily Residential',
      body: [
        'We invest in multifamily communities supported by favorable demographic trends, sustained housing demand, and attractive long-term fundamentals.',
        'Our approach emphasizes operational efficiency, resident experience, and targeted capital improvements that enhance the quality and performance of each property.',
      ],
    },
    {
      id: 'hospitality',
      title: 'Hospitality',
      body: [
        'Our hospitality investments include hotel assets and distinctive accommodations in established and emerging destinations.',
        'We focus on properties where location, guest experience, design, and operational execution can create a differentiated market position.',
      ],
    },
  ],
};

export const strategy: ListSection = {
  heading: 'Our Real Estate Strategy',
  intro: 'We evaluate opportunities across a range of investment profiles.',
  items: [
    'Stabilized, income-producing assets',
    'Value-add acquisitions',
    'Ground-up development',
    'Redevelopment and adaptive reuse',
    'Opportunistic and special situations',
    'Joint ventures with experienced operators',
  ],
};

export const ownership = {
  heading: 'An Active Approach to Ownership',
  body: [
    'We believe that real estate performance is driven as much by ownership and execution as it is by acquisition.',
    'Our hands-on approach to asset management allows us to continually evaluate opportunities to improve operations, enhance properties, optimize capital structures, and maximize long-term value.',
  ],
  link: { label: 'Submit a Real Estate Opportunity', path: '/contact/?type=real-estate#inquiry' },
};
