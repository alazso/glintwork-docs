import { llms, loader } from 'fumadocs-core/source';
import { lucideIconsPlugin } from 'fumadocs-core/source/lucide-icons';
import { basePath, docsRoute, siteUrl } from './shared';
import { defineDocs } from 'fumadocs-mdx/macro';
import { metaSchema, pageSchema } from 'fumadocs-core/source/schema';

const docs = defineDocs({
  dir: 'content/docs',
  docs: {
    // Each page entry holds body, toc and structuredData as values, with no load() to await.
    async: false,
    schema: pageSchema,
    postprocess: {
      includeProcessedMarkdown: true,
    },
  },
  meta: {
    schema: metaSchema,
  },
});

export const source = loader({
  baseUrl: docsRoute,
  source: docs.toFumadocsSource(),
  plugins: [lucideIconsPlugin()],
});

/** Markdown links to docs pages are written without the site, so a reader outside the site cannot follow them. */
function absoluteLinks(markdown: string): string {
  return markdown.replaceAll(`](${docsRoute}`, `](${siteUrl}${docsRoute}`);
}

export const docsLlms = llms(source, {
  renderUrl: (item) => `${basePath}${item.url}`,
  renderPage: async (page) => `# ${page.data.title} (${siteUrl}${page.url})

${absoluteLinks(await page.data.getText('processed'))}`,
});
