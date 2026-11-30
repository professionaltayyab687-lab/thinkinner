import { Fragment, type ReactNode } from 'react';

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

type Block =
  | { kind: 'heading'; level: 1 | 2 | 3; text: string }
  | { kind: 'list'; ordered: boolean; items: string[] }
  | { kind: 'paragraph'; text: string };

export function parseBlocks(markdown: string): Block[] {
  const blocks: Block[] = [];
  let paragraph: string[] = [];
  let list: { ordered: boolean; items: string[] } | null = null;

  const flush = () => {
    if (paragraph.length > 0) blocks.push({ kind: 'paragraph', text: paragraph.join(' ') });
    if (list) blocks.push({ kind: 'list', ...list });
    paragraph = [];
    list = null;
  };

  for (const raw of markdown.split(/\r?\n/)) {
    const line = raw.trim();
    const heading = /^(#{1,3})\s+(.*)$/.exec(line);
    const bullet = /^[-*]\s+(.*)$/.exec(line);
    const numbered = /^\d+[.)]\s+(.*)$/.exec(line);
    if (line === '') {
      flush();
    } else if (heading?.[1] && heading[2] !== undefined) {
      flush();
      const level = Math.min(heading[1].length, 3);
      blocks.push({ kind: 'heading', level: level === 1 ? 1 : level === 2 ? 2 : 3, text: heading[2] });
    } else if (bullet?.[1] !== undefined || numbered?.[1] !== undefined) {
      const ordered = numbered !== null;
      const item = bullet?.[1] ?? numbered?.[1] ?? '';
      if (paragraph.length > 0 || (list && list.ordered !== ordered)) flush();
      list ??= { ordered, items: [] };
      list.items.push(item);
    } else {
      if (list) flush();
      paragraph.push(line);
    }
  }
  flush();
  return blocks;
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
