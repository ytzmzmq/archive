import { useEffect, useMemo, useState } from 'react'
import { ExternalLink, Search, X } from 'lucide-react'

const SERIES_META = [
  { key: 'China', label: '中国', color: '#b83324' },
  { key: 'Korea', label: '韩国', color: '#1d4ed8' },
  { key: 'Japan', label: '日本', color: '#8c6239' },
  { key: 'Taiwan', label: '中国台湾', color: '#0f766e' },
  { key: 'Other', label: '其他', color: '#64748b' },
]

const NATION_COLORS = {
  China: '#b83324',
  Korea: '#1d4ed8',
  Japan: '#8c6239',
  Taiwan: '#0f766e',
  'Chinese Taipei': '#0f766e',
}

const NATION_ZH = {
  China: '中国',
  Korea: '韩国',
  Japan: '日本',
  Taiwan: '中国台湾',
  'Chinese Taipei': '中国台湾',
}

const QUICK_PLAYERS = [
  'Shin Jinseo',
  'Ke Jie',
  'Lee Changho',
  'Lee Sedol',
  'Cho Chikun',
  'Choi Jeong',
]

function classifyRegion(r) {
  if (r.nationality === 'China') return 'China'
  if (r.nationality === 'Korea') return 'Korea'
  if (r.nationality === 'Japan') return 'Japan'
  if (r.nationality === 'Taiwan' || r.nationality === 'Chinese Taipei' || r.code === 'tw') return 'Taiwan'
  return 'Other'
}

function parseCsv(text) {
  const lines = text.replace(/\r\n/g, '\n').trim().split('\n')
  const rows = []
  for (let i = 1; i < lines.length; i++) {
    const parts = lines[i].split(',')
    if (parts.length < 7) continue
    rows.push({
      year: Number(parts[0]),
      rank: Number(parts[1]),
      name: parts[2],
      gender: parts[3],
      code: parts[4],
      nationality: parts[5],
      elo: Number(parts[6]),
    })
  }
  return rows
}

