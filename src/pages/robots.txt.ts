import type { APIRoute } from 'astro';
import { deployment } from '../../site.config.mjs';

// Crawlers only read robots.txt at the root of a domain, so on the GitHub
// project URL this file has no effect and the noindex tag in Base.astro does the
// work. It must not disallow crawling, or that tag would never be seen.
export const GET: APIRoute = ({ site }) => {
  const lines = ['User-agent: *', 'Allow: /'];
  if (deployment.indexable) lines.push('', `Sitemap: ${new URL('sitemap-index.xml', site)}`);
  return new Response(`${lines.join('\n')}\n`);
};
