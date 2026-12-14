// Where the site is served from. This is the only file to edit when moving to
// the custom domain; see "Moving to the custom domain" in README.md.
//
// SITE_TARGET=domain builds the custom-domain version without editing this file.

/** @typedef {{ origin: string, base: string, indexable: boolean }} Deployment */

/** @type {Record<'github' | 'domain', Deployment>} */
const targets = {
  github: {
    origin: 'https://valverdedaniel.github.io',
    base: '/qcap',
    indexable: false,
  },
  domain: {
    origin: 'https://www.qcappartners.com',
    base: '/',
    indexable: true,
  },
};

/** @type {'github' | 'domain'} */
const active = 'github';

const requested = process.env.SITE_TARGET ?? active;

if (requested !== 'github' && requested !== 'domain') {
  throw new Error(`Unknown SITE_TARGET "${requested}". Use "github" or "domain".`);
}

export const deployment = targets[requested];