function NationTrendChart({ rows, selectedYear, onSelectYear }) {
  const [hoverYear, setHoverYear] = useState(null)

  const seriesData = useMemo(() => {
    const byYear = new Map()
    for (const r of rows) {
      if (!byYear.has(r.year)) {
        byYear.set(r.year, { year: r.year, China: 0, Korea: 0, Japan: 0, Taiwan: 0, Other: 0 })
      }
      const entry = byYear.get(r.year)
      entry[classifyRegion(r)]++
    }
    return Array.from(byYear.values()).sort((a, b) => a.year - b.year)
  }, [rows])

  if (seriesData.length === 0) return null

  const W = 880
  const H = 290
  const pad = { top: 22, right: 24, bottom: 32, left: 42 }
  const innerW = W - pad.left - pad.right
  const innerH = H - pad.top - pad.bottom
  const minY = seriesData[0].year
  const maxY = seriesData[seriesData.length - 1].year
  const xOf = (y) => pad.left + ((y - minY) / Math.max(1, maxY - minY)) * innerW
  const yOf = (v) => pad.top + innerH - (v / 100) * innerH
  const colW = innerW / Math.max(1, seriesData.length - 1)

  const pathFor = (key) =>
    seriesData
      .map((d, i) => `${i === 0 ? 'M' : 'L'}${xOf(d.year).toFixed(1)},${yOf(d[key]).toFixed(1)}`)
      .join(' ')

  const ticksX = [1980, 1985, 1990, 1995, 2000, 2005, 2010, 2015, 2020, 2026]
  const ticksY = [0, 20, 40, 60, 80, 100]
  const activeYear = hoverYear ?? selectedYear
  const activePoint = seriesData.find((d) => d.year === activeYear)

  // Tooltip box position inside SVG (flip left/right so it never clips)
  const tipW = 152
  const tipH = 128
  const activeX = xOf(activeYear)
  const tipX = activeX + 14 + tipW > W - pad.right ? activeX - tipW - 14 : activeX + 14
  const tipY = pad.top + 8

  return (
    <div style={{ margin: '24px 0 32px' }}>
      <div className="section-bar" style={{ marginBottom: 8 }}>
        <div>
          <h3>各地区 Top 100 席位演变（1980–2026）</h3>
          <div style={{ fontSize: 12, color: 'var(--muted)', fontFamily: 'var(--font-mono)', marginTop: 4 }}>
            数据口径：GoRatings 每年 1 月等级分快照 · 悬停查看当年人数，点击切换下方榜单
          </div>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 14px', fontSize: 12.5, fontFamily: 'var(--font-mono)' }}>
          {SERIES_META.map((s) => (
            <span key={s.key} style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <span className="status-dot" style={{ background: s.color }} />
              {s.label}
              {activePoint ? ` (${activePoint[s.key]})` : ''}
            </span>
          ))}
        </div>
      </div>

      <svg
        viewBox={`0 0 ${W} ${H}`}
        style={{ width: '100%', height: 'auto', display: 'block', userSelect: 'none' }}
        onMouseLeave={() => setHoverYear(null)}
        role="img"
        aria-label="1980至2026年各地区棋手进入GoRatings世界前100人数趋势图"
      >
        {ticksY.map((t) => (
          <g key={t}>
            <line
              x1={pad.left}
              y1={yOf(t)}
              x2={W - pad.right}
              y2={yOf(t)}
              stroke="var(--hairline)"
              strokeDasharray={t === 0 ? undefined : '2 3'}
            />
            <text
              x={pad.left - 8}
              y={yOf(t) + 4}
              textAnchor="end"
              fontSize="11"
              fill="var(--muted)"
              fontFamily="var(--font-mono)"
            >
              {t}
            </text>
          </g>
        ))}

        {ticksX.map((y) => (
          <text
            key={y}
            x={xOf(y)}
            y={H - 8}
            textAnchor="middle"
            fontSize="11"
            fill={y === activeYear ? 'var(--ink)' : 'var(--muted)'}
            fontWeight={y === activeYear ? 700 : 400}
            fontFamily="var(--font-mono)"
          >
            {y}
          </text>
        ))}

        {/* Active year vertical guide line */}
        <line
          x1={activeX}
          y1={pad.top}
          x2={activeX}
          y2={pad.top + innerH}
          stroke="var(--ink)"
          strokeWidth="1"
          strokeDasharray="3 3"
          opacity="0.55"
        />

        {/* Data lines */}
        {SERIES_META.slice()
          .reverse()
          .map((s) => (
            <path
              key={s.key}
              d={pathFor(s.key)}
              fill="none"
              stroke={s.color}
              strokeWidth={s.key === 'Other' || s.key === 'Taiwan' ? '1.6' : '2.2'}
              strokeDasharray={s.key === 'Other' ? '4 3' : undefined}
              strokeLinejoin="round"
            />
          ))}

        {/* Active dots */}
        {activePoint &&
          SERIES_META.map((s) => (
            <circle
              key={s.key}
              cx={activeX}
              cy={yOf(activePoint[s.key])}
              r={s.key === 'Other' || s.key === 'Taiwan' ? '3.2' : '4.2'}
              fill={s.color}
              stroke="var(--bg)"
              strokeWidth="1.5"
            />
          ))}

        {/* Hover Tooltip Card */}
        {hoverYear !== null && activePoint && (
          <g style={{ pointerEvents: 'none' }}>
            <rect
              x={tipX}
              y={tipY}
              width={tipW}
              height={tipH}
              fill="var(--bg)"
              stroke="var(--ink)"
              strokeWidth="1"
              opacity="0.96"
            />
            <text
              x={tipX + 10}
              y={tipY + 18}
              fontSize="11.5"
              fontWeight="700"
              fill="var(--ink)"
              fontFamily="var(--font-mono)"
            >
              {activePoint.year} 年 1 月
            </text>
            <line
              x1={tipX + 10}
              y1={tipY + 25}
              x2={tipX + tipW - 10}
              y2={tipY + 25}
              stroke="var(--hairline)"
            />
            {SERIES_META.map((s, idx) => (
              <g key={s.key} transform={`translate(${tipX + 10}, ${tipY + 42 + idx * 17})`}>
                <circle cx="3" cy="-3.5" r="3" fill={s.color} />
                <text x="12" y="0" fontSize="11.5" fill="var(--muted)" fontFamily="var(--font-sans)">
                  {s.label}
                </text>
                <text
                  x={tipW - 20}
                  y="0"
                  textAnchor="end"
                  fontSize="11.5"
                  fontWeight="700"
                  fill="var(--ink)"
                  fontFamily="var(--font-mono)"
                >
                  {activePoint[s.key]}
                </text>
              </g>
            ))}
          </g>
        )}

        {/* Full-column invisible hover & click hit areas */}
        {seriesData.map((d) => (
          <rect
            key={d.year}
            x={xOf(d.year) - colW / 2}
            y={pad.top}
            width={colW}
            height={innerH}
            fill="transparent"
            style={{ cursor: 'pointer' }}
            onMouseEnter={() => setHoverYear(d.year)}
            onClick={() => onSelectYear(d.year)}
          />
        ))}
      </svg>
    </div>
  )
}

