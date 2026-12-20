import React from 'react';
import { AlertTriangle, BookOpenCheck } from 'lucide-react';
import { SOURCE_TAG_REGEX, UNVERIFIED_TAG_REGEX } from '../utils/sourceTags.ts';

interface MarkdownLessonViewerProps {
  markdown: string;
  onlyHighlightUnverified?: boolean;
}

interface UnverifiedCounter {
  count: number;
}

function renderInlineFormatting(
  text: string,
  keyPrefix: string,
  unverifiedCounter: UnverifiedCounter
): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;

  // Match source tags, bold (**...**), inline code (`...`), and italic (*...*)
  const tokenRegex = new RegExp(
    `(${SOURCE_TAG_REGEX.source})|\\*\\*([^*]+)\\*\\*|\`([^\`]+)\`|\\*([^*]+)\\*`,
    'gi'
  );

  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    const fullMatch = match[0];
    const sourceTag = match[1];
    const boldText = match[2];
    const codeText = match[3];
    const italicText = match[4];

    if (sourceTag) {
      if (UNVERIFIED_TAG_REGEX.test(sourceTag)) {
        const currentIdx = unverifiedCounter.count;
        unverifiedCounter.count += 1;
        nodes.push(
          <span
            key={`${keyPrefix}-ut-${idx}`}
            id={`unverified-tag-${currentIdx}`}
            className="inline-flex items-center gap-1 align-baseline font-mono text-[11px] font-medium text-amber-800 bg-amber-50 border border-amber-200/90 rounded px-1.5 py-0.5 ml-1"
          >
            <AlertTriangle className="w-3 h-3 shrink-0" />
            <span>{sourceTag.slice(1, -1)}</span>
          </span>
        );
      } else {
        nodes.push(
          <span
            key={`${keyPrefix}-vt-${idx}`}
            className="inline-flex items-center gap-1 align-baseline font-mono text-[11px] text-teal-800 bg-teal-50/80 border border-teal-200/70 rounded px-1.5 py-0.5 ml-1"
          >
            <BookOpenCheck className="w-3 h-3 shrink-0 opacity-80" />
            <span>{sourceTag.slice(1, -1)}</span>
          </span>
        );
      }
    } else if (boldText !== undefined) {
      nodes.push(
        <strong key={`${keyPrefix}-b-${idx}`} className="font-semibold text-slate-900">
          {renderInlineFormatting(boldText, `${keyPrefix}-b-${idx}`, unverifiedCounter)}
        </strong>
      );
    } else if (codeText !== undefined) {
      nodes.push(
        <code
          key={`${keyPrefix}-c-${idx}`}
          className="font-mono text-[12px] bg-slate-100 text-slate-800 px-1 py-0.5 rounded"
        >
          {codeText}
        </code>
      );
    } else if (italicText !== undefined) {
      nodes.push(
        <em key={`${keyPrefix}-i-${idx}`} className="italic text-slate-700">
          {renderInlineFormatting(italicText, `${keyPrefix}-i-${idx}`, unverifiedCounter)}
        </em>
      );
    } else {
      nodes.push(fullMatch);
    }

    lastIndex = match.index + fullMatch.length;
    idx += 1;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

function isSafeImageUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (
    trimmed.startsWith('/src/assets/') ||
    trimmed.startsWith('./src/assets/') ||
    trimmed.startsWith('/assets/') ||
    trimmed.startsWith('./assets/') ||
    trimmed.startsWith('/SliceGen1/assets/')
  ) {
    return true;
  }
  if (trimmed.startsWith('data:image/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function isTableSeparator(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed.includes('|')) return false;
  return /^\|?[\s:|-]+\|[\s:|-]*$/.test(trimmed);
}

function splitTableRow(line: string): string[] {
  const trimmed = line.trim().replace(/^\|/, '').replace(/\|$/, '');
  return trimmed.split('|').map((cell) => cell.trim());
}

export function MarkdownLessonViewer({
  markdown,
  onlyHighlightUnverified = false,
}: MarkdownLessonViewerProps) {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const elements: React.ReactNode[] = [];
  const unverifiedCounter: UnverifiedCounter = { count: 0 };

  let i = 0;
  let blockKey = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    // Horizontal rule
    if (/^---+$/.test(trimmed)) {
      elements.push(<hr key={`hr-${blockKey++}`} className="my-5 border-slate-200" />);
      i += 1;
      continue;
    }

    // Standalone Markdown illustration figure: ![caption](url)
    const imgMatch = trimmed.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
    if (imgMatch) {
      const altText = imgMatch[1].trim();
      const rawUrl = imgMatch[2].trim();
      if (isSafeImageUrl(rawUrl)) {
        elements.push(
          <figure
            key={`fig-${blockKey++}`}
            className="my-4 rounded-lg border border-slate-200 bg-slate-50/50 overflow-hidden"
          >
            <img
              src={rawUrl}
              alt={altText || 'Ảnh minh họa bài giảng'}
              referrerPolicy="no-referrer"
              className="w-full max-h-[340px] object-cover block"
            />
            {altText && (
              <figcaption className="px-3.5 py-2 text-xs text-slate-600 border-t border-slate-200/80 bg-white">
                {renderInlineFormatting(altText, `fig-${blockKey}`, unverifiedCounter)}
              </figcaption>
            )}
          </figure>
        );
      }
      i += 1;
      continue;
    }

    // Headings
    const headingMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const content = headingMatch[2];
      const hasUnverified = /Chưa rõ nguồn/i.test(content);
      const dimmed = onlyHighlightUnverified && !hasUnverified;

      if (level === 1) {
        elements.push(
          <h1
            key={`h1-${blockKey++}`}
            className="font-serif text-2xl sm:text-[26px] font-bold text-slate-900 tracking-tight mb-3 pb-3 border-b border-slate-200 text-balance"
          >
            {renderInlineFormatting(content, `h1-${blockKey}`, unverifiedCounter)}
          </h1>
        );
      } else if (level === 2) {
        elements.push(
          <h2
            key={`h2-${blockKey++}`}
            className={`font-serif text-lg font-bold text-teal-900 mt-7 mb-3 pb-1.5 border-b border-slate-200/90 ${
              dimmed ? 'opacity-45' : ''
            }`}
          >
            {renderInlineFormatting(content, `h2-${blockKey}`, unverifiedCounter)}
          </h2>
        );
      } else if (level === 3) {
        elements.push(
          <h3
            key={`h3-${blockKey++}`}
            className={`text-[15px] font-semibold text-slate-900 mt-5 mb-2 ${
              dimmed ? 'opacity-45' : ''
            }`}
          >
            {renderInlineFormatting(content, `h3-${blockKey}`, unverifiedCounter)}
          </h3>
        );
      } else {
        elements.push(
          <h4
            key={`h4-${blockKey++}`}
            className={`text-sm font-semibold text-slate-800 mt-4 mb-1.5 ${
              dimmed ? 'opacity-45' : ''
            }`}
          >
            {renderInlineFormatting(content, `h4-${blockKey}`, unverifiedCounter)}
          </h4>
        );
      }
      i += 1;
      continue;
    }

    // Markdown table
    if (trimmed.includes('|') && i + 1 < lines.length && isTableSeparator(lines[i + 1])) {
      const headers = splitTableRow(trimmed);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().includes('|') && lines[i].trim().length > 0) {
        rows.push(splitTableRow(lines[i]));
        i += 1;
      }

      elements.push(
        <div key={`tbl-${blockKey++}`} className="my-3.5 overflow-x-auto rounded-md border border-slate-200">
          <table className="w-full border-collapse text-left text-[13.5px] leading-relaxed">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                {headers.map((h, hIdx) => (
                  <th
                    key={`th-${hIdx}`}
                    className="px-3.5 py-2.5 font-semibold text-slate-900 border-r last:border-r-0 border-slate-200 align-top w-1/2"
                  >
                    {renderInlineFormatting(h, `th-${blockKey}-${hIdx}`, unverifiedCounter)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, rIdx) => {
                const rowHasUnverified = row.some((c) => /Chưa rõ nguồn/i.test(c));
                return (
                  <tr
                    key={`tr-${rIdx}`}
                    className={`border-b last:border-b-0 border-slate-200 ${
                      onlyHighlightUnverified && rowHasUnverified
                        ? 'bg-amber-50/40'
                        : onlyHighlightUnverified
                          ? 'opacity-40'
                          : 'bg-white'
                    }`}
                  >
                    {headers.map((_, cIdx) => (
                      <td
                        key={`td-${cIdx}`}
                        className="px-3.5 py-2.5 text-slate-700 border-r last:border-r-0 border-slate-200 align-top"
                      >
                        {renderInlineFormatting(
                          row[cIdx] ?? '',
                          `td-${blockKey}-${rIdx}-${cIdx}`,
                          unverifiedCounter
                        )}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    // Bullet list
    if (/^[-*+]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*[-*+]\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*[-*+]\s+/, '').trim());
        i += 1;
      }
      elements.push(
        <ul key={`ul-${blockKey++}`} className="my-2 pl-5 list-disc space-y-1.5 text-[14px] leading-relaxed text-slate-700">
          {items.map((item, idx) => {
            const hasUnverified = /Chưa rõ nguồn/i.test(item);
            return (
              <li
                key={`li-${idx}`}
                className={
                  onlyHighlightUnverified && !hasUnverified
                    ? 'opacity-35'
                    : onlyHighlightUnverified && hasUnverified
                      ? 'bg-amber-50/50 rounded px-1 -mx-1'
                      : ''
                }
              >
                {renderInlineFormatting(item, `ul-${blockKey}-${idx}`, unverifiedCounter)}
              </li>
            );
          })}
        </ul>
      );
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*\d+\.\s+/, '').trim());
        i += 1;
      }
      elements.push(
        <ol
          key={`ol-${blockKey++}`}
          className="my-2.5 pl-5 list-decimal space-y-2 text-[14px] leading-relaxed text-slate-700"
        >
          {items.map((item, idx) => {
            const hasUnverified = /Chưa rõ nguồn/i.test(item);
            return (
              <li
                key={`oli-${idx}`}
                className={
                  onlyHighlightUnverified && !hasUnverified
                    ? 'opacity-35'
                    : onlyHighlightUnverified && hasUnverified
                      ? 'bg-amber-50/50 rounded px-1 -mx-1'
                      : ''
                }
              >
                {renderInlineFormatting(item, `ol-${blockKey}-${idx}`, unverifiedCounter)}
              </li>
            );
          })}
        </ol>
      );
      continue;
    }

    // Blockquote
    if (trimmed.startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i += 1;
      }
      elements.push(
        <blockquote
          key={`bq-${blockKey++}`}
          className="my-3 px-4 py-2.5 rounded-md bg-slate-50 border border-slate-200 text-[13.5px] text-slate-700 italic"
        >
          {renderInlineFormatting(quoteLines.join(' '), `bq-${blockKey}`, unverifiedCounter)}
        </blockquote>
      );
      continue;
    }

    // Regular paragraph (preserve consecutive choice lines like A. / B. / C. / D. cleanly)
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !/^(#{1,4})\s+/.test(lines[i].trim()) &&
      !/^!\[([^\]]*)\]\(([^)]+)\)$/.test(lines[i].trim()) &&
      !/^[-*+]\s+/.test(lines[i].trim()) &&
      !/^\d+\.\s+/.test(lines[i].trim()) &&
      !/^---+$/.test(lines[i].trim()) &&
      !lines[i].trim().startsWith('>') &&
      !(
        lines[i].trim().includes('|') &&
        i + 1 < lines.length &&
        isTableSeparator(lines[i + 1])
      )
    ) {
      paraLines.push(lines[i].trim());
      i += 1;
    }

    const joined = paraLines.join('\n');
    const hasUnverified = /Chưa rõ nguồn/i.test(joined);
    elements.push(
      <p
        key={`p-${blockKey++}`}
        className={`my-2 text-[14px] leading-[1.68] text-slate-700 ${
          onlyHighlightUnverified && !hasUnverified ? 'opacity-35' : ''
        }`}
      >
        {paraLines.map((pl, pIdx) => (
          <React.Fragment key={`pl-${pIdx}`}>
            {renderInlineFormatting(pl, `p-${blockKey}-${pIdx}`, unverifiedCounter)}
            {pIdx < paraLines.length - 1 && <br />}
          </React.Fragment>
        ))}
      </p>
    );
  }

  return <div className="lesson-paper">{elements}</div>;
}
