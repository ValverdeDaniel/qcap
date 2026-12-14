import type { Link, PageMeta, Prose } from './types';

export const meta: PageMeta = {
  title: 'Q Capital | Valverde Family Office',
  description:
    'A private family investment office focused on building enduring businesses, acquiring exceptional real estate, and creating long-term value across generations.',
};

export const hero = {
  heading: ['Entrepreneurial Roots.', 'Generational Capital.'],
  lead: 'A private family investment office focused on building enduring businesses, acquiring exceptional real estate, and creating long-term value across generations.',
  links: [
    { label: 'Our Firm', path: '/about/' },
    { label: 'Our Investments', path: '/#investments' },
  ] satisfies Link[],
};

export const perspective: Prose = {
  heading: 'A Long-Term Perspective',
  body: [
    'Our investment philosophy is rooted in the belief that exceptional businesses and assets are built through patience, disciplined execution, and alignment of interests.',
    'As a family office, Q Capital has the flexibility to pursue opportunities across market cycles, investment structures, and time horizons. We seek to partner with exceptional entrepreneurs, management teams, and operators who share our commitment to excellence and sustainable growth.',
  ],
};

export const platforms = {
  heading: 'Our Investment Platforms',
  items: [
    {
      id: 'private-investments',
      title: 'Private Investments',
      body: 'We invest in established and emerging businesses across insurance, payroll, technology, and healthcare services, leveraging our experience as entrepreneurs and operators to accelerate growth and strengthen competitive advantages.',
      link: { label: 'Learn More', path: '/private-investments/' },
    },
    {
      id: 'real-estate',
      title: 'Real Estate',
      body: 'We own and manage a diversified real estate portfolio exceeding $500 million, spanning luxury residential, commercial, retail, office, multifamily, and hospitality assets.',
      link: { label: 'Learn More', path: '/real-estate/' },
    },
  ],
} as const;

export const partner = {
  heading: 'Partner With Us',
  body: 'We welcome opportunities to connect with business owners, entrepreneurs, and investment partners who share our long-term perspective.',
  link: { label: 'Get in Touch', path: '/contact/#inquiry' },
};
