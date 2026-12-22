import { source } from '@/lib/source';
import { DocsBody, DocsDescription, DocsPage, DocsTitle } from 'fumadocs-ui/layouts/docs/page';
import { notFound } from 'next/navigation';
import { getMDXComponents } from '@/components/mdx';
import { PageActions } from '@/components/page-actions';
import type { Metadata } from 'next';
import { createRelativeLink } from 'fumadocs-ui/mdx';
import { basePath, getPageImageUrl, gitConfig } from '@/lib/shared';

export default async function Page(props: PageProps<'/docs/[[...slug]]'>) {
  const params = await props.params;
  const page = source.getPage(params.slug);
  if (!page) notFound();

  const MDX = page.data.body;
  const markdownUrl = `${basePath}${page.url}.md`;
  const githubUrl = `https://github.com/${gitConfig.user}/${gitConfig.repo}/blob/${gitConfig.branch}/content/docs/${encodeURI(page.path)}`;
  // The table of contents column exists from the xl breakpoint, on a page with headings that is not full width.
  const actionsInToc = !page.data.full && page.data.toc.length > 0;

  return (
    <DocsPage
      toc={page.data.toc}
      full={page.data.full}
      tableOfContent={
        actionsInToc
          ? { header: <PageActions markdownUrl={markdownUrl} githubUrl={githubUrl} className="mb-4" /> }
          : undefined
      }
    >
      <div className="flex flex-row flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <DocsTitle className="min-w-0">{page.data.title}</DocsTitle>
        <PageActions
          markdownUrl={markdownUrl}
          githubUrl={githubUrl}
          className={actionsInToc ? 'xl:hidden' : ''}
        />
      </div>
      <DocsDescription className="mb-2">{page.data.description}</DocsDescription>
      <DocsBody>
        <MDX
          components={getMDXComponents({
            // Resolves relative file links between docs pages.
            a: createRelativeLink(source, page),
          })}
        />
      </DocsBody>
    </DocsPage>
  );
}

export async function generateStaticParams() {
  return source.generateParams();
}

export async function generateMetadata(props: PageProps<'/docs/[[...slug]]'>): Promise<Metadata> {
  const params = await props.params;
  const page = source.getPage(params.slug);
  if (!page) notFound();

  return {
    title: page.data.title,
    description: page.data.description,
    alternates: { canonical: page.url },
    openGraph: {
      images: getPageImageUrl(page).url,
    },
  };
}
