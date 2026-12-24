# Lumen

The Lumen homepage uses Vite, React, TypeScript and StyleX. Fonts and the dawn and dusk illustrations are served locally. No API keys or backend are needed.

Use the Node and pnpm versions in [mise.toml](./mise.toml). Run `pnpm install --frozen-lockfile` and `pnpm dev` for local development.

## Validation

```sh
pnpm check
pnpm test
pnpm build
pnpm exec playwright install chromium
pnpm exec playwright test
```

Set `CHROMIUM_PATH` to use an existing Chromium executable. The browser tests use the production build on port 4178. Deploy the contents of `dist/` at the domain root.

Verify download instructions against the [runtime README](https://github.com/lucid-softworks/lumen#install) when updating the samples.

## Installer

Vite copies [Bash](public/install.sh) and [PowerShell](public/install.ps1) installers to the root of the production build. Serve `/install.sh` and `/install.ps1` as static files before any SPA fallback, preferably with `Content-Type: text/plain`. The hero always copies the production URL.

When updating either installer, compare it with [Lumen's source](https://github.com/lucid-softworks/lumen/tree/main/scripts). Keep the usage comment pointed at lumenjs.org. Run `bash -n public/install.sh` and the browser tests after rebuilding.

## Cloudflare Pages

Connect the [GitHub repository](https://github.com/lucid-softworks/lumenjs.org) through Cloudflare Pages Git integration. Enable automatic production deployments for `main`. A merge or push to `main` triggers a build. Disable preview deployments to keep branch builds in GitHub Actions.

| Pages setting             | Value                  |
| ------------------------- | ---------------------- |
| Production branch         | `main`                 |
| Build command             | `pnpm run build:pages` |
| Build output              | `dist`                 |
| Root                      | Repository root        |
| `NODE_VERSION`            | `24.22.3`              |
| `PNPM_VERSION`            | `12.18.0`              |
| `SKIP_DEPENDENCY_INSTALL` | `true`                 |

The build command installs from the frozen lockfile, runs lint, formatting and unit tests, then compiles the site. GitHub Actions runs browser tests on pull requests. Add `lumenjs.org` as the Pages custom domain and point the proxied apex CNAME at the assigned Pages subdomain.

Only static files are published. Pages consumes [the headers file](public/_headers) and [redirects file](public/_redirects) to serve both installers as plain text and redirect `/install` to `/install.sh`. No Workers, Pages Functions or GitHub deployment secrets are required.

## Documentation

Edit the Markdown articles in [src/docs](src/docs). Register new topics in [catalog.ts](src/docs/catalog.ts) with a unique slug matching their filename. Use plain text for level-two headings so each section has a stable anchor. The catalog drives navigation and local search.

Vite prerenders the homepage and all catalog entries as HTML through `vite-prerender-plugin`. React hydrates the pages in the browser. Use `pnpm dev` while editing and `pnpm build` followed by `pnpm preview` to inspect the generated HTML and social metadata.

Add a 1200 × 630 PNG in `public/og/docs/` for every new slug. The first paragraph of each guide supplies its social description. The browser tests check the content, metadata and image dimensions without JavaScript.

## Blog

Write each post in Markdown under [src/blog](src/blog) and register it in [the blog catalog](src/blog/catalog.ts) in display order. Use a plain-text opening paragraph for the index and social description, and use plain-text level-two headings for the article navigation. Add a 1200 × 630 PNG to `public/og/blog/` using the same slug. The blog index uses `public/og/blog/index.png`.
