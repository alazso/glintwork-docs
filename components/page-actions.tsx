import { MarkdownCopyButton, ViewOptionsPopover } from 'fumadocs-ui/layouts/docs/page';

/** The copy button and the view options of one page. `markdownUrl` includes the base path. */
export function PageActions({
  markdownUrl,
  githubUrl,
  className = '',
}: {
  markdownUrl: string;
  githubUrl: string;
  className?: string;
}) {
  return (
    <div className={`flex shrink-0 flex-row flex-wrap items-center gap-2 ${className}`}>
      <MarkdownCopyButton markdownUrl={markdownUrl} />
      <ViewOptionsPopover markdownUrl={markdownUrl} githubUrl={githubUrl} />
    </div>
  );
}
