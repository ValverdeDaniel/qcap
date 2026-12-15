# Q Capital website

The public website for Q Capital, built with [Astro](https://astro.build) as a static site and hosted on GitHub Pages.

## Development

Requires Node 22.12 or later.

```sh
npm install
npm run dev        # http://localhost:4321/
```

| Command           | What it does                                                                         |
| ----------------- | ------------------------------------------------------------------------------------ |
| `npm run build`   | Builds the site into `dist/`                                                         |
| `npm run preview` | Serves the built site locally                                                        |
| `npm run check`   | Type checks the project                                                              |
| `npm test`        | Runs the unit tests                                                                  |
| `npm run test:e2e` | Builds the site and tests it in Chrome. Stop `npm run preview` before running this. |

## Editing the site

- **Copy:** every page's text is in `src/content/`, one file per page. The name, location, email address, navigation and headline figures are in `src/content/site.ts`.
- **Portrait:** the Leadership and Contact pages use `profile.jpg` in the project root. Replace that file to change the picture.
- **Colors and type:** `src/styles/global.css`.
- **Line artwork:** the drawings are code, in `src/components/art/`. They show generic scenes, not real properties.
- **Links:** pass internal paths through `href()` from `src/lib/href.ts`, so they follow the base path set in `site.config.mjs`.

## Contact form

GitHub Pages can't process form submissions. The form checks the visitor's answers, then opens a pre-written email in their own mail app. The site itself sends and stores nothing. The field rules are in `src/lib/inquiry.ts`.

## Deploying

`.github/workflows/deploy.yml` type checks, tests, builds and publishes the site on every push to `main`. The live site is <https://qcappartners.com>.

## Domain

The custom domain is set in the repository's **Settings > Pages**, and `site.config.mjs` builds the site for it. The DNS records are managed in the Microsoft 365 admin center:

| Name  | Type  | Value                                                                  |
| ----- | ----- | ---------------------------------------------------------------------- |
| `@`   | A     | `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153` |
| `www` | CNAME | `valverdedaniel.github.io`                                             |

GitHub redirects `www.qcappartners.com` and the old `valverdedaniel.github.io/qcap/` address to `qcappartners.com`. Leave the Microsoft 365 email records (MX, SPF and the others) as they are.

Search engines may list the site. To ask them not to, set `indexable` to `false` in `site.config.mjs` and push.
