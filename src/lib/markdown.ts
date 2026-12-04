/**
 * Lightweight, safe Markdown-to-HTML renderer for structured brand archive prose.
 * Converts Markdown tables, bold (**...**), inline code (`...`), and [S01] source refs
 * into clean semantic HTML without leaving raw syntax in rendered pages.
 */

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderInline(text: string, hasSources: boolean): string {
  let out = escapeHtml(text);

  // Inline code: `code`
  out = out.replace(/`([^`]+)`/g, '<code>$1</code>');

  // Bold: **text**
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');

  // Markdown links: [label](https://...)
  out = out.replace(
    /\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g,
    (_m, label: string, url: string) => {
      const rel = url.includes('#/?code=')
        ? 'sponsored nofollow noopener'
        : 'nofollow noopener noreferrer';
      return `<a href="${url}" target="_blank" rel="${rel}">${label}</a>`;
    }
  );

  // Internal source references like [S01], [S02] -> clean footnote [1], [2]
  if (hasSources) {
    out = out.replace(
      /\[S0?(\d{1,2})\]/gi,
      '<sup><a href="#sources" class="sref-link" title="查看文末参考资料">[$1]</a></sup>'
    );
  } else {
    out = out.replace(/\[S\d{1,2}\]/gi, '');
  }

  return out;
}

function isTableSeparator(line: string): boolean {
  const trimmed = line.trim();
  return /^\|(?:\s*:?-+:?\s*\|)+\s*$/.test(trimmed);
}

function splitTableRow(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((c) => c.trim());
}

export function renderRichMarkdown(input: string, hasSources = true): string {
  if (!input || !input.trim()) return '';

  const lines = input.split(/\r?\n/);
  const blocks: string[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    // Markdown table block
    if (trimmed.startsWith('|') && i + 1 < lines.length && isTableSeparator(lines[i + 1])) {
      const headers = splitTableRow(trimmed);
      i += 2; // skip header & separator
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        rows.push(splitTableRow(lines[i]));
        i += 1;
      }

      const thead = `<thead><tr>${headers
        .map((h) => `<th>${renderInline(h, hasSources)}</th>`)
        .join('')}</tr></thead>`;
      const tbody = `<tbody>${rows
        .map(
          (row) =>
            `<tr>${headers
              .map((_, idx) => `<td>${renderInline(row[idx] ?? '', hasSources)}</td>`)
              .join('')}</tr>`
        )
        .join('')}</tbody>`;

      blocks.push(`<div class="table-wrap rich-table"><table>${thead}${tbody}</table></div>`);
      continue;
    }

    // Unordered list block
    if (/^[-*]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(`<li>${renderInline(lines[i].trim().replace(/^[-*]\s+/, ''), hasSources)}</li>`);
        i += 1;
      }
      blocks.push(`<ul class="rich-list">${items.join('')}</ul>`);
      continue;
    }

    // Regular paragraph (accumulate consecutive non-empty, non-table-start, non-list lines)
    const paraLines: string[] = [];
    while (i < lines.length) {
      const cur = lines[i].trim();
      if (!cur) break;
      const startsTable =
        cur.startsWith('|') && i + 1 < lines.length && isTableSeparator(lines[i + 1]);
      if (startsTable || /^[-*]\s+/.test(cur)) break;
      paraLines.push(cur);
      i += 1;
    }
    const paraText = paraLines.join(' ');
    if (paraText) {
      blocks.push(`<p>${renderInline(paraText, hasSources)}</p>`);
    } else {
      i += 1;
    }
  }

  return blocks.join('\n');
}
