import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { deployment } from './site.config.mjs';

export default defineConfig({
  site: deployment.origin,
  base: deployment.base,
  outDir: process.env.SITE_TARGET === 'domain' ? './dist-domain' : './dist',
  trailingSlash: 'always',
  integrations: deployment.indexable ? [sitemap()] : [],
  devToolbar: { enabled: false },
  // Small font files would otherwise be inlined as data: URLs, which the content
  // security policy below blocks.
  vite: { build: { assetsInlineLimit: 0 } },
  security: {
    csp: {
      directives: [
        "default-src 'self'",
        "img-src 'self' data:",
        "font-src 'self'",
        "connect-src 'self'",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self' mailto:",
      ],
    },
  },
});
