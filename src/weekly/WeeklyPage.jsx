import { useMemo, useState } from 'react'
import { ChevronDown, ChevronUp, Search } from 'lucide-react'
import WEEKLY_ISSUES from './data/weekly.json'

function getPeriod(issue) {
  return issue.period === 'monthly' ? 'monthly' : 'weekly'
}

function renderInline(text) {
  const tokens = []
  let rest = text
  const pattern = /(\*\*[\s\S]+?\*\*|`[^`]+`|\*[^*\n]+\*)/
  let key = 0

  while (rest.length > 0) {
    const match = rest.match(pattern)
    if (!match) {
      tokens.push(rest)
      break
    }
    if (match.index > 0) {
      tokens.push(rest.slice(0, match.index))
    }
    const token = match[0]
    if (token.startsWith('**')) {
      tokens.push(<strong key={key++}>{renderInline(token.slice(2, -2))}</strong>)
    } else if (token.startsWith('`')) {
      tokens.push(
        <code key={key++} className="md-code">
          {token.slice(1, -1)}
        </code>
      )
    } else if (token.startsWith('*')) {
      tokens.push(<em key={key++}>{renderInline(token.slice(1, -1))}</em>)
    }
    rest = rest.slice(match.index + token.length)
  }
  return tokens
}

function MarkdownProse({ markdown }) {
  const blocks = useMemo(() => {
    const lines = markdown.replace(/\r\n/g, '\n').split('\n')
    const out = []
    let i = 0
    if (lines[0]?.startsWith('# ')) i = 1

    while (i < lines.length) {
      const line = lines[i]
      const trimmed = line.trim()

      if (!trimmed || trimmed === '---') {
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
      if (trimmed.startsWith('> ')) {
        const quoteLines = []
        while (i < lines.length && lines[i].trim().startsWith('> ')) {
          quoteLines.push(lines[i].trim().slice(2))
          i++
        }
        out.push({ type: 'quote', text: quoteLines.join(' ') })
        continue
      }
      if (trimmed.startsWith('|') && lines[i + 1]?.trim().startsWith('|')) {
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
        while (i < lines.length && lines[i].trim().startsWith('|')) {
          rows.push(parseRow(lines[i]))
          i++
        }
        out.push({ type: 'table', headers, rows })
        continue
      }
      if (/^(\s*[-*]\s+|\s*\d+\.\s+)/.test(line)) {
        const olMatch = line.match(/^\s*(\d+)\.\s+/)
        const isOrdered = Boolean(olMatch)
        const start = olMatch ? Number(olMatch[1]) : 1
        const items = []
        while (i < lines.length && /^(\s*[-*]\s+|\s*\d+\.\s+)/.test(lines[i])) {
          const cur = lines[i]
          const indent = cur.match(/^(\s*)/)[1].length
          const text = cur.replace(/^(\s*[-*]\s+|\s*\d+\.\s+)/, '').trim()
          items.push({ indent, text })
          i++
        }
        out.push({ type: isOrdered ? 'ol' : 'ul', start, items })
        continue
      }
      const para = [trimmed]
      i++
      while (
        i < lines.length &&
        lines[i].trim() &&
        !lines[i].trim().startsWith('#') &&
        !lines[i].trim().startsWith('>') &&
        !lines[i].trim().startsWith('|') &&
        !lines[i].trim().startsWith('---') &&
        !/^(\s*[-*]\s+|\s*\d+\.\s+)/.test(lines[i])
      ) {
        para.push(lines[i].trim())
        i++
      }
      out.push({ type: 'p', text: para.join(' ') })
    }
    return out
  }, [markdown])

  return (
    <div className="md-prose">
      {blocks.map((b, idx) => {
        if (b.type === 'h2') return <h3 key={idx} className="md-h2">{b.text}</h3>
        if (b.type === 'h3') return <h4 key={idx} className="md-h3">{b.text}</h4>
        if (b.type === 'quote') return <blockquote key={idx} className="md-quote">{renderInline(b.text)}</blockquote>
        if (b.type === 'p') return <p key={idx} className="md-p">{renderInline(b.text)}</p>
        if (b.type === 'table') {
          return (
            <div key={idx} className="table-scroll" style={{ margin: '18px 0' }}>
              <table className="editorial-table">
                <thead>
                  <tr>
                    {b.headers.map((h, hi) => (
                      <th key={hi}>{renderInline(h)}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {b.rows.map((r, ri) => (
                    <tr key={ri}>
                      {r.map((cell, ci) => (
                        <td key={ci}>{renderInline(cell)}</td>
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
            <Tag key={idx} className="md-list" start={b.type === 'ol' && b.start > 1 ? b.start : undefined}>
              {grouped.map((g, gi) => (
                <li key={gi}>
                  {renderInline(g.text)}
                  {g.children.length > 0 && (
                    <ul className="md-list" style={{ marginTop: 6, marginBottom: 4 }}>
                      {g.children.map((ch, ci) => (
                        <li key={ci}>{renderInline(ch)}</li>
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

export default function WeeklyPage({ initialPeriod = 'all', initialIssueId = null }) {
  const [selectedPeriod, setSelectedPeriod] = useState(initialPeriod)
  const [query, setQuery] = useState('')
  const [expandedIds, setExpandedIds] = useState(() => {
    if (initialIssueId) return { [initialIssueId]: true }
    const pool =
      initialPeriod === 'all'
        ? WEEKLY_ISSUES
        : WEEKLY_ISSUES.filter((w) => getPeriod(w) === initialPeriod)
    return pool.length > 0 ? { [pool[0].id]: true } : {}
  })

  const counts = useMemo(() => {
    let monthly = 0
    let weekly = 0
    WEEKLY_ISSUES.forEach((w) => {
      if (getPeriod(w) === 'monthly') monthly += 1
      else weekly += 1
    })
    return { all: WEEKLY_ISSUES.length, monthly, weekly }
  }, [])

  const periodTabs = useMemo(
    () => [
      { key: 'all', label: `全部（${counts.all}）` },
      { key: 'monthly', label: `月度总结（${counts.monthly}）` },
      { key: 'weekly', label: `周度简报（${counts.weekly}）` },
    ],
    [counts]
  )

  const filtered = useMemo(() => {
    return WEEKLY_ISSUES.filter((w) => {
      if (selectedPeriod !== 'all' && getPeriod(w) !== selectedPeriod) return false
      if (query.trim()) {
        const q = query.toLowerCase()
        return (
          w.title.toLowerCase().includes(q) ||
          w.summary.toLowerCase().includes(q) ||
          w.markdown.toLowerCase().includes(q)
        )
      }
      return true
    })
  }, [selectedPeriod, query])

  const handleSelectPeriod = (nextPeriod) => {
    setSelectedPeriod(nextPeriod)
    const nextList =
      nextPeriod === 'all'
        ? WEEKLY_ISSUES
        : WEEKLY_ISSUES.filter((w) => getPeriod(w) === nextPeriod)
    if (nextList.length > 0) {
      setExpandedIds((prev) => {
        const hasOpen = nextList.some((item) => prev[item.id])
        return hasOpen ? prev : { ...prev, [nextList[0].id]: true }
      })
    }
  }

  const toggleExpand = (id) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  return (
    <div className="wrap-narrow" style={{ paddingBottom: 64 }}>
      <section className="monograph-header">
        <div className="eyebrow">
          <span>DOSSIER 02 — PERIODICAL MONOGRAPH</span>
          <span>/</span>
          <span>科研与财经月报与周报</span>
        </div>
        <h1 className="display-h1">月度总结与周度简报</h1>
        <p style={{ margin: 0, color: 'var(--muted)', fontSize: 15 }}>
          按月度总结与周度简报分卷归档科研前沿、财经宏观主线、关键时间线与跨期跟踪清单。
        </p>
      </section>

      <div className="toolbar">
        <div className="tab-group" role="tablist" aria-label="期别筛选">
          {periodTabs.map((tab) => (
            <button
              key={tab.key}
              role="tab"
              aria-selected={selectedPeriod === tab.key}
              className={`tab-btn ${selectedPeriod === tab.key ? 'active' : ''}`}
              onClick={() => handleSelectPeriod(tab.key)}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div className="search-box">
          <Search size={14} />
          <input
            placeholder="全文检索月报与周报关键词..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      <div>
        {filtered.length === 0 && (
          <p style={{ padding: '32px 0', color: 'var(--muted)', fontSize: 14.5 }}>
            当前筛选条件下暂无匹配的简报。
          </p>
        )}
        {filtered.map((issue) => {
          const isOpen = !!expandedIds[issue.id]
          const isMonthly = getPeriod(issue) === 'monthly'
          return (
            <article
              key={issue.id}
              className={`monograph-issue ${isMonthly ? 'monograph-issue--monthly' : ''}`}
            >
              <div className="monograph-issue-meta">
                <span>
                  <span
                    className={`period-stamp ${isMonthly ? 'period-stamp--monthly' : 'period-stamp--weekly'}`}
                  >
                    {isMonthly ? '月度总结' : '周度简报'}
                  </span>
                  <strong style={{ color: isMonthly ? 'var(--accent)' : 'var(--ink)' }}>
                    {issue.issueNo}
                  </strong>{' '}
                  · {issue.dateRange}
                </span>
                <span>{issue.tags.join(' / ')}</span>
              </div>

              <h2>{issue.title}</h2>
              {!isOpen && issue.summary && (
                <p style={{ margin: '0 0 14px', color: 'var(--muted)', fontSize: 14.5 }}>
                  {issue.summary}
                </p>
              )}

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 12,
                  marginBottom: isOpen ? 24 : 0,
                }}
              >
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--muted)' }}>
                  {issue.sections.join(' · ')}
                </div>
                <button
                  className="tab-btn active"
                  onClick={() => toggleExpand(issue.id)}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}
                >
                  {isOpen ? (
                    <>
                      收起全文 <ChevronUp size={14} />
                    </>
                  ) : (
                    <>
                      展开全文 <ChevronDown size={14} />
                    </>
                  )}
                </button>
              </div>

              {isOpen && <MarkdownProse markdown={issue.markdown} />}
            </article>
          )
        })}
      </div>
    </div>
  )
}