function PlayerTrajectory({ playerName, rows, onClose, onSelectYear }) {
  const [hoverIdx, setHoverIdx] = useState(null)

  const history = useMemo(
    () => rows.filter((r) => r.name === playerName).sort((a, b) => a.year - b.year),
    [rows, playerName]
  )

  useEffect(() => {
    setHoverIdx(null)
  }, [playerName])

  if (history.length === 0) return null

  const peakEloRow = history.reduce((best, r) => (r.elo > best.elo ? r : best), history[0])
  const peakRankRow = history.reduce((best, r) => (r.rank < best.rank ? r : best), history[0])
  const latest = history[history.length - 1]

  const W = 760
  const H = 195
  const pad = { top: 20, right: 24, bottom: 28, left: 48 }
  const innerW = W - pad.left - pad.right
  const innerH = H - pad.top - pad.bottom

  const minY = history[0].year
  const maxY = history[history.length - 1].year
  const minElo = Math.floor((Math.min(...history.map((h) => h.elo)) - 40) / 50) * 50
  const maxElo = Math.ceil((Math.max(...history.map((h) => h.elo)) + 40) / 50) * 50

  const xOf = (y) =>
    maxY === minY ? pad.left + innerW / 2 : pad.left + ((y - minY) / (maxY - minY)) * innerW
  const yOf = (e) => pad.top + innerH - ((e - minElo) / Math.max(1, maxElo - minElo)) * innerH
  const linePath = history
    .map((d, i) => `${i === 0 ? 'M' : 'L'}${xOf(d.year).toFixed(1)},${yOf(d.elo).toFixed(1)}`)
    .join(' ')

  const hoverPoint = hoverIdx !== null ? history[hoverIdx] : null
  const colW = history.length > 1 ? innerW / Math.max(1, maxY - minY) : innerW

  const tipW = 148
  const tipH = 60
  const hoverX = hoverPoint ? xOf(hoverPoint.year) : 0
  const tipX = hoverX + 12 + tipW > W - pad.right ? hoverX - tipW - 12 : hoverX + 12
  const tipY = pad.top + 6

  return (
    <div className="top-rule-note" style={{ marginTop: 18, marginBottom: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
        <div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11.5, color: 'var(--accent)' }}>
            PLAYER TRAJECTORY · {NATION_ZH[latest.nationality] || latest.nationality} ·{' '}
            {latest.gender === 'F' ? '女棋手' : '男棋手'} · 每年 1 月等级分
          </div>
          <h3 style={{ margin: '4px 0 6px', fontSize: 20 }}>{playerName}</h3>
        </div>
        <button className="tab-btn" onClick={onClose} aria-label="关闭棋手曲线" style={{ padding: 4 }}>
          <X size={16} />
        </button>
      </div>

      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '8px 28px',
          fontSize: 13,
          fontFamily: 'var(--font-mono)',
          marginBottom: 14,
          color: 'var(--muted)',
        }}
      >
        <span>
          巅峰 Elo：<strong style={{ color: 'var(--ink)' }}>{peakEloRow.elo}</strong> ({peakEloRow.year}.01)
        </span>
        <span>
          最高排名：<strong style={{ color: 'var(--ink)' }}>#{peakRankRow.rank}</strong> ({peakRankRow.year}.01)
        </span>
        <span>
          进入前百：<strong style={{ color: 'var(--ink)' }}>{history.length}</strong> 年 ({minY}–{maxY})
        </span>
      </div>

      <svg
        viewBox={`0 0 ${W} ${H}`}
        style={{ width: '100%', height: 'auto', display: 'block', userSelect: 'none' }}
        onMouseLeave={() => setHoverIdx(null)}
      >
        {[minElo, Math.round((minElo + maxElo) / 2), maxElo].map((val) => (
          <g key={val}>
            <line
              x1={pad.left}
              y1={yOf(val)}
              x2={W - pad.right}
              y2={yOf(val)}
              stroke="var(--hairline)"
              strokeDasharray="2 3"
            />
            <text
              x={pad.left - 8}
              y={yOf(val) + 4}
              textAnchor="end"
              fontSize="11"
              fill="var(--muted)"
              fontFamily="var(--font-mono)"
            >
              {val}
            </text>
          </g>
        ))}

        {hoverPoint && (
          <line
            x1={hoverX}
            y1={pad.top}
            x2={hoverX}
            y2={pad.top + innerH}
            stroke="var(--ink)"
            strokeWidth="1"
            strokeDasharray="3 3"
            opacity="0.5"
          />
        )}

        {history.length > 1 && (
          <path d={linePath} fill="none" stroke="var(--accent)" strokeWidth="2.2" strokeLinejoin="round" />
        )}

        {history.map((d, i) => (
          <circle
            key={d.year}
            cx={xOf(d.year)}
            cy={yOf(d.elo)}
            r={hoverIdx === i ? '5' : '3.2'}
            fill={hoverIdx === i ? 'var(--accent)' : 'var(--ink)'}
            stroke="var(--bg)"
            strokeWidth="1.2"
          />
        ))}

        <text x={xOf(minY)} y={H - 6} textAnchor="middle" fontSize="11" fill="var(--muted)" fontFamily="var(--font-mono)">
          {minY}
        </text>
        {maxY !== minY && (
          <text x={xOf(maxY)} y={H - 6} textAnchor="middle" fontSize="11" fill="var(--muted)" fontFamily="var(--font-mono)">
            {maxY}
          </text>
        )}

        {hoverPoint && (
          <g style={{ pointerEvents: 'none' }}>
            <rect
              x={tipX}
              y={tipY}
              width={tipW}
              height={tipH}
              fill="var(--bg)"
              stroke="var(--ink)"
              strokeWidth="1"
              opacity="0.96"
            />
            <text x={tipX + 10} y={tipY + 18} fontSize="11.5" fontWeight="700" fill="var(--ink)" fontFamily="var(--font-mono)">
              {hoverPoint.year} 年 1 月
            </text>
            <text x={tipX + 10} y={tipY + 36} fontSize="11.5" fill="var(--muted)" fontFamily="var(--font-mono)">
              世界排名：<tspan fontWeight="700" fill="var(--ink)">#{hoverPoint.rank}</tspan>
            </text>
            <text x={tipX + 10} y={tipY + 51} fontSize="11.5" fill="var(--muted)" fontFamily="var(--font-mono)">
              Elo 分数：<tspan fontWeight="700" fill="var(--accent)">{hoverPoint.elo}</tspan>
            </text>
          </g>
        )}

        {history.map((d, i) => (
          <rect
            key={`hit-${d.year}`}
            x={xOf(d.year) - Math.max(colW / 2, 10)}
            y={pad.top}
            width={Math.max(colW, 20)}
            height={innerH}
            fill="transparent"
            style={{ cursor: 'pointer' }}
            onMouseEnter={() => setHoverIdx(i)}
            onClick={() => onSelectYear(d.year)}
          />
        ))}
      </svg>
    </div>
  )
}

