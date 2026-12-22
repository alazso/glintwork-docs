import Link from 'next/link';
import { source } from '@/lib/source';
import { DocsLayout } from 'fumadocs-ui/layouts/docs';
import { MobileMenuFocus } from '@/components/mobile-menu-focus';
import { actionLinks, baseOptions } from '@/lib/layout.shared';
import { appName } from '@/lib/shared';

export default function Layout({ children }: LayoutProps<'/docs'>) {
  return (
    <DocsLayout
      tree={source.getPageTree()}
      {...baseOptions()}
      // The sidebar lists every text link above the page tree, so it takes the icon actions only.
      links={actionLinks}
      sidebar={{
        banner: (
          <Link
            href="/docs/changelog"
            className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5 rounded-lg border border-fd-border bg-gradient-to-br from-fd-primary/10 to-transparent px-3 py-2 transition-colors hover:border-fd-primary/40"
          >
            <span className="font-semibold text-fd-foreground">{appName} alpha</span>
            <span className="text-xs text-fd-muted-foreground">Changelog</span>
          </Link>
        ),
      }}
    >
      <MobileMenuFocus />
      {children}
    </DocsLayout>
  );
}
