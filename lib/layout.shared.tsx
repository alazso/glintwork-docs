import type { BaseLayoutProps, LinkItemType } from 'fumadocs-ui/layouts/shared';
import { SiteTitle } from '@/components/brand';
import { DiscordIcon } from '@/components/nav-button';
import { discordUrl, modrinthUrl, pluginRepo } from './shared';

/** The primary navigation, as text links. */
export const primaryLinks: LinkItemType[] = [
  { text: 'Docs', url: '/docs', active: 'nested-url' },
  { text: 'Enchantments', url: '/docs/enchantments', active: 'none' },
  { text: 'Migrating', url: '/docs/migrating-from-crazyenchantments', active: 'none' },
  { text: 'Download', url: modrinthUrl, external: true },
];

/** The icon actions. A layout adds the GitHub action after these, from `githubUrl`. */
export const actionLinks: LinkItemType[] = [
  {
    type: 'icon',
    url: discordUrl,
    label: 'Discord',
    text: 'Discord',
    icon: <DiscordIcon />,
    external: true,
  },
];

export function baseOptions(): BaseLayoutProps {
  return {
    nav: {
      title: <SiteTitle />,
      transparentMode: 'top',
    },
    links: [...primaryLinks, ...actionLinks],
    githubUrl: pluginRepo,
  };
}
