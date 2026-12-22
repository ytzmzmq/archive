import { useMemo } from 'react'

function highlightText(str, keyword, keyPrefix) {
  if (!keyword || !str) return str
  const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const re = new RegExp(`(${escaped})`, 'gi')
  const parts = str.split(re)
  if (parts.length === 1) return str
  return parts.map((p, i) =>
    i % 2 === 1 ? (
      <mark key={`${keyPrefix}-h-${i}`} className="tool-mark">
        {p}
      </mark>
    ) : (
      p
    )
  )
}

function renderInline(text, keyword = '') {
  const tokens = []
  let rest = text
  const pattern = /(\*\*[\s\S]+?\*\*|`[^`]+`|\*[^*\n]+\*)/
  let key = 0

  while (rest.length > 0) {
    const match = rest.match(pattern)
    if (!match) {
      tokens.push(highlightText(rest, keyword, `t${key++}`))
      break
    }
    if (match.index > 0) {
      tokens.push(highlightText(rest.slice(0, match.index), keyword, `t${key++}`))
    }
    const token = match[0]
    if (token.startsWith('**')) {
      tokens.push(<strong key={key++}>{renderInline(token.slice(2, -2), keyword)}</strong>)
    } else if (token.startsWith('`')) {
      tokens.push(
        <code key={key++} className="md-code">
          {highlightText(token.slice(1, -1), keyword, `c${key}`)}
        </code>
      )
    } else if (token.startsWith('*')) {
      tokens.push(<em key={key++}>{renderInline(token.slice(1, -1), keyword)}</em>)
    }
    rest = rest.slice(match.index + token.length)
  }
  return tokens
}

export default function ToolMarkdown({ markdown, keyword = '' }) {
  const blocks = useMemo(() => {
    const lines = (markdown || '').replace(/\r\n/g, '\n').split('\n')
    const out = []
    let i = 0
    if (lines[0]?.startsWith('# ')) i = 1

    while (i < lines.length) {
      const line = lines[i]
      const trimmed = line.trim()

      if (!trimmed || /^-{3,}$/.test(trimmed)) {
        i++
        continue
      }
      if (trimmed.startsWith('## ')) {
        out.push({ type: 'h2', text: trimmed.slice(3).trim() })
        i++
        continue
      }
      if (trimmed.startsWith('### ')) {
        out.push({ type: 'h3', text: trimmed.slice(4).trim() })
        i++
        continue
      }
      if (trimmed.startsWith('#### ')) {
        out.push({ type: 'h4', text: trimmed.slice(5).trim() })
        i++
        continue
      }
      if (trimmed.startsWith('>')) {
        const quoteLines = []
        while (i < lines.length && lines[i].trim().startsWith('>')) {
          quoteLines.push(lines[i].trim().replace(/^>\s?/, ''))
          i++
        }
        out.push({ type: 'quote', text: quoteLines.join(' ') })
        continue
      }
      if (
        trimmed.includes('|') &&
        i + 1 < lines.length &&
        /^\|?[\s:\-|]+\|?$/.test(lines[i + 1].trim()) &&
        lines[i + 1].includes('-')
      ) {
        const parseRow = (row) =>
          row
            .trim()
            .replace(/^\|/, '')
            .replace(/\|$/, '')
            .split('|')
            .map((c) => c.trim())
        const headers = parseRow(trimmed)
        i += 2
        const rows = []
        while (i < lines.length && lines[i].trim() && lines[i].includes('|')) {
          rows.push(parseRow(lines[i]))
          i++
        }
        out.push({ type: 'table', headers, rows })
        continue
      }
      if (/^(\s*[-*•]\s+|\s*\d+\.\s+)/.test(line)) {
        const isOrdered = /^\s*\d+\.\s+/.test(line)
        const items = []
        while (i < lines.length && /^(\s*[-*•]\s+|\s*\d+\.\s+)/.test(lines[i])) {
          const cur = lines[i]
          const indent = cur.match(/^(\s*)/)[1].length
          const text = cur.replace(/^(\s*[-*•]\s+|\s*\d+\.\s+)/, '').trim()
          items.push({ indent, text })
          i++
        }
        out.push({ type: isOrdered ? 'ol' : 'ul', items })
        continue
      }
      const para = [trimmed]
      i++
      while (
        i < lines.length &&
        lines[i].trim() &&
        !lines[i].trim().startsWith('#') &&
        !lines[i].trim().startsWith('>') &&
        !/^-{3,}$/.test(lines[i].trim()) &&
        !/^(\s*[-*•]\s+|\s*\d+\.\s+)/.test(lines[i]) &&
        !(
          lines[i].includes('|') &&
          i + 1 < lines.length &&
          /^\|?[\s:\-|]+\|?$/.test(lines[i + 1].trim())
        )
      ) {
        para.push(lines[i].trim())
        i++
      }
      out.push({ type: 'p', text: para.join(' ') })
    }
    return out
  }, [markdown])

  const kw = keyword.trim()

  return (
    <div className="md-prose">
      {blocks.map((b, idx) => {
        if (b.type === 'h2') return <h3 key={idx} className="md-h2">{renderInline(b.text, kw)}</h3>
        if (b.type === 'h3') return <h4 key={idx} className="md-h3">{renderInline(b.text, kw)}</h4>
        if (b.type === 'h4') return <h5 key={idx} className="tool-md-h4">{renderInline(b.text, kw)}</h5>
        if (b.type === 'quote') return <blockquote key={idx} className="md-quote">{renderInline(b.text, kw)}</blockquote>
        if (b.type === 'p') return <p key={idx} className="md-p">{renderInline(b.text, kw)}</p>
        if (b.type === 'table') {
          return (
            <div key={idx} className="table-scroll" style={{ margin: '18px 0' }}>
              <table className="editorial-table">
                <thead>
                  <tr>
                    {b.headers.map((h, hi) => (
                      <th key={hi}>{renderInline(h, kw)}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {b.rows.map((r, ri) => (
                    <tr key={ri}>
                      {b.headers.map((_, ci) => (
                        <td key={ci}>{renderInline(r[ci] ?? '', kw)}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        }
        if (b.type === 'ol' || b.type === 'ul') {
          const Tag = b.type
          const grouped = []
          for (const it of b.items) {
            if (it.indent >= 2 && grouped.length > 0) {
              grouped[grouped.length - 1].children.push(it.text)
            } else {
              grouped.push({ text: it.text, children: [] })
            }
          }
          return (
            <Tag key={idx} className="md-list">
              {grouped.map((g, gi) => (
                <li key={gi}>
                  {renderInline(g.text, kw)}
                  {g.children.length > 0 && (
                    <ul className="md-list" style={{ marginTop: 6, marginBottom: 4 }}>
                      {g.children.map((ch, ci) => (
                        <li key={ci}>{renderInline(ch, kw)}</li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </Tag>
          )
        }
        return null
      })}
    </div>
  )
}
