/**
 * Site-wide settings. Every company detail here is a PLACEHOLDER until the owner provides the real
 * value: no address, phone number, certification, customer or partner is invented.
 * SITE_URL and FORM_ENDPOINT come from the environment at build time (see docs/DEPLOYMENT.md).
 */
export const SITE = {
  brand: 'AISecurities-Tech', // brand name
  tagline: 'We make enterprise cybersecurity simple, visible and manageable.',
  url: (process.env.SITE_URL || '').replace(/\/$/, ''), // empty = canonical URLs left out
  sitemapUrl: (process.env.SITE_URL || 'https://www.example.com').replace(/\/$/, ''),
  formEndpoint: process.env.FORM_ENDPOINT || '', // empty = forms show a "not connected yet" message
  email: 'hello@example.com', // placeholder
  salesEmail: 'sales@example.com', // placeholder
  securityEmail: 'security@example.com', // placeholder
  phone: '', // not provided: hidden
  address: '', // not provided: hidden
  social: [
    { label: 'LinkedIn', short: 'in', href: '' },
    { label: 'X', short: 'X', href: '' },
    { label: 'GitHub', short: 'GH', href: '' },
    { label: 'YouTube', short: 'YT', href: '' },
  ],
  portalUrl: (process.env.PORTAL_URL || '').replace(/\/$/, ''), // customer portal origin; empty = login page says it is not connected yet
};

/** Feature status. Every feature on the site carries one. */
export const A = 'available';
export const I = 'integration';
export const P = 'planned';
export const STATUS = {
  available: { label: 'Available', text: 'Built and available in the platform today.' },
  integration: { label: 'Integration', text: 'Works by connecting or importing from a third-party tool or provider.' },
  planned: { label: 'Planned', text: 'On the roadmap and under development. Not yet available.' },
};
