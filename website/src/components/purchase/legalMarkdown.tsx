import React, { type ReactNode } from 'react'

type ListItem = {
  text: string
  children: string[]
}

function inline(text: string, keyPrefix: string): ReactNode[] {
  const nodes: ReactNode[] = []
  const pattern = /\*\*([^*]+)\*\*/g
  let cursor = 0
  let match: RegExpExecArray | null
  let index = 0

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > cursor) nodes.push(text.slice(cursor, match.index))
    nodes.push(<strong key={`${keyPrefix}-strong-${index}`}>{match[1]}</strong>)
    cursor = match.index + match[0].length
    index += 1
  }

  if (cursor < text.length) nodes.push(text.slice(cursor))
  return nodes
}

function tableCells(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((cell) => cell.trim())
}

function isTableLine(line: string): boolean {
  const trimmed = line.trim()
  return trimmed.startsWith('|') && trimmed.endsWith('|') && trimmed.includes('|')
}

function isAlignmentRow(cells: string[]): boolean {
  return cells.length > 0 && cells.every((cell) => /^:?-{3,}:?$/.test(cell))
}

function unorderedList(items: ListItem[], key: string): ReactNode {
  return (
    <ul key={key} className="my-3 list-disc space-y-2 pl-5 text-body-small font-light leading-body">
      {items.map((item, index) => (
        <li key={`${key}-item-${index}`}>
          {inline(item.text, `${key}-${index}`)}
          {item.children.length > 0 ? (
            <ul className="mt-2 list-disc space-y-1 pl-5">
              {item.children.map((child, childIndex) => (
                <li key={`${key}-item-${index}-child-${childIndex}`}>
                  {inline(child, `${key}-${index}-${childIndex}`)}
                </li>
              ))}
            </ul>
          ) : null}
        </li>
      ))}
    </ul>
  )
}

function table(lines: string[], key: string): ReactNode {
  const rows = lines.map(tableCells).filter((cells) => !isAlignmentRow(cells))
  const columns = rows.reduce((max, cells) => Math.max(max, cells.length), 0)
  if (rows.length === 0 || columns < 2 || columns > 3) return null

  const normalized = rows.map((cells) => Array.from({ length: columns }, (_, index) => cells[index] ?? ''))
  const [head, ...body] = normalized

  return (
    <div key={key} className="my-5 w-full">
      <table className="w-full table-fixed border-collapse text-left text-body-small font-light leading-body">
        <thead>
          <tr>
            {head.map((cell, index) => (
              <th
                key={`${key}-head-${index}`}
                scope="col"
                className="border border-legal-border bg-legal-surface-alt px-3 py-2 font-medium text-legal-ink"
              >
                {inline(cell, `${key}-head-${index}`)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {body.map((cells, rowIndex) => (
            <tr key={`${key}-row-${rowIndex}`}>
              {cells.map((cell, cellIndex) => (
                <td
                  key={`${key}-row-${rowIndex}-cell-${cellIndex}`}
                  className="border border-legal-border px-3 py-2 align-top break-words text-legal-ink"
                >
                  {inline(cell, `${key}-${rowIndex}-${cellIndex}`)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/**
 * Render the legal corpus without HTML injection.
 *
 * The implementation is deliberately bounded to the syntax produced by the
 * compiler. Unknown constructs remain literal text in a paragraph.
 */
export function LegalMarkdown({ markdown }: { markdown: string }) {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n')
  const blocks: ReactNode[] = []
  let paragraph: { text: string; hardBreak: boolean }[] = []
  let index = 0

  function flushParagraph() {
    if (paragraph.length === 0) return
    const key = `paragraph-${blocks.length}`
    const children: ReactNode[] = []
    paragraph.forEach((part, partIndex) => {
      children.push(...inline(part.text, `${key}-${partIndex}`))
      if (partIndex < paragraph.length - 1) {
        children.push(part.hardBreak ? <br key={`${key}-break-${partIndex}`} /> : ' ')
      }
    })
    blocks.push(
      <p key={key} className="my-3 text-body-small font-light leading-body text-legal-ink">
        {children}
      </p>,
    )
    paragraph = []
  }

  while (index < lines.length) {
    const raw = lines[index]
    const line = raw.trim()

    if (line === '') {
      flushParagraph()
      index += 1
      continue
    }

    const heading = /^(#{1,3})\s+(.+)$/.exec(line)
    if (heading) {
      flushParagraph()
      const level = heading[1].length
      const key = `heading-${blocks.length}`
      const content = inline(heading[2], key)
      if (level === 1) {
        blocks.push(
          <h1 key={key} className="mb-4 mt-1 text-card-heading font-medium leading-heading text-legal-ink">
            {content}
          </h1>,
        )
      } else if (level === 2) {
        blocks.push(
          <h2 key={key} className="mb-3 mt-6 text-body font-medium leading-heading text-legal-ink">
            {content}
          </h2>,
        )
      } else {
        blocks.push(
          <h3 key={key} className="mb-2 mt-5 text-body-small font-medium leading-heading text-legal-ink">
            {content}
          </h3>,
        )
      }
      index += 1
      continue
    }

    if (line === '---' || line === '***') {
      flushParagraph()
      blocks.push(<hr key={`rule-${blocks.length}`} className="my-5 border-legal-border" />)
      index += 1
      continue
    }

    if (isTableLine(raw)) {
      flushParagraph()
      const tableLines: string[] = []
      while (index < lines.length && isTableLine(lines[index])) {
        tableLines.push(lines[index])
        index += 1
      }
      const rendered = table(tableLines, `table-${blocks.length}`)
      if (rendered !== null) {
        blocks.push(rendered)
        continue
      }
      index -= tableLines.length
    }

    const unordered = /^(\s*)[-*]\s+(.+)$/.exec(raw)
    if (unordered) {
      flushParagraph()
      const items: ListItem[] = []
      while (index < lines.length) {
        const itemMatch = /^(\s*)[-*]\s+(.+)$/.exec(lines[index])
        if (!itemMatch) break
        const depth = itemMatch[1].length >= 2 ? 1 : 0
        if (depth === 0 || items.length === 0) {
          items.push({ text: itemMatch[2], children: [] })
        } else {
          items[items.length - 1].children.push(itemMatch[2])
        }
        index += 1
      }
      blocks.push(unorderedList(items, `list-${blocks.length}`))
      continue
    }

    const ordered = /^\s*\d+\.\s+(.+)$/.exec(raw)
    if (ordered) {
      flushParagraph()
      const items: string[] = []
      while (index < lines.length) {
        const itemMatch = /^\s*\d+\.\s+(.+)$/.exec(lines[index])
        if (!itemMatch) break
        items.push(itemMatch[1])
        index += 1
      }
      blocks.push(
        <ol key={`ordered-${blocks.length}`} className="my-3 list-decimal space-y-2 pl-5 text-body-small font-light leading-body text-legal-ink">
          {items.map((item, itemIndex) => (
            <li key={`ordered-${blocks.length}-${itemIndex}`}>
              {inline(item, `ordered-${blocks.length}-${itemIndex}`)}
            </li>
          ))}
        </ol>,
      )
      continue
    }

    paragraph.push({ text: line, hardBreak: raw.endsWith('  ') })
    index += 1
  }

  flushParagraph()
  return <div className="text-legal-ink">{blocks}</div>
}
