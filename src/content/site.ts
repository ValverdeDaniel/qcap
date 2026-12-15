import type { Link } from './types';

export const site = {
  name: 'Q Capital',
  descriptor: 'Valverde Family Office',
  location: 'Miami, Florida',
  email: 'info@qcappartners.com',
  president: 'Nicholas Valverde',
};

export const navigation: Link[] = [
  { label: 'Our Firm', path: '/about/' },
  { label: 'Private Investments', path: '/private-investments/' },
  { label: 'Real Estate', path: '/real-estate/' },
  { label: 'Leadership', path: '/leadership/' },
  { label: 'Contact', path: '/contact/' },
];

export const metrics = [
  { id: 'real-estate-value', value: '$500M+', label: 'Real Estate Owned and Managed' },
  { id: 'aggregate-exit-value', value: '$1B+', label: 'Aggregate Exit Value' },
];
