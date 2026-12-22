import Link from 'next/link';
import { FullSearchTrigger } from 'fumadocs-ui/layouts/shared/slots/search-trigger';

const destinations = [
  { href: '/docs/getting-started', title: 'Getting started', text: 'Install the plugin and open the shop.' },
  {
    href: '/docs/migrating-from-crazyenchantments',
    title: 'Migrating',
    text: 'Move a server from CrazyEnchantments.',
  },
  { href: '/docs/enchantments', title: 'Enchantments', text: 'Every shipped enchantment.' },
  { href: '/docs', title: 'Documentation', text: 'The index of every page.' },
];

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 px-4 py-24 text-center">
      <p className="text-sm font-medium text-fd-muted-foreground">404</p>
      <h1 className="text-gradient text-4xl font-bold tracking-tight">Page not found</h1>
      <p className="max-w-md text-fd-muted-foreground">
        This page does not exist or has moved. Search the docs, or start from one of these pages.
      </p>
      <FullSearchTrigger hideIfDisabled className="mt-2 w-full max-w-sm" />
      <ul className="mt-2 grid w-full max-w-xl gap-3 text-left sm:grid-cols-2">
        {destinations.map((destination) => (
          <li key={destination.href}>
            <Link
              href={destination.href}
              className="block h-full rounded-lg border border-fd-border p-3 transition-colors hover:bg-fd-accent"
            >
              <span className="block text-sm font-medium">{destination.title}</span>
              <span className="mt-1 block text-sm text-fd-muted-foreground">{destination.text}</span>
            </Link>
          </li>
        ))}
      </ul>
      <Link href="/" className="text-sm text-fd-muted-foreground underline underline-offset-4 hover:text-fd-foreground">
        Home
      </Link>
    </main>
  );
}
