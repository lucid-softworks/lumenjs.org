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

Vite copies [the installer](public/install.sh) to the root of the production build. Serve `/install.sh` as a static file before any SPA fallback, preferably with `Content-Type: text/plain`. The hero always copies the production URL.

When updating the installer, compare it with [Lumen's source](https://github.com/lucid-softworks/lumen/blob/main/scripts/install.sh). Keep the usage comment pointed at lumenjs.org. Run `bash -n public/install.sh` and the browser tests after rebuilding.

## Cloudflare Pages

Use `main` for production and publish only `dist/`. Run `pnpm install --frozen-lockfile` and `pnpm build` with the versions in [mise.toml](./mise.toml). The site uses static Pages hosting without Workers or Pages Functions. Pages consumes [the headers file](public/_headers) and [redirects file](public/_redirects) to serve the installer as plain text and redirect `/install` to `/install.sh`.
