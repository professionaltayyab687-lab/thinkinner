import { Fragment, type ReactNode } from 'react';

import { parseBlocks } from '@/features/content/lib/markdown';

/**
 * A small, safe preview of the lesson markdown: headings, paragraphs, lists, bold and italic.
 * Text is rendered as React text, never as HTML. The consumer app renders the full markdown.
 */

function inline(text: string): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|_[^_]+_)/g);
  return parts.map((part, index) => {
    if (/^\*\*[^*]+\*\*$/.test(part)) return <strong key={index}>{part.slice(2, -2)}</strong>;
    if (/^(\*[^*]+\*|_[^_]+_)$/.test(part)) return <em key={index}>{part.slice(1, -1)}</em>;
    return <Fragment key={index}>{part}</Fragment>;
  });
}

export function MarkdownPreview({ markdown }: { markdown: string }) {
  const blocks = parseBlocks(markdown);
  if (blocks.length === 0) {
    return <p className="text-body-sm text-muted-foreground">Nothing to preview yet.</p>;
  }
  return (
    <div className="flex max-w-reading flex-col gap-4 text-body">
      {blocks.map((block, index) => {
        switch (block.kind) {
          case 'heading':
            if (block.level === 1) return <h2 key={index} className="text-h2 font-semibold">{inline(block.text)}</h2>;
            if (block.level === 2) return <h3 key={index} className="text-h3 font-semibold">{inline(block.text)}</h3>;
            return <h4 key={index} className="text-h4 font-semibold">{inline(block.text)}</h4>;
          case 'list': {
            const items = block.items.map((item, i) => <li key={i}>{inline(item)}</li>);
            return block.ordered ? (
              <ol key={index} className="list-decimal ps-6">{items}</ol>
            ) : (
              <ul key={index} className="list-disc ps-6">{items}</ul>
            );
          }
          case 'paragraph':
            return <p key={index}>{inline(block.text)}</p>;
        }
      })}
    </div>
  );
}
