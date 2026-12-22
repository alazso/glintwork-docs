import { createGetUrl } from 'fumadocs-core/source';

export const appName = 'Glintwork';
export const description = 'Custom enchantments for Paper and Folia, with a book shop and enchantments written in YAML.';

/** The Next.js basePath. Fumadocs does not apply it to fetch URLs, Markdown URLs or llms.txt links. */
export const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
export const siteUrl = `https://alaz.so${basePath}`;

export const docsRoute = '/docs';
export const docsImageRoute = '/og/docs';

export const discordUrl = 'https://discord.gg/m3AKQfrMS5';
export const modrinthUrl = 'https://modrinth.com/plugin/glintwork';

/** The plugin repository. */
export const pluginRepo = 'https://github.com/alazso/Glintwork';

/** This site's repository, used for the edit links of each page. */
export const gitConfig = {
  user: 'alazso',
  repo: 'glintwork-docs',
  branch: 'main',
};

const getImageUrl = createGetUrl(docsImageRoute);

export function getPageImageUrl(page: { slugs: string[]; locale?: string }) {
  const segments = [...page.slugs, 'image.png'];

  return { segments, url: getImageUrl(segments, page.locale) };
}
