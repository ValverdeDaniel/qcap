# Q Capital website

The public website for Q Capital, built with [Astro](https://astro.build) as a static site and hosted on GitHub Pages.

## Development

Requires Node 22.12 or later.

```sh
npm install
npm run dev        # http://localhost:4321/qcap/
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
- **Links:** pass internal paths through `href()` from `src/lib/href.ts`, so they work under `/qcap` and on a custom domain.

## Contact form

GitHub Pages can't process form submissions. The form checks the visitor's answers, then opens a pre-written email in their own mail app. The site itself sends and stores nothing. The field rules are in `src/lib/inquiry.ts`.

## Deploying

`.github/workflows/deploy.yml` type checks, tests, builds and publishes the site on every push to `main`. To switch it on, open the repository's **Settings > Pages** and set **Source** to **GitHub Actions**. The site is then public at <https://valverdedaniel.github.io/qcap/>.

On that address every page carries a `noindex` tag, which asks search engines not to list it. This does not make the site private.

## Moving to the custom domain

1. In `site.config.mjs`, change `active` to `'domain'`. This serves the site from the root path, removes `noindex`, and adds canonical URLs, a sitemap and structured data.
2. Push to `main`.
3. In **Settings > Pages**, enter `www.qcappartners.com` as the custom domain.
4. At the DNS provider, point a `CNAME` record for `www` to `valverdedaniel.github.io`.
5. Once the certificate is ready, turn on **Enforce HTTPS**.

To preview that version first, run the build with `SITE_TARGET=domain`. It goes into `dist-domain/`.