export default function GoRatingsExplorer() {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [year, setYear] = useState(2026)
  const [nation, setNation] = useState('ALL')
  const [gender, setGender] = useState('ALL')
  const [query, setQuery] = useState('')
  const [selectedPlayer, setSelectedPlayer] = useState('Shin Jinseo')

  useEffect(() => {
    let alive = true
    const csvUrl = import.meta.env.DEV
      ? '/data/goratings_top100_by_year.csv'
      : new URL('../data/goratings_top100_by_year.csv', import.meta.url).href
    fetch(csvUrl)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        return res.text()
      })
      .then((txt) => {
        if (!alive) return
        setRows(parseCsv(txt))
        setLoading(false)
      })
      .catch((err) => {
        if (!alive) return
        setError(String(err))
        setLoading(false)
      })
    return () => {
      alive = false
    }
  }, [])

  const stats = useMemo(() => {
    if (rows.length === 0) return null
    const uniquePlayers = new Set(rows.map((r) => r.name)).size
    const peak = rows.reduce((best, r) => (r.elo > best.elo ? r : best), rows[0])
    const years = new Set(rows.map((r) => r.year)).size
    return { uniquePlayers, peak, years }
  }, [rows])

  const tableRows = useMemo(() => {
    const q = query.trim().toLowerCase()
    return rows
      .filter((r) => (q ? true : r.year === year))
      .filter((r) => {
        if (nation === 'ALL') return true
        return classifyRegion(r) === nation
      })
      .filter((r) => (gender === 'ALL' ? true : r.gender === gender))
      .filter((r) => (q ? r.name.toLowerCase().includes(q) || r.nationality.toLowerCase().includes(q) : true))
      .sort((a, b) => (q ? b.year - a.year || a.rank - b.rank : a.rank - b.rank))
      .slice(0, 120)
  }, [rows, year, nation, gender, query])

  if (loading) {
    return <p style={{ padding: '32px 0', color: 'var(--muted)' }}>正在载入 GoRatings 1980–2026 历史数据（4,700 条）...</p>
  }

  if (error) {
    return <p style={{ padding: '32px 0', color: '#b91c1c' }}>数据加载失败：{error}</p>
  }

  return (
    <div style={{ paddingTop: 12, paddingBottom: 40 }}>
      {stats && (
        <div
          className="kpi-strip"
          style={{
            borderTopColor: 'var(--ink)',
            borderBottomColor: 'var(--hairline)',
            marginTop: 8,
            marginBottom: 24,
          }}
        >
          <div className="kpi-cell" style={{ borderRightColor: 'var(--hairline)' }}>
            <div className="kpi-num" style={{ color: 'var(--ink)' }}>
              {stats.years}
            </div>
            <div className="kpi-lbl" style={{ color: 'var(--muted)' }}>
              覆盖年份（1980–2026 每年 1 月）
            </div>
          </div>
          <div className="kpi-cell" style={{ borderRightColor: 'var(--hairline)' }}>
            <div className="kpi-num" style={{ color: 'var(--ink)' }}>
              {rows.length.toLocaleString()}
            </div>
            <div className="kpi-lbl" style={{ color: 'var(--muted)' }}>
              年度前百总记录
            </div>
          </div>
          <div className="kpi-cell" style={{ borderRightColor: 'var(--hairline)' }}>
            <div className="kpi-num" style={{ color: 'var(--ink)' }}>
              {stats.uniquePlayers}
            </div>
            <div className="kpi-lbl" style={{ color: 'var(--muted)' }}>
              累计上榜棋手（人）
            </div>
          </div>
          <div className="kpi-cell" style={{ borderRightColor: 'var(--hairline)' }}>
            <div className="kpi-num" style={{ color: 'var(--ink)' }}>
              {stats.peak.elo}
            </div>
            <div className="kpi-lbl" style={{ color: 'var(--muted)' }}>
              历史最高分 · {stats.peak.name} ({stats.peak.year}.01)
            </div>
          </div>
        </div>
      )}

      <NationTrendChart rows={rows} selectedYear={year} onSelectYear={setYear} />

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', marginBottom: 8 }}>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--muted)' }}>
          棋手 Elo 曲线速查（也可点击下表任意棋手）：
        </span>
        {QUICK_PLAYERS.map((name) => (
          <button
            key={name}
            className={`tab-btn ${selectedPlayer === name ? 'active' : ''}`}
            onClick={() => setSelectedPlayer(name)}
          >
            {name}
          </button>
        ))}
      </div>

      {selectedPlayer && (
        <PlayerTrajectory
          playerName={selectedPlayer}
          rows={rows}
          onClose={() => setSelectedPlayer('')}
          onSelectYear={setYear}
        />
      )}

      <div className="section-bar" style={{ marginTop: 28, marginBottom: 8 }}>
        <h3>{query.trim() ? `跨年份检索结果（${tableRows.length} 条）` : `${year} 年 1 月世界围棋前 100 榜单`}</h3>
        <a
          href="https://github.com/ytzmzmq/goratings_history_data"
          target="_blank"
          rel="noreferrer"
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: 12,
            color: 'var(--accent)',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
          }}
        >
          数据源：goratings_history_data <ExternalLink size={12} />
        </a>
      </div>

      <div className="toolbar" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 12 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <label style={{ fontFamily: 'var(--font-mono)', fontSize: 13, fontWeight: 700 }}>
              年份：{year} 年 1 月
            </label>
            <input
              type="range"
              min={1980}
              max={2026}
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              style={{ width: 220, accentColor: 'var(--accent)' }}
            />
            <div className="tab-group">
              {[1980, 1990, 2000, 2010, 2020, 2026].map((y) => (
                <button key={y} className={`tab-btn ${year === y ? 'active' : ''}`} onClick={() => setYear(y)}>
                  {y}
                </button>
              ))}
            </div>
          </div>

          <div className="search-box">
            <Search size={14} />
            <input
              placeholder="跨 47 年检索棋手英文名..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20, alignItems: 'center' }}>
          <div className="tab-group">
            {[
              { id: 'ALL', label: '全部地区' },
              { id: 'China', label: '中国' },
              { id: 'Korea', label: '韩国' },
              { id: 'Japan', label: '日本' },
              { id: 'Taiwan', label: '中国台湾' },
              { id: 'Other', label: '其他' },
            ].map((n) => (
              <button key={n.id} className={`tab-btn ${nation === n.id ? 'active' : ''}`} onClick={() => setNation(n.id)}>
                {n.label}
              </button>
            ))}
          </div>
          <div className="tab-group">
            {[
              { id: 'ALL', label: '全部性别' },
              { id: 'M', label: '男棋手' },
              { id: 'F', label: '女棋手' },
            ].map((g) => (
              <button key={g.id} className={`tab-btn ${gender === g.id ? 'active' : ''}`} onClick={() => setGender(g.id)}>
                {g.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="table-scroll">
        <table className="editorial-table">
          <thead>
            <tr>
              {query.trim() && <th className="num">年份</th>}
              <th className="num">排名</th>
              <th>棋手</th>
              <th>国籍 / 地区</th>
              <th>性别</th>
              <th className="num">Elo 等级分</th>
            </tr>
          </thead>
          <tbody>
            {tableRows.map((r) => (
              <tr
                key={`${r.year}-${r.rank}-${r.name}`}
                onClick={() => setSelectedPlayer(r.name)}
                style={{ cursor: 'pointer' }}
                title="点击查看该棋手历年 Elo 曲线"
              >
                {query.trim() && <td className="num">{r.year}</td>}
                <td className="num">
                  <strong>#{r.rank}</strong>
                </td>
                <td>
                  <strong>{r.name}</strong>
                </td>
                <td>
                  <span className="status-label">
                    <span
                      className="status-dot"
                      style={{ background: NATION_COLORS[r.nationality] || '#64748b' }}
                    />
                    {NATION_ZH[r.nationality] || r.nationality}
                  </span>
                </td>
                <td style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--muted)' }}>
                  {r.gender === 'F' ? 'F · 女' : 'M · 男'}
                </td>
                <td className="num">
                  <strong>{r.elo}</strong>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
