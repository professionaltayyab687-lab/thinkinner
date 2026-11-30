import Markdown, { type Components } from 'react-markdown';

/** Lesson markdown mapped to design-system typography. Raw HTML is skipped, never rendered. */
const COMPONENTS: Components = {
  h1: ({ children }) => (
    <h2 className="mt-4 text-h2 font-semibold text-heading lg:text-h2-desktop">{children}</h2>
  ),
  h2: ({ children }) => (
    <h2 className="mt-4 text-h3 font-semibold text-heading lg:text-h3-desktop">{children}</h2>
  ),
  h3: ({ children }) => <h3 className="mt-2 text-h4 font-semibold text-heading">{children}</h3>,
  p: ({ children }) => <p className="text-body-lg lg:text-body-lg-desktop">{children}</p>,
  ul: ({ children }) => (
    <ul className="flex list-disc flex-col gap-2 ps-6 text-body-lg lg:text-body-lg-desktop">
      {children}
    </ul>
  ),
  ol: ({ children }) => (
    <ol className="flex list-decimal flex-col gap-2 ps-6 text-body-lg lg:text-body-lg-desktop">
      {children}
    </ol>
  ),
  em: ({ children }) => <em>{children}</em>,
  strong: ({ children }) => <strong className="font-semibold text-heading">{children}</strong>,
  blockquote: ({ children }) => (
    <blockquote className="border-s-4 border-border ps-4 text-muted-foreground">{children}</blockquote>
  ),
  a: ({ children, href }) => (
    <a
      href={href}
      className="font-semibold text-primary underline underline-offset-4"
      rel="noopener noreferrer"
    >
      {children}
    </a>
  ),
  // Lessons are text only for now; images would need alt text review first.
  img: () => null,
};

export function LessonBody({ markdown }: { markdown: string }) {
  return (
    <div className="flex flex-col gap-4">
      <Markdown components={COMPONENTS} skipHtml>
        {markdown}
      </Markdown>
    </div>
  );
}
