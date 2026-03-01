'use client'

import { Fragment, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface RichTextProps {
  content: string
  className?: string
}

type Block =
  | { type: 'paragraph'; text: string }
  | { type: 'unordered-list'; items: string[] }
  | { type: 'ordered-list'; items: string[] }

function parseBlocks(content: string): Block[] {
  const lines = content.replace(/\r\n/g, '\n').split('\n')
  const blocks: Block[] = []
  let i = 0

  while (i < lines.length) {
    const line = lines[i]

    if (!line.trim()) {
      i += 1
      continue
    }

    if (/^\s*[-*]\s+/.test(line)) {
      const items: string[] = []
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*[-*]\s+/, ''))
        i += 1
      }
      blocks.push({ type: 'unordered-list', items })
      continue
    }

    if (/^\s*\d+\.\s+/.test(line)) {
      const items: string[] = []
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*\d+\.\s+/, ''))
        i += 1
      }
      blocks.push({ type: 'ordered-list', items })
      continue
    }

    const paragraph: string[] = [line]
    i += 1
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^\s*[-*]\s+/.test(lines[i]) &&
      !/^\s*\d+\.\s+/.test(lines[i])
    ) {
      paragraph.push(lines[i])
      i += 1
    }
    blocks.push({ type: 'paragraph', text: paragraph.join('\n') })
  }

  return blocks
}

function parseInline(text: string): ReactNode[] {
  const parts: ReactNode[] = []
  const pattern = /(\[[^\]]+\]\((https?:\/\/[^\s)]+)\)|\*\*([^*]+)\*\*|\*([^*]+)\*|`([^`]+)`)/g
  let lastIndex = 0
  let match: RegExpExecArray | null

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index))
    }

    const [full] = match
    const linkUrl = match[2]
    const boldText = match[3]
    const italicText = match[4]
    const codeText = match[5]

    if (linkUrl) {
      const label = match[1]?.slice(1, match[1].indexOf('](')) || linkUrl
      parts.push(
        <a
          key={`${match.index}-link`}
          href={linkUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary underline decoration-primary/50 underline-offset-2 hover:decoration-primary"
        >
          {label}
        </a>
      )
    } else if (boldText) {
      parts.push(<strong key={`${match.index}-bold`} className="font-semibold">{boldText}</strong>)
    } else if (italicText) {
      parts.push(<em key={`${match.index}-italic`} className="italic">{italicText}</em>)
    } else if (codeText) {
      parts.push(
        <code
          key={`${match.index}-code`}
          className="rounded bg-muted px-1 py-0.5 text-[0.85em] font-mono"
        >
          {codeText}
        </code>
      )
    } else {
      parts.push(full)
    }

    lastIndex = pattern.lastIndex
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex))
  }

  return parts
}

function renderLineBreaks(text: string): ReactNode[] {
  return text.split('\n').map((line, idx) => (
    <Fragment key={`line-${idx}`}>
      {idx > 0 ? <br /> : null}
      {parseInline(line)}
    </Fragment>
  ))
}

export function RichText({ content, className }: RichTextProps) {
  if (!content.trim()) return null

  const blocks = parseBlocks(content)

  return (
    <div className={cn('space-y-3 text-sm leading-relaxed text-foreground', className)}>
      {blocks.map((block, index) => {
        if (block.type === 'unordered-list') {
          return (
            <ul key={`ul-${index}`} className="list-disc space-y-1 pl-5">
              {block.items.map((item, itemIndex) => (
                <li key={`ul-${index}-${itemIndex}`}>{renderLineBreaks(item)}</li>
              ))}
            </ul>
          )
        }

        if (block.type === 'ordered-list') {
          return (
            <ol key={`ol-${index}`} className="list-decimal space-y-1 pl-5">
              {block.items.map((item, itemIndex) => (
                <li key={`ol-${index}-${itemIndex}`}>{renderLineBreaks(item)}</li>
              ))}
            </ol>
          )
        }

        return (
          <p key={`p-${index}`} className="whitespace-pre-wrap">
            {renderLineBreaks(block.text)}
          </p>
        )
      })}
    </div>
  )
}
