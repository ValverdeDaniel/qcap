// Where the site is served from. The live site is https://qcappartners.com,
// set as the custom domain in the repository's Settings > Pages.
//
// `indexable` lets search engines list the site: it removes the noindex tag and
// adds canonical URLs, a sitemap and structured data. Set it to false to ask
// search engines to leave the site out.
//
// SITE_TARGET=github builds the old GitHub project address, served under /qcap.

/** @typedef {{ origin: string, base: string, indexable: boolean }} Deployment */

/** @type {Record<'github' | 'domain', Deployment>} */
const targets = {
  github: {
    origin: 'https://valverdedaniel.github.io',
    base: '/qcap',
    indexable: false,
  },
  domain: {
    origin: 'https://qcappartners.com',
    base: '/',
    indexable: true,
  },
};

/** @type {'github' | 'domain'} */
const active = 'domain';

const requested = process.env.SITE_TARGET ?? active;

if (requested !== 'github' && requested !== 'domain') {
  throw new Error(`Unknown SITE_TARGET "${requested}". Use "github" or "domain".`);
}

export const deployment = targets[requested];
