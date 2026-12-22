import Link from 'next/link';
import { GlintworkMark } from '@/components/brand';
import { appName, discordUrl, modrinthUrl, pluginRepo } from '@/lib/shared';

const footerLinks: { label: string; href: string }[] = [
  { label: 'GitHub', href: pluginRepo },
  { label: 'Modrinth', href: modrinthUrl },
  { label: 'Discord', href: discordUrl },
  { label: 'alaz.so', href: 'https://alaz.so' },
];

const features: { title: string; href: string; summary: string }[] = [
  {
    title: 'Books and dust',
    href: '/docs/shop/books',
    summary: 'Players buy a random book by rarity and raise its odds with dust.',
  },
  {
    title: 'Scrolls',
    href: '/docs/shop/scrolls',
    summary: 'White scrolls protect an item, black scrolls take an enchantment off, transmog scrolls sort the lore.',
  },
  {
    title: 'Crystals',
    href: '/docs/shop/crystals',
    summary: 'Slot crystals add an enchantment slot. Protection crystals keep gear on death.',
  },
  {
    title: 'Blacksmith',
    href: '/docs/shop/blacksmith',
    summary: 'Combine books or merge gear, with a preview of the result and its cost.',
  },
  {
    title: 'Tinkerer',
    href: '/docs/shop/tinkerer',
    summary: 'Trade in unwanted books and enchanted gear for the rewards you set.',
  },
  {
    title: 'Your own enchantments',
    href: '/docs/writing-enchantments',
    summary: 'One YAML file per enchantment: triggers, conditions and effects, checked on reload.',
  },
];

const snippet = `# A hit may poison the victim for 5 seconds.
config-version: 1
max-level: 3
groups: [sword]
categories: [common, rare, legendary]
triggers:
  - trigger: melee_hit
    chance: {base: 10, per-level: 5}
    effects:
      - {type: potion, potion: poison, duration: 5s, level: {base: 2, per-level: 1}}`;

export default function HomePage() {
  return (
    <main className="flex flex-1 flex-col">
      <section className="mx-auto flex max-w-4xl flex-col items-center px-4 py-20 text-center">
        <GlintworkMark size={64} />
        <div className="mt-6 mb-5 flex flex-wrap items-center justify-center gap-2 text-xs font-medium text-fd-muted-foreground">
          <span className="rounded-full border border-fd-border px-3 py-1">Paper / Folia 26.1.2+</span>
          <span className="rounded-full border border-fd-border px-3 py-1">Java 25</span>
          <span className="rounded-full border border-fd-border px-3 py-1">No required plugins</span>
          <Link
            href="/docs/changelog"
            className="rounded-full border border-fd-primary/40 px-3 py-1 text-fd-primary transition-colors hover:bg-fd-primary/10"
          >
            Alpha: changelog
          </Link>
        </div>

        <h1 className="text-gradient text-5xl font-bold tracking-tight sm:text-6xl">{appName}</h1>
        <p className="mt-4 text-lg font-medium text-fd-foreground sm:text-xl">
          Custom enchantments for Paper and Folia, with a book shop and enchantments you write in YAML.
        </p>
        <p className="mt-3 max-w-2xl text-fd-muted-foreground">
          Glintwork ships more than a hundred enchantments for combat, mining, farming and movement. It reads the
          books and items of CrazyEnchantments in place, imports the settings a server edited, and explains
          why an enchantment did or did not act with one command.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/docs/getting-started"
            className="rounded-lg bg-fd-primary px-5 py-2.5 text-sm font-semibold text-fd-primary-foreground transition-opacity hover:opacity-90"
          >
            Get Started
          </Link>
          <Link
            href="/docs"
            className="rounded-lg border border-fd-border px-5 py-2.5 text-sm font-semibold text-fd-foreground transition-colors hover:bg-fd-accent"
          >
            Documentation
          </Link>
        </div>
        <p className="mt-4 text-sm text-fd-muted-foreground">
          Coming from CrazyEnchantments?{' '}
          <Link
            href="/docs/migrating-from-crazyenchantments"
            className="font-medium text-fd-primary underline-offset-4 hover:underline"
          >
            Read the migration guide
          </Link>
        </p>
      </section>

      <section className="mx-auto w-full max-w-3xl px-4">
        <div className="overflow-hidden rounded-xl border border-fd-border bg-fd-card shadow-sm">
          <div className="flex items-center gap-1.5 border-b border-fd-border px-4 py-2.5">
            <span className="size-3 rounded-full bg-[#8b5cf6]/80" />
            <span className="size-3 rounded-full bg-[#a78bfa]/80" />
            <span className="size-3 rounded-full bg-[#22d3ee]/80" />
            <span className="ml-2 text-xs text-fd-muted-foreground">plugins/Glintwork/enchantments/viper.yml</span>
          </div>
          <pre
            // A scroll container takes the focus so that the keyboard can scroll it.
            tabIndex={0}
            role="group"
            aria-label="Code: plugins/Glintwork/enchantments/viper.yml"
            className="overflow-x-auto p-4 text-sm leading-relaxed focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-fd-ring"
          >
            <code className="text-fd-foreground">{snippet}</code>
          </pre>
        </div>
      </section>

      <section className="mx-auto w-full max-w-5xl px-4 py-20">
        <h2 className="text-center text-2xl font-bold tracking-tight text-fd-foreground">
          A shop, a guide and the tools around them
        </h2>
        <p className="mx-auto mt-2 max-w-2xl text-center text-fd-muted-foreground">
          Prices, slot limits, cooldowns and conflicts are yours to set, and every message is translatable.
        </p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <Link
              key={feature.href}
              href={feature.href}
              className="rounded-xl border border-fd-border bg-fd-card p-5 transition-colors hover:border-fd-primary/40"
            >
              <h3 className="text-base font-semibold text-fd-foreground">{feature.title}</h3>
              <p className="mt-2 text-sm text-fd-muted-foreground">{feature.summary}</p>
            </Link>
          ))}
        </div>
      </section>

      <footer className="mt-auto border-t border-fd-border">
        <div className="mx-auto flex w-full max-w-5xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-fd-muted-foreground sm:flex-row">
          <p>{appName}, MIT licensed.</p>
          <nav aria-label="Footer">
            <ul className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
              {footerLinks.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noreferrer"
                    className="transition-colors hover:text-fd-foreground"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </footer>
    </main>
  );
}
