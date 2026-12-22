# Glintwork docs

The server owner documentation for [Glintwork](https://github.com/alazso/Glintwork), a custom-enchantment plugin
for Paper and Folia, served at https://alaz.so/glintwork/docs. Built with Next.js and Fumadocs.

## Local development

Requires Node.js 24 and npm.

```bash
npm ci
```

```bash
npm run dev
```

The site runs at http://localhost:3000/glintwork, with the docs at http://localhost:3000/glintwork/docs.

| Command | What it does |
| --- | --- |
| `npm run build` | Production build into `.next/standalone` |
| `npm run types:check` | Generates the route types, then runs `tsc` |
| `npm run links:check` | Checks every internal link and heading link of the built site |
| `npm run enchantments:generate` | Writes the enchantment list from a Glintwork checkout |
| `npm run enchantments:check` | Fails when the enchantment list differs from the Glintwork checkout |
| `npm start` | Serves a production build |

## Content

Pages are MDX files in `content/docs`. The sidebar order comes from `meta.json` in each folder. Every page needs a
`title` and a `description` in its front matter: they are the page heading, the search entry, the OG image and the
description in search results.

Pages describe Glintwork as it is on `main` of the plugin repository, for server owners: real command, permission,
config key and file names. A behaviour change in the plugin ships with the matching change here.

Besides Markdown, MDX pages can use `Callout`, `Cards` and `Card`, `Steps` and `Step`, and `Tabs` and `Tab`
without an import.

### The enchantment list

`content/docs/enchantments/index.mdx` is generated. Do not edit it by hand. `scripts/generate-enchantments.mjs`
reads `src/main/resources/enchantments/*.yml`, `lang/en.yml`, `groups.yml` and `categories.yml` of a Glintwork
checkout and writes one table row per enchantment. The checkout is `../Glintwork` unless `--source` or the
`GLINTWORK_DIR` environment variable names another.

```bash
npm run enchantments:generate -- --source ../Glintwork
```

Run it after a change to a definition file, or to an `enchant`, `group` or `category` entry of `lang/en.yml`, and
commit the result.

## Base path

The site is served under `/glintwork` (`basePath` in `next.config.mjs`, exposed as `NEXT_PUBLIC_BASE_PATH`).
Next.js adds it to links and rewrites; the code adds it to the search endpoint (`app/layout.tsx`), the Markdown URL
of each page (`app/docs/[[...slug]]/page.tsx`), the links in `llms.txt` and `llms-full.txt` (`lib/source.ts`) and
the Markdown negotiation in `proxy.ts`. Content links are written without it (`/docs/commands`).

Each page is also served as Markdown at `/glintwork/docs/<page>.md`, and to clients that send
`Accept: text/markdown`. The whole site is at `/glintwork/llms.txt` and `/glintwork/llms-full.txt`.

## Deployment

`.github/workflows/deploy.yml` builds the Docker image and pushes it to `ghcr.io/alazso/glintwork-docs` with the
tags `latest` and `sha-<short sha>`, on every push to `main` and on demand (`workflow_dispatch`). The image is a
Next.js standalone server on `node:24.22.1-alpine`, listening on port 3000 as the `node` user.

The reverse proxy for `alaz.so` forwards `/glintwork` and everything under it to the container without stripping
the prefix. `robots.txt` belongs to the origin root, which lists `https://alaz.so/glintwork/sitemap.xml`.
