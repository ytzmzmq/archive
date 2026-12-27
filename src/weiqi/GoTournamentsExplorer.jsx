import { useEffect, useMemo, useState } from 'react'
import { Search, X } from 'lucide-react'
import TournamentBracketView from './TournamentBracketView'
import { extractEditionNum, extractStartYear, getMatchPlayers, unpackRows } from './bracketUtils'

const MORANDI = ['#4A6FA5', '#C06C54', '#5B8E7D', '#C69C53', '#7A6888', '#5E7A8A', '#8C6239', '#7F8C8D']

const QUICK_PLAYERS = [
  '柯洁',
  '朴廷桓',
  '李世石',
  '古力',
  '申真谞',
  '陈耀烨',
  '唐韦星',
  '时越',
  '芈昱廷',
  '崔精',
  '於之莹',
]

const EDITION_FILTERS = [
  { id: '一类世界大赛', label: '一类世界大赛' },
  { id: '二类世界赛', label: '二类世界赛' },
  { id: '世界女子与团体', label: '女子与团体' },
  { id: '日本七大棋战', label: '日本七大棋战' },
  { id: '国内职业棋战', label: '中韩日台国内赛' },
  { id: '职业联赛', label: '职业联赛' },
  { id: '业余与青少年', label: '业余与青少年' },
  { id: '人机大战', label: '人机大战' },
  { id: '全部', label: '全部（498届）' },
]

function formatResult(res) {
  if (!res) return '—'
  if (res === 'Void') return '无胜负（四劫循环）'
  return res
}

// Wide 960px SVG Chart 1: Tier-1 World Championship Title & Finalist Ranking (2010-2020)
function Tier1ChampionsChart({ editions, onJumpToPlayer }) {
  const ranked = useMemo(() => {
    const map = new Map()
    for (const e of editions) {
      if (e.level !== '一类世界大赛') continue
      if (e.champion) {
        if (!map.has(e.champion)) map.set(e.champion, { name: e.champion, titles: 0, runnerUps: 0 })
        map.get(e.champion).titles += 1
      }
      if (e.runnerUp) {
        if (!map.has(e.runnerUp)) map.set(e.runnerUp, { name: e.runnerUp, titles: 0, runnerUps: 0 })
        map.get(e.runnerUp).runnerUps += 1
      }
    }
    return Array.from(map.values())
      .filter((d) => d.titles > 0)
      .sort((a, b) => b.titles - a.titles || b.runnerUps - a.runnerUps || a.name.localeCompare(b.name, 'zh-CN'))
      .slice(0, 14)
  }, [editions])

  if (!ranked.length) return null

  const W = 960
  const rowH = 28
  const pad = { top: 28, right: 90, bottom: 34, left: 108 }
  const innerW = W - pad.left - pad.right
  const H = pad.top + ranked.length * rowH + pad.bottom
  const maxVal = Math.max(...ranked.map((d) => d.titles + d.runnerUps), 8)
  const xOf = (v) => pad.left + (v / maxVal) * innerW
  const ticks = Array.from({ length: maxVal + 1 }, (_, i) => i).filter((i) => i % 2 === 0 || i === maxVal)

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: 10, marginBottom: 8 }}>
        <div style={{ fontSize: 12.5, color: 'var(--muted)', fontFamily: 'var(--font-mono)' }}>
          口径：10项一类世界大赛共47届（含2020前开赛跨年终局届次），点击棋手可跳转战绩页
        </div>
        <div style={{ display: 'flex', gap: 16, fontSize: 12, fontFamily: 'var(--font-mono)', color: 'var(--muted)' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <span style={{ width: 10, height: 10, background: '#4A6FA5', display: 'inline-block' }} />
            冠军
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <span style={{ width: 10, height: 10, background: '#C69C53', display: 'inline-block' }} />
            亚军
          </span>
        </div>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto', display: 'block' }} role="img" aria-label="2010至2020年一类世界大赛棋手冠亚军排行">
        {ticks.map((t) => {
          const x = xOf(t)
          return (
            <g key={t}>
              <line x1={x} x2={x} y1={pad.top} y2={H - pad.bottom} stroke="#dcd2c0" strokeDasharray="3 3" strokeWidth="1" />
              <line x1={x} x2={x} y1={H - pad.bottom} y2={H - pad.bottom + 5} stroke="#2C3E50" strokeWidth="1.2" />
              <text x={x} y={H - pad.bottom + 18} textAnchor="middle" fontSize="11.5" fill="#5c554b" fontFamily="var(--font-mono)">
                {t}
              </text>
            </g>
          )
        })}

        {/* L-axis */}
        <line x1={pad.left} x2={pad.left} y1={pad.top} y2={H - pad.bottom} stroke="#2C3E50" strokeWidth="1.3" />
        <line x1={pad.left} x2={W - pad.right} y1={H - pad.bottom} y2={H - pad.bottom} stroke="#2C3E50" strokeWidth="1.3" />

        {ranked.map((d, i) => {
          const y = pad.top + i * rowH + 5
          const bh = rowH - 10
          const wTitle = (d.titles / maxVal) * innerW
          const wRun = (d.runnerUps / maxVal) * innerW
          return (
            <g key={d.name} style={{ cursor: 'pointer' }} onClick={() => onJumpToPlayer(d.name)}>
              <text
                x={pad.left - 10}
                y={y + bh / 2 + 4}
                textAnchor="end"
                fontSize="12.5"
                fontWeight="600"
                fill="#191714"
              >
                {d.name}
              </text>
              <rect x={pad.left} y={y} width={wTitle} height={bh} fill="#4A6FA5" />
              {d.runnerUps > 0 && (
                <rect x={pad.left + wTitle} y={y} width={wRun} height={bh} fill="#C69C53" />
              )}
              <text
                x={pad.left + wTitle + wRun + 8}
                y={y + bh / 2 + 4}
                fontSize="11.5"
                fontFamily="var(--font-mono)"
                fill="#5c554b"
              >
                {d.titles}冠{d.runnerUps > 0 ? ` ${d.runnerUps}亚` : ''}
              </text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}

// Wide 960px SVG Chart 2: Yearly Tier-1 & Tier-2 World Championships Distribution (Bar + Line)
function YearlyEditionsChart({ editions }) {
  const series = useMemo(() => {
    const byYr = new Map()
    for (let y = 2010; y <= 2020; y++) byYr.set(y, { year: y, tier1: 0, tier2: 0, total: 0 })
    for (const e of editions) {
      if (e.level !== '一类世界大赛' && e.level !== '二类世界赛') continue
      const y = extractStartYear(e.year)
      if (!byYr.has(y)) continue
      const entry = byYr.get(y)
      if (e.level === '一类世界大赛') entry.tier1 += 1
      else entry.tier2 += 1
      entry.total += 1
    }
    return Array.from(byYr.values())
  }, [editions])

  const W = 960
  const H = 270
  const pad = { top: 28, right: 32, bottom: 36, left: 48 }
  const innerW = W - pad.left - pad.right
  const innerH = H - pad.top - pad.bottom
  const maxY = Math.max(...series.map((d) => d.total), 10)
  const stepX = innerW / series.length
  const barW = Math.min(36, stepX * 0.48)
  const yOf = (v) => pad.top + innerH - (v / maxY) * innerH
  const ticksY = [0, 2, 4, 6, 8, 10].filter((v) => v <= maxY + 1)

  const linePath = series
    .map((d, i) => {
      const cx = pad.left + i * stepX + stepX / 2
      return `${i === 0 ? 'M' : 'L'}${cx.toFixed(1)},${yOf(d.total).toFixed(1)}`
    })
    .join(' ')

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: 10, marginBottom: 8 }}>
        <div style={{ fontSize: 12.5, color: 'var(--muted)', fontFamily: 'var(--font-mono)' }}>
          口径：按赛事开赛年份归属统计（含一类世界大赛与二类世界赛年度举办节奏）
        </div>
        <div style={{ display: 'flex', gap: 16, fontSize: 12, fontFamily: 'var(--font-mono)', color: 'var(--muted)' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <span style={{ width: 10, height: 10, background: '#4A6FA5', display: 'inline-block' }} />
            一类世界大赛
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <span style={{ width: 10, height: 10, background: '#5B8E7D', display: 'inline-block' }} />
            二类世界赛
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <span style={{ width: 14, height: 2, background: '#C06C54', display: 'inline-block' }} />
            年度合计
          </span>
        </div>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto', display: 'block' }} role="img" aria-label="2010至2020年世界大赛年度届次演变">
        {ticksY.map((t) => {
          const y = yOf(t)
          return (
            <g key={t}>
              <line x1={pad.left} x2={W - pad.right} y1={y} y2={y} stroke="#dcd2c0" strokeDasharray="3 3" strokeWidth="1" />
              <line x1={pad.left - 5} x2={pad.left} y1={y} y2={y} stroke="#2C3E50" strokeWidth="1.2" />
              <text x={pad.left - 10} y={y + 4} textAnchor="end" fontSize="11.5" fill="#5c554b" fontFamily="var(--font-mono)">
                {t}
              </text>
            </g>
          )
        })}

        <line x1={pad.left} x2={pad.left} y1={pad.top} y2={H - pad.bottom} stroke="#2C3E50" strokeWidth="1.3" />
        <line x1={pad.left} x2={W - pad.right} y1={H - pad.bottom} y2={H - pad.bottom} stroke="#2C3E50" strokeWidth="1.3" />

        {series.map((d, i) => {
          const cx = pad.left + i * stepX + stepX / 2
          const x = cx - barW / 2
          const h1 = (d.tier1 / maxY) * innerH
          const h2 = (d.tier2 / maxY) * innerH
          const y1 = H - pad.bottom - h1
          const y2 = y1 - h2
          return (
            <g key={d.year}>
              <rect x={x} y={y1} width={barW} height={h1} fill="#4A6FA5" />
              <rect x={x} y={y2} width={barW} height={h2} fill="#5B8E7D" />
              <text x={cx} y={H - pad.bottom + 18} textAnchor="middle" fontSize="11.5" fill="#5c554b" fontFamily="var(--font-mono)">
                {d.year}
              </text>
            </g>
          )
        })}

        <path d={linePath} fill="none" stroke="#C06C54" strokeWidth="2.2" />
        {series.map((d, i) => {
          const cx = pad.left + i * stepX + stepX / 2
          const cy = yOf(d.total)
          return (
            <g key={`pt-${d.year}`}>
              <circle cx={cx} cy={cy} r="3.5" fill="#C06C54" />
              <text x={cx} y={cy - 8} textAnchor="middle" fontSize="11" fontWeight="700" fill="#2C3E50" fontFamily="var(--font-mono)">
                {d.total}
              </text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}

function sameCwqlTeam(a, b) {
  if (!a || !b) return false
  const na = String(a).replace(/队$/, '').trim()
  const nb = String(b).replace(/队$/, '').trim()
  return na === nb || na.includes(nb) || nb.includes(na)
}

// Wide 960px SVG Chart 3: CWQL Round-by-Round Points Trajectory (2010-2020 full 11 seasons)
function CwqlRoundChart({ cwqlRounds, season, highlightTeam, onSelectTeam }) {
  const sData = cwqlRounds?.[String(season)]
  if (!sData || !sData.teams?.length) {
    return null
  }

  const { rounds, teams } = sData
  const W = 960
  const H = 310
  const pad = { top: 20, right: 150, bottom: 38, left: 48 }
  const innerW = W - pad.left - pad.right
  const innerH = H - pad.top - pad.bottom

  let maxPts = 10
  for (const t of teams) {
    for (const v of t.pts) {
      if (typeof v === 'number' && v > maxPts) maxPts = v
    }
  }
  maxPts = Math.ceil(maxPts / 10) * 10

  const xOf = (idx) => pad.left + (idx / Math.max(1, rounds.length - 1)) * innerW
  const yOf = (val) => pad.top + innerH - (val / maxPts) * innerH
  const ticksY = Array.from({ length: 6 }, (_, i) => Math.round((maxPts * i) / 5))
  const stepLabel = rounds.length > 20 ? 3 : rounds.length > 12 ? 2 : 1

  const matchedTeam =
    (highlightTeam && teams.find((t) => sameCwqlTeam(t.team, highlightTeam))) || teams[0]
  const activeName = matchedTeam?.team || ''

  return (
    <div style={{ marginBottom: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: 10, marginBottom: 8 }}>
        <div style={{ fontSize: 12.5, color: 'var(--muted)', fontFamily: 'var(--font-mono)' }}>
          {season}赛季中国围甲逐轮累计场分走势（共{rounds.length}轮，点击下方队伍名、折线或总榜行切换高亮）
        </div>
        {activeName && (
          <div style={{ fontSize: 12.5, fontFamily: 'var(--font-mono)', color: 'var(--ink)' }}>
            当前高亮：<strong style={{ color: '#b83324' }}>{activeName}</strong>
          </div>
        )}
      </div>

      {/* Quick team highlight selector strip */}
      <div className="tab-group" style={{ gap: '2px 10px', marginBottom: 8 }}>
        {teams.map((t) => {
          const isAct = t.team === activeName
          return (
            <button
              key={t.team}
              className={`tab-btn ${isAct ? 'active' : ''}`}
              onClick={() => onSelectTeam(t.team)}
              style={{ fontSize: 11.5, padding: '2px 0' }}
            >
              {t.team.replace(/队$/, '')}
            </button>
          )
        })}
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto', display: 'block' }} role="img" aria-label={`${season}年中国围甲按轮次积分变化折线图`}>
        {ticksY.map((t) => {
          const y = yOf(t)
          return (
            <g key={t}>
              <line x1={pad.left} x2={W - pad.right} y1={y} y2={y} stroke="#dcd2c0" strokeDasharray="3 3" strokeWidth="1" />
              <line x1={pad.left - 5} x2={pad.left} y1={y} y2={y} stroke="#2C3E50" strokeWidth="1.2" />
              <text x={pad.left - 10} y={y + 4} textAnchor="end" fontSize="11" fill="#5c554b" fontFamily="var(--font-mono)">
                {t}
              </text>
            </g>
          )
        })}

        {rounds.map((rLbl, i) => {
          if (i !== 0 && i !== rounds.length - 1 && i % stepLabel !== 0) return null
          const x = xOf(i)
          return (
            <g key={rLbl}>
              <line x1={x} x2={x} y1={H - pad.bottom} y2={H - pad.bottom + 5} stroke="#2C3E50" strokeWidth="1.1" />
              <text x={x} y={H - pad.bottom + 18} textAnchor="middle" fontSize="10.5" fill="#5c554b" fontFamily="var(--font-mono)">
                {rLbl.replace('第', '').replace('轮', '')}
              </text>
            </g>
          )
        })}

        <line x1={pad.left} x2={pad.left} y1={pad.top} y2={H - pad.bottom} stroke="#2C3E50" strokeWidth="1.3" />
        <line x1={pad.left} x2={W - pad.right} y1={H - pad.bottom} y2={H - pad.bottom} stroke="#2C3E50" strokeWidth="1.3" />

        {/* Non-highlighted lines with wide invisible click targets */}
        {teams.map((t, idx) => {
          if (t.team === activeName) return null
          const pts = t.pts
            .map((v, i) => (typeof v === 'number' ? `${i === 0 ? 'M' : 'L'}${xOf(i).toFixed(1)},${yOf(v).toFixed(1)}` : ''))
            .filter(Boolean)
            .join(' ')
          const isTop3 = t.rank <= 3
          return (
            <g key={t.team} style={{ cursor: 'pointer' }} onClick={() => onSelectTeam(t.team)}>
              <path
                d={pts}
                fill="none"
                stroke={isTop3 ? MORANDI[idx % MORANDI.length] : '#bfb6a5'}
                strokeWidth={isTop3 ? 1.5 : 1}
                opacity={isTop3 ? 0.65 : 0.45}
              />
              <path d={pts} fill="none" stroke="transparent" strokeWidth="9" />
            </g>
          )
        })}

        {/* Highlighted line on top */}
        {matchedTeam && (() => {
          const validPts = matchedTeam.pts
            .map((v, i) => (typeof v === 'number' ? { i, v } : null))
            .filter(Boolean)
          if (!validPts.length) return null
          const dStr = validPts
            .map((p, idx) => `${idx === 0 ? 'M' : 'L'}${xOf(p.i).toFixed(1)},${yOf(p.v).toFixed(1)}`)
            .join(' ')
          const last = validPts[validPts.length - 1]
          return (
            <g key={`hl-${matchedTeam.team}`}>
              <path d={dStr} fill="none" stroke="#b83324" strokeWidth="2.6" />
              {validPts.map((p) => (
                <circle key={p.i} cx={xOf(p.i)} cy={yOf(p.v)} r="2.6" fill="#b83324" />
              ))}
              <text
                x={xOf(last.i) + 8}
                y={yOf(last.v) + 4}
                fontSize="11.5"
                fontWeight="700"
                fill="#b83324"
              >
                {matchedTeam.team.length > 9 ? matchedTeam.team.slice(0, 9) + '…' : matchedTeam.team} ({last.v}分)
              </text>
            </g>
          )
        })()}
      </svg>
    </div>
  )
}

// Wide 960px Editorial SVG Stepladder Playoff Bracket for 2019 & 2020 CWQL
function CwqlPlayoffDiagram({ playoff, season }) {
  const [zone, setZone] = useState('championship') // championship | relegation
  if (!playoff) return null

  const renderMatchBox = (x, y, w, h, m, mode) => {
    const t1Win = mode === 'championship' ? m.winner === m.t1 : m.safe === m.t1
    const t2Win = mode === 'championship' ? m.winner === m.t2 : m.safe === m.t2
    const shortName = (n) => {
      const clean = String(n || '').replace(/队$/, '')
      return clean.length > 8 ? clean.slice(0, 8) + '…' : clean
    }
    const half = h / 2
    return (
      <g>
        <rect x={x} y={y} width={w} height={h} fill="#f8f4ec" stroke="#c6bca8" strokeWidth="1.1" />
        <line x1={x} x2={x + w} y1={y + half} y2={y + half} stroke="#ddd4c4" strokeWidth="0.9" />
        <text x={x + 6} y={y + 15} fontSize="11" fontFamily="var(--font-mono)" fill="#8c8273">
          {m.s1}
        </text>
        <text
          x={x + 30}
          y={y + 15}
          fontSize="11.5"
          fontWeight={t1Win ? 700 : 400}
          fill={t1Win ? '#191714' : '#787166'}
        >
          {shortName(m.t1)}
        </text>
        <text x={x + 6} y={y + half + 15} fontSize="11" fontFamily="var(--font-mono)" fill="#8c8273">
          {m.s2}
        </text>
        <text
          x={x + 30}
          y={y + half + 15}
          fontSize="11.5"
          fontWeight={t2Win ? 700 : 400}
          fill={t2Win ? '#191714' : '#787166'}
        >
          {shortName(m.t2)}
        </text>
        <text
          x={x + w - 6}
          y={y + half + 4}
          textAnchor="end"
          fontSize="10.5"
          fontFamily="var(--font-mono)"
          fontWeight="700"
          fill={mode === 'championship' ? '#8c6239' : '#4A6FA5'}
        >
          {m.score}
        </text>
      </g>
    )
  }

  return (
    <div style={{ marginBottom: 28 }}>
      <div className="section-bar" style={{ marginBottom: 10 }}>
        <div>
          <h3>{season}赛季季后赛阶梯对阵图</h3>
          <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 3 }}>{playoff.subtitle}</div>
        </div>
        <div className="tab-group">
          <button
            className={`tab-btn ${zone === 'championship' ? 'active' : ''}`}
            onClick={() => setZone('championship')}
          >
            争冠区（前8名）
          </button>
          <button
            className={`tab-btn ${zone === 'relegation' ? 'active' : ''}`}
            onClick={() => setZone('relegation')}
          >
            保级区（后8名）
          </button>
        </div>
      </div>

      {zone === 'championship' ? (() => {
        const ch = playoff.championship
        const W = 960
        const H = 264
        const boxW = 204
        const boxH = 44
        const colX = [10, 250, 490, 736]
        const yUp = 58
        const yLo = 152
        const yFin = (yUp + yLo) / 2
        return (
          <div>
            <div className="bracket-scroll" style={{ paddingBottom: 10 }}>
              <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', minWidth: 820, height: 'auto', display: 'block' }} role="img" aria-label={`${season}年围甲季后赛争冠区对阵图`}>
                {ch.rounds.map((lbl, i) => (
                  <g key={lbl}>
                    <text x={colX[i] + boxW / 2} y={18} textAnchor="middle" fontSize="11.5" fontWeight="700" fill={i === 3 ? '#8c6239' : '#5c554b'} fontFamily="var(--font-mono)">
                      {lbl}
                    </text>
                    <line x1={colX[i]} x2={colX[i] + boxW} y1={25} y2={25} stroke={i === 3 ? '#8c6239' : '#191714'} strokeWidth={i === 3 ? 2 : 1.3} />
                  </g>
                ))}

                {/* Stepladder connectors */}
                <line x1={colX[0] + boxW} x2={colX[1]} y1={yUp + boxH / 2} y2={yUp + boxH / 2} stroke="#8c6239" strokeWidth="1.4" />
                <line x1={colX[1] + boxW} x2={colX[2]} y1={yUp + boxH / 2} y2={yUp + boxH / 2} stroke="#8c6239" strokeWidth="1.4" />
                <line x1={colX[0] + boxW} x2={colX[1]} y1={yLo + boxH / 2} y2={yLo + boxH / 2} stroke="#8c6239" strokeWidth="1.4" />
                <line x1={colX[1] + boxW} x2={colX[2]} y1={yLo + boxH / 2} y2={yLo + boxH / 2} stroke="#8c6239" strokeWidth="1.4" />
                {/* Semis -> Final elbow */}
                <path
                  d={`M${colX[2] + boxW},${yUp + boxH / 2} H${colX[2] + boxW + 22} V${yFin + boxH / 2} H${colX[3]}`}
                  fill="none"
                  stroke="#8c6239"
                  strokeWidth="1.5"
                />
                <path
                  d={`M${colX[2] + boxW},${yLo + boxH / 2} H${colX[2] + boxW + 22} V${yFin + boxH / 2} H${colX[3]}`}
                  fill="none"
                  stroke="#8c6239"
                  strokeWidth="1.5"
                />

                {ch.upper.map((m, i) => (
                  <g key={`u-${i}`}>{renderMatchBox(colX[i], yUp, boxW, boxH, m, 'championship')}</g>
                ))}
                {ch.lower.map((m, i) => (
                  <g key={`l-${i}`}>{renderMatchBox(colX[i], yLo, boxW, boxH, m, 'championship')}</g>
                ))}

                {/* Final box */}
                {renderMatchBox(colX[3], yFin, boxW, boxH, ch.final, 'championship')}
                <text x={colX[3] + boxW / 2} y={yFin + boxH + 18} textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#b83324" fontFamily="var(--font-mono)">
                  总冠军：{ch.final.winner.replace(/队$/, '')}
                </text>

                {/* Placing finals (3rd/4th & 5th/6th) */}
                {ch.placings?.map((pm, idx) => {
                  const px = idx === 0 ? 10 : 340
                  const py = 216
                  return (
                    <g key={pm.label}>
                      <text x={px} y={py + 14} fontSize="11" fontWeight="700" fill="#5c554b" fontFamily="var(--font-mono)">
                        {pm.label}：
                      </text>
                      <text x={px + 78} y={py + 14} fontSize="12" fill="#191714">
                        <tspan fontWeight={pm.winner === pm.t1 ? 700 : 400}>{pm.t1.replace(/队$/, '')}</tspan>
                        {' '}
                        <tspan fontFamily="var(--font-mono)" fill="#8c6239" fontWeight="700">{pm.score}</tspan>
                        {' '}
                        <tspan fontWeight={pm.winner === pm.t2 ? 700 : 400}>{pm.t2.replace(/队$/, '')}</tspan>
                      </text>
                    </g>
                  )
                })}
              </svg>
            </div>
          </div>
        )
      })() : (() => {
        const rel = playoff.relegation
        const W = 960
        const H = 236
        const boxW = 228
        const boxH = 44
        const colX = [10, 290, 570]
        const yUp = 56
        const yLo = 148
        return (
          <div className="bracket-scroll" style={{ paddingBottom: 10 }}>
            <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', minWidth: 820, height: 'auto', display: 'block' }} role="img" aria-label={`${season}年围甲季后赛保级区对阵图`}>
              {rel.rounds.map((lbl, i) => (
                <g key={lbl}>
                  <text x={colX[i] + boxW / 2} y={18} textAnchor="middle" fontSize="11.5" fontWeight="700" fill={i === 2 ? '#C06C54' : '#5c554b'} fontFamily="var(--font-mono)">
                    {lbl}
                  </text>
                  <line x1={colX[i]} x2={colX[i] + boxW} y1={25} y2={25} stroke={i === 2 ? '#C06C54' : '#191714'} strokeWidth={i === 2 ? 2 : 1.3} />
                </g>
              ))}

              {/* Loser-drops connectors */}
              {[yUp, yLo].map((yy) => (
                <g key={yy}>
                  <line x1={colX[0] + boxW} x2={colX[1]} y1={yy + boxH / 2} y2={yy + boxH / 2} stroke="#C06C54" strokeWidth="1.2" strokeDasharray="4 2" />
                  <text x={(colX[0] + boxW + colX[1]) / 2} y={yy + boxH / 2 - 5} textAnchor="middle" fontSize="10" fill="#8c8273" fontFamily="var(--font-mono)">
                    败者落入
                  </text>
                  <line x1={colX[1] + boxW} x2={colX[2]} y1={yy + boxH / 2} y2={yy + boxH / 2} stroke="#C06C54" strokeWidth="1.2" strokeDasharray="4 2" />
                  <text x={(colX[1] + boxW + colX[2]) / 2} y={yy + boxH / 2 - 5} textAnchor="middle" fontSize="10" fill="#8c8273" fontFamily="var(--font-mono)">
                    败者落入
                  </text>
                </g>
              ))}

              {rel.upper.map((m, i) => (
                <g key={`ru-${i}`}>
                  {renderMatchBox(colX[i], yUp, boxW, boxH, m, 'relegation')}
                  <text x={colX[i] + boxW / 2} y={yUp + boxH + 14} textAnchor="middle" fontSize="10.5" fill="#5B8E7D" fontFamily="var(--font-mono)">
                    保级：{m.safe.replace(/队$/, '')}
                  </text>
                </g>
              ))}
              {rel.lower.map((m, i) => (
                <g key={`rl-${i}`}>
                  {renderMatchBox(colX[i], yLo, boxW, boxH, m, 'relegation')}
                  <text x={colX[i] + boxW / 2} y={yLo + boxH + 14} textAnchor="middle" fontSize="10.5" fill="#5B8E7D" fontFamily="var(--font-mono)">
                    保级：{m.safe.replace(/队$/, '')}
                  </text>
                </g>
              ))}

              {/* Relegated teams callout on right */}
              <g>
                <text x={820} y={yUp + 18} fontSize="11" fontWeight="700" fill="#C06C54" fontFamily="var(--font-mono)">
                  降级：
                </text>
                <text x={820} y={yUp + 36} fontSize="12" fontWeight="700" fill="#191714">
                  {rel.upper[2].drop.replace(/队$/, '')}
                </text>
                <text x={820} y={yLo + 18} fontSize="11" fontWeight="700" fill="#C06C54" fontFamily="var(--font-mono)">
                  降级：
                </text>
                <text x={820} y={yLo + 36} fontSize="12" fontWeight="700" fill="#191714">
                  {rel.lower[2].drop.replace(/队$/, '')}
                </text>
              </g>
            </svg>
          </div>
        )
      })()}
    </div>
  )
}

export default function GoTournamentsExplorer() {
  const [raw, setRaw] = useState(null)
  const [chinaRaw, setChinaRaw] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Primary sub-tab inside 大赛档案
  const [subTab, setSubTab] = useState('brackets') // brackets | editions | players | cwql
  const [selectedBracketKey, setSelectedBracketKey] = useState('')

  // Editions view state
  const [edChart, setEdChart] = useState('champions') // champions | yearly
  const [edFilter, setEdFilter] = useState('一类世界大赛')
  const [edQuery, setEdQuery] = useState('')

  // Player & H2H view state
  const [playerQuery, setPlayerQuery] = useState('柯洁')
  const [opponentQuery, setOpponentQuery] = useState('')
  const [matchScope, setMatchScope] = useState('all') // all | tier1 | main | ko

  // CWQL view state
  const [cwqlMode, setCwqlMode] = useState('season') // season | player
  const [cwqlSeason, setCwqlSeason] = useState(2020)
  const [cwqlHighlightTeam, setCwqlHighlightTeam] = useState('')
  const [cwqlPlayerQuery, setCwqlPlayerQuery] = useState('')

  useEffect(() => {
    let alive = true
    const url = import.meta.env.DEV
      ? '/data/go_tournaments_2010_2020.json'
      : new URL('../data/go_tournaments_2010_2020.json', import.meta.url).href
    const chinaUrl = import.meta.env.DEV
      ? '/data/go_china_tournaments_2010_2020.json'
      : new URL('../data/go_china_tournaments_2010_2020.json', import.meta.url).href

    fetch(url)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`)
        return r.json()
      })
      .then((json) => {
        if (!alive) return
        setRaw(json)
        setLoading(false)
      })
      .catch((err) => {
        if (!alive) return
        setError(err.message || '加载失败')
        setLoading(false)
      })

    fetch(chinaUrl)
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (alive && json) setChinaRaw(json)
      })
      .catch(() => {})

    return () => {
      alive = false
    }
  }, [])

  const { editions, matches, cwqlStandings, cwqlRounds, cwqlSeasonsMeta, cwqlPlayoffs, teamArchive, tournamentInfo, meta } = useMemo(() => {
    if (!raw) {
      return {
        editions: [],
        matches: [],
        cwqlStandings: [],
        cwqlRounds: {},
        cwqlSeasonsMeta: {},
        cwqlPlayoffs: {},
        teamArchive: { nongshim: [], superMatches: [] },
        tournamentInfo: {},
        meta: null,
      }
    }
    return {
      editions: unpackRows(raw.editions),
      matches: unpackRows(raw.matches),
      cwqlStandings: unpackRows(raw.cwqlStandings),
      cwqlRounds: raw.cwqlRounds || {},
      cwqlSeasonsMeta: raw.cwqlSeasonsMeta || {},
      cwqlPlayoffs: raw.cwqlPlayoffs || {},
      teamArchive: raw.teamArchive || { nongshim: [], superMatches: [] },
      tournamentInfo: raw.tournamentInfo || {},
      meta: raw.meta || null,
    }
  }, [raw])

  // Build lookup set of editions that have full bracket views so Editions overview can jump directly
  const bracketKeyIndex = useMemo(() => {
    const map = new Map()
    for (const m of matches) {
      if (m.isQual === 1) continue
      if (!['一类世界大赛', '二类世界赛', '世界女子大赛', '世界团体与对抗', '人机大战'].includes(m.level)) continue
      const displayLvl = m.level === '人机大战' ? '世界团体与对抗' : m.level
      const key = `${displayLvl}||${m.tournament}||${m.edition}`
      map.set(`${m.tournament}||${m.edition}`, key)
      // Also support editions table naming like 国手山脉国际围棋赛(世界最强战)
      if (m.tournament === '国手山脉国际围棋赛') {
        map.set(`国手山脉国际围棋赛(世界最强战)||${m.edition}`, key)
      }
    }
    for (const ns of teamArchive?.nongshim || []) {
      const key = `世界团体与对抗||农心辛拉面杯||${ns.edition}`
      map.set(`农心辛拉面杯||${ns.edition}`, key)
      map.set(`农心杯||${ns.edition}`, key)
    }
    for (const sm of teamArchive?.superMatches || []) {
      const key = `世界团体与对抗||${sm.tournament}||${sm.edition}`
      map.set(`${sm.tournament}||${sm.edition}`, key)
    }
    for (const cn of chinaRaw?.editions || []) {
      const key = `${cn.level}||${cn.tournament}||${cn.edition}`
      map.set(`${cn.tournament}||${cn.edition}`, key)
    }
    return map
  }, [matches, teamArchive, chinaRaw])

  const jumpToBracket = (key) => {
    setSelectedBracketKey(key)
    setSubTab('brackets')
  }

  const jumpToPlayer = (name) => {
    setPlayerQuery(name)
    setOpponentQuery('')
    setSubTab('players')
  }

  // Filtered editions (newest to oldest)
  const filteredEditions = useMemo(() => {
    const q = edQuery.trim().toLowerCase()
    return editions
      .filter((e) => {
        if (edFilter === '全部') return true
        if (edFilter === '世界女子与团体') {
          return e.level === '世界女子大赛' || e.level === '世界团体与对抗'
        }
        return e.level === edFilter
      })
      .filter((e) => {
        if (!q) return true
        return (
          e.tournament.toLowerCase().includes(q) ||
          e.champion.toLowerCase().includes(q) ||
          e.runnerUp.toLowerCase().includes(q) ||
          e.year.toLowerCase().includes(q) ||
          e.board.toLowerCase().includes(q)
        )
      })
      .sort(
        (a, b) =>
          extractStartYear(b.year) - extractStartYear(a.year) ||
          extractEditionNum(b.edition) - extractEditionNum(a.edition) ||
          a.tournament.localeCompare(b.tournament, 'zh-CN')
      )
  }, [editions, edFilter, edQuery])

  // Player & H2H computation
  const playerAnalysis = useMemo(() => {
    const p = playerQuery.trim()
    const opp = opponentQuery.trim()
    if (!p) return null

    const scoped = matches.filter((m) => {
      if (matchScope === 'tier1' && m.level !== '一类世界大赛') return false
      if (matchScope === 'main' && m.isQual === 1) return false
      if (matchScope === 'ko' && m.format !== '单败淘汰') return false
      const [a, b] = getMatchPlayers(m)
      const hasP = a === p || b === p || m.winner === p || m.loser === p
      if (!hasP) return false
      if (opp) {
        const hasOpp = a === opp || b === opp || m.winner === opp || m.loser === opp
        return hasOpp
      }
      return true
    })

    scoped.sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')))

    let wins = 0
    let losses = 0
    let voids = 0
    let blackW = 0
    let blackL = 0
    let whiteW = 0
    let whiteL = 0
    const oppStats = new Map()

    for (const m of scoped) {
      if (m.result === 'Void') {
        voids += 1
        continue
      }
      const isWin = m.winner === p
      const isLoss = m.loser === p
      if (isWin) wins += 1
      else if (isLoss) losses += 1

      if (m.colorStatus === '已实证') {
        if (m.black === p) {
          if (isWin) blackW += 1
          else if (isLoss) blackL += 1
        } else if (m.white === p) {
          if (isWin) whiteW += 1
          else if (isLoss) whiteL += 1
        }
      }

      const other = m.winner === p ? m.loser : m.loser === p ? m.winner : ''
      if (other) {
        if (!oppStats.has(other)) oppStats.set(other, { name: other, w: 0, l: 0 })
        if (isWin) oppStats.get(other).w += 1
        else if (isLoss) oppStats.get(other).l += 1
      }
    }

    const tier1Titles = editions.filter((e) => e.level === '一类世界大赛' && e.champion === p).length
    const tier1Finals = editions.filter(
      (e) => e.level === '一类世界大赛' && (e.champion === p || e.runnerUp === p)
    ).length

    const topOpponents = Array.from(oppStats.values())
      .sort((a, b) => b.w + b.l - (a.w + a.l) || b.w - a.w)
      .slice(0, 10)

    return {
      player: p,
      opponent: opp,
      games: scoped,
      wins,
      losses,
      voids,
      winRate: wins + losses > 0 ? ((wins / (wins + losses)) * 100).toFixed(1) : '—',
      blackW,
      blackL,
      blackRate: blackW + blackL > 0 ? ((blackW / (blackW + blackL)) * 100).toFixed(1) : '—',
      whiteW,
      whiteL,
      whiteRate: whiteW + whiteL > 0 ? ((whiteW / (whiteW + whiteL)) * 100).toFixed(1) : '—',
      tier1Titles,
      tier1Finals,
      topOpponents,
    }
  }, [matches, editions, playerQuery, opponentQuery, matchScope])

  // CWQL standings filtered by season or player
  const cwqlSeasons = useMemo(() => {
    return Array.from(new Set(cwqlStandings.map((r) => r.season))).sort((a, b) => b - a)
  }, [cwqlStandings])

  const visibleCwqlRows = useMemo(() => {
    if (cwqlMode === 'player') {
      const q = cwqlPlayerQuery.trim()
      if (!q) return []
      return cwqlStandings
        .filter((r) => r.roster.includes(q))
        .sort((a, b) => b.season - a.season || a.rank - b.rank)
    }
    return cwqlStandings
      .filter((r) => r.season === cwqlSeason)
      .sort((a, b) => a.rank - b.rank)
  }, [cwqlStandings, cwqlMode, cwqlSeason, cwqlPlayerQuery])

  if (loading) {
    return <div style={{ padding: '48px 0', color: 'var(--muted)', fontFamily: 'var(--font-mono)', fontSize: 13 }}>正在载入2010–2020围棋大赛档案数据…</div>
  }

  if (error || !meta) {
    return <div style={{ padding: '48px 0', color: 'var(--accent)', fontSize: 14 }}>大赛档案加载失败：{error}</div>
  }

  return (
    <div style={{ paddingBottom: 64 }}>
      {/* Hairline KPI Strip */}
      <div className="weiqi-kpi-strip">
        <div className="weiqi-kpi-cell">
          <div className="weiqi-kpi-num">{meta.bracketEditionCount + (chinaRaw?.editions?.length || 0)}</div>
          <div className="weiqi-kpi-lbl">世界及中国大赛交互对阵图（届）</div>
        </div>
        <div className="weiqi-kpi-cell">
          <div className="weiqi-kpi-num">{meta.editionCount}</div>
          <div className="weiqi-kpi-lbl">全领域历届冠亚军（65项赛事）</div>
        </div>
        <div className="weiqi-kpi-cell">
          <div className="weiqi-kpi-num">{meta.matchCount.toLocaleString()}</div>
          <div className="weiqi-kpi-lbl">核心逐局对局明细（{meta.playerCount}位棋手）</div>
        </div>
        <div className="weiqi-kpi-cell">
          <div className="weiqi-kpi-num">{meta.cwqlTeamSeasons}</div>
          <div className="weiqi-kpi-lbl">中国围甲官方队季与阵容（11季）</div>
        </div>
      </div>

      {/* Sub-view navigation */}
      <div className="toolbar" style={{ marginBottom: 16 }}>
        <div className="tab-group" style={{ gap: '4px 20px' }}>
          {[
            { id: 'brackets', label: `交互对阵图与赛程（${meta.bracketEditionCount + (chinaRaw?.editions?.length || 0)}届）` },
            { id: 'editions', label: `历届冠亚军总览（${meta.editionCount}届）` },
            { id: 'players', label: '棋手战绩与交手（H2H）' },
            { id: 'cwql', label: '中国围甲总榜与阵容（2010–2020）' },
          ].map((t) => (
            <button
              key={t.id}
              className={`tab-btn ${subTab === t.id ? 'active' : ''}`}
              onClick={() => setSubTab(t.id)}
              style={{ fontSize: 14 }}
            >
              {t.label}
            </button>
          ))}
        </div>
        <span className="section-bar-meta">统计区间：2010–2020</span>
      </div>

      {/* VIEW 1: Interactive Bracket Trees & Full Edition Schedule */}
      {subTab === 'brackets' && (
        <TournamentBracketView
          matches={matches}
          editions={editions}
          tournamentInfo={tournamentInfo}
          teamArchive={teamArchive}
          chinaArchive={chinaRaw}
          selectedKey={selectedBracketKey}
          onSelectKey={setSelectedBracketKey}
          onJumpToPlayer={jumpToPlayer}
        />
      )}

      {/* VIEW 2: Editions Overview + Wide SVG Charts + Click-through to Brackets */}
      {subTab === 'editions' && (
        <div>
          <div className="section-bar" style={{ marginBottom: 12 }}>
            <h2>世界大赛十年格局总览（2010–2020）</h2>
            <div className="tab-group">
              <button
                className={`tab-btn ${edChart === 'champions' ? 'active' : ''}`}
                onClick={() => setEdChart('champions')}
              >
                一类大赛夺冠排行
              </button>
              <button
                className={`tab-btn ${edChart === 'yearly' ? 'active' : ''}`}
                onClick={() => setEdChart('yearly')}
              >
                年度举办届次演变
              </button>
            </div>
          </div>

          <div style={{ marginBottom: 28 }}>
            {edChart === 'champions' ? (
              <Tier1ChampionsChart editions={editions} onJumpToPlayer={jumpToPlayer} />
            ) : (
              <YearlyEditionsChart editions={editions} />
            )}
          </div>

          <div className="toolbar" style={{ paddingTop: 12 }}>
            <div className="tab-group" style={{ gap: '4px 12px' }}>
              {EDITION_FILTERS.map((f) => (
                <button
                  key={f.id}
                  className={`tab-btn ${edFilter === f.id ? 'active' : ''}`}
                  onClick={() => setEdFilter(f.id)}
                >
                  {f.label}
                </button>
              ))}
            </div>
            <div className="search-box">
              <Search size={14} />
              <input
                type="text"
                value={edQuery}
                onChange={(e) => setEdQuery(e.target.value)}
                placeholder="搜赛事 / 棋手 / 年份…"
                aria-label="筛选历届冠亚军"
              />
            </div>
          </div>

          <div style={{ fontSize: 12.5, color: 'var(--muted)', marginBottom: 12, fontFamily: 'var(--font-mono)' }}>
            共匹配{filteredEditions.length}届记录 · 一类世界大赛指应氏杯、三星杯、LG杯、春兰杯、富士通杯、BC信用卡杯、百灵杯、梦百合杯、新奥杯、天府杯10项正式个人世界冠军赛
          </div>

          <div className="table-scroll">
            <table className="editorial-table">
              <thead>
                <tr>
                  <th>年份</th>
                  <th>赛事</th>
                  <th>届次</th>
                  <th>类别</th>
                  <th>冠军</th>
                  <th>比分/结果</th>
                  <th>亚军</th>
                  <th style={{ textAlign: 'right' }}>赛程对阵</th>
                </tr>
              </thead>
              <tbody>
                {filteredEditions.map((e, idx) => {
                  const bKey = bracketKeyIndex.get(`${e.tournament}||${e.edition}`)
                  return (
                    <tr key={`${e.tournament}-${e.edition}-${idx}`}>
                      <td style={{ fontFamily: 'var(--font-mono)', fontSize: 12.5, whiteSpace: 'nowrap' }}>{e.year}</td>
                      <td style={{ fontWeight: 600 }}>{e.tournament}</td>
                      <td style={{ whiteSpace: 'nowrap' }}>{e.edition}</td>
                      <td style={{ fontSize: 12.5, color: 'var(--muted)', whiteSpace: 'nowrap' }}>{e.board}</td>
                      <td style={{ fontWeight: 700 }}>
                        <button className="inline-player-link" onClick={() => jumpToPlayer(e.champion)}>
                          {e.champion}
                        </button>
                      </td>
                      <td style={{ fontFamily: 'var(--font-mono)', fontSize: 12.5, whiteSpace: 'nowrap' }}>{e.score || '—'}</td>
                      <td>
                        {e.runnerUp ? (
                          <button className="inline-player-link" onClick={() => jumpToPlayer(e.runnerUp)}>
                            {e.runnerUp}
                          </button>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                        {bKey ? (
                          <button
                            className="tool-copy-btn"
                            onClick={() => jumpToBracket(bKey)}
                          >
                            对阵图 →
                          </button>
                        ) : (
                          <span style={{ color: 'var(--muted)', fontSize: 12 }}>—</span>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* VIEW 3: Player Stats & Head-to-Head (H2H) */}
      {subTab === 'players' && (
        <div>
          <div className="bracket-filter-row" style={{ marginBottom: 14 }}>
            <span className="bracket-filter-label">常用棋手</span>
            <div className="tab-group" style={{ gap: '4px 12px' }}>
              {QUICK_PLAYERS.map((name) => (
                <button
                  key={name}
                  className={`tab-btn ${playerQuery === name ? 'active' : ''}`}
                  onClick={() => {
                    setPlayerQuery(name)
                    setOpponentQuery('')
                  }}
                >
                  {name}
                </button>
              ))}
            </div>
          </div>

          <div className="toolbar" style={{ paddingTop: 10, gap: 16 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'center' }}>
              <div className="search-box" style={{ minWidth: 180 }}>
                <Search size={14} />
                <input
                  type="text"
                  value={playerQuery}
                  onChange={(e) => setPlayerQuery(e.target.value)}
                  placeholder="输入棋手姓名（如 柯洁）"
                  aria-label="检索棋手"
                />
              </div>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--muted)' }}>VS</span>
              <div className="search-box" style={{ minWidth: 180 }}>
                <Search size={14} />
                <input
                  type="text"
                  value={opponentQuery}
                  onChange={(e) => setOpponentQuery(e.target.value)}
                  placeholder="可选：对手姓名（查H2H）"
                  aria-label="筛选对手"
                />
              </div>
              {opponentQuery && (
                <button className="tool-copy-btn" onClick={() => setOpponentQuery('')}>
                  <X size={12} /> 清除对手
                </button>
              )}
            </div>

            <div className="tab-group" style={{ gap: '4px 12px' }}>
              {[
                { id: 'all', label: '全部核心对局' },
                { id: 'tier1', label: '仅一类世界大赛' },
                { id: 'main', label: '仅本赛（不含预选）' },
                { id: 'ko', label: '仅纯单败淘汰' },
              ].map((s) => (
                <button
                  key={s.id}
                  className={`tab-btn ${matchScope === s.id ? 'active' : ''}`}
                  onClick={() => setMatchScope(s.id)}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {playerAnalysis && (
            <>
              <div className="weiqi-kpi-strip" style={{ marginTop: 4, marginBottom: 22 }}>
                <div className="weiqi-kpi-cell">
                  <div className="weiqi-kpi-num">
                    {playerAnalysis.wins}胜{playerAnalysis.losses}负
                  </div>
                  <div className="weiqi-kpi-lbl">
                    {playerAnalysis.opponent
                      ? `${playerAnalysis.player} 对 ${playerAnalysis.opponent} 交手战绩`
                      : `${playerAnalysis.player} 当前口径胜率 ${playerAnalysis.winRate}%`}
                  </div>
                </div>
                <div className="weiqi-kpi-cell">
                  <div className="weiqi-kpi-num">
                    {playerAnalysis.tier1Titles}冠 / {playerAnalysis.tier1Finals}决
                  </div>
                  <div className="weiqi-kpi-lbl">2010–2020 一类世界大赛冠亚记录</div>
                </div>
                <div className="weiqi-kpi-cell">
                  <div className="weiqi-kpi-num">{playerAnalysis.blackRate}%</div>
                  <div className="weiqi-kpi-lbl">
                    执黑战绩（{playerAnalysis.blackW}胜{playerAnalysis.blackL}负）
                  </div>
                </div>
                <div className="weiqi-kpi-cell">
                  <div className="weiqi-kpi-num">{playerAnalysis.whiteRate}%</div>
                  <div className="weiqi-kpi-lbl">
                    执白战绩（{playerAnalysis.whiteW}胜{playerAnalysis.whiteL}负）
                  </div>
                </div>
              </div>

              {!playerAnalysis.opponent && playerAnalysis.topOpponents.length > 0 && (
                <div style={{ marginBottom: 22 }}>
                  <div style={{ fontSize: 12.5, color: 'var(--muted)', marginBottom: 8, fontFamily: 'var(--font-mono)' }}>
                    高频交手对手（点击任意对手切换至H2H交手记录）：
                  </div>
                  <div className="tab-group" style={{ gap: '6px 14px' }}>
                    {playerAnalysis.topOpponents.map((o) => (
                      <button
                        key={o.name}
                        className="tool-copy-btn"
                        onClick={() => setOpponentQuery(o.name)}
                      >
                        {o.name}（{o.w}-{o.l}）
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 10, fontFamily: 'var(--font-mono)' }}>
                口径说明：执黑/执白胜率自动排除32局执色未详对局；无胜负对局（Void）不计入胜负统计。共展示{playerAnalysis.games.length}局。
              </div>

              <div className="table-scroll">
                <table className="editorial-table">
                  <thead>
                    <tr>
                      <th>日期</th>
                      <th>赛事与届次</th>
                      <th>阶段轮次</th>
                      <th>执黑</th>
                      <th>执白</th>
                      <th>胜方</th>
                      <th>结果</th>
                      <th className="num">手数</th>
                    </tr>
                  </thead>
                  <tbody>
                    {playerAnalysis.games.map((g) => (
                      <tr key={g.id}>
                        <td style={{ fontFamily: 'var(--font-mono)', fontSize: 12.5, whiteSpace: 'nowrap' }}>{g.date || '—'}</td>
                        <td style={{ whiteSpace: 'nowrap' }}>
                          <strong>{g.tournament}</strong> {g.edition}
                          {g.isQual === 1 ? ' · 预选' : ''}
                        </td>
                        <td>{g.round}</td>
                        <td style={{ fontWeight: g.winner && g.winner === g.black ? 700 : 400 }}>{g.black || '—'}</td>
                        <td style={{ fontWeight: g.winner && g.winner === g.white ? 700 : 400 }}>{g.white || '—'}</td>
                        <td
                          style={{
                            fontWeight: 700,
                            color: g.winner === playerAnalysis.player ? '#15803d' : g.winner ? '#b83324' : 'var(--muted)',
                          }}
                        >
                          {g.winner || '—'}
                        </td>
                        <td>{formatResult(g.result)}</td>
                        <td className="num">{g.moves || '—'}</td>
                      </tr>
                    ))}
                    {playerAnalysis.games.length === 0 && (
                      <tr>
                        <td colSpan={8} style={{ textAlign: 'center', color: 'var(--muted)', padding: '24px 0' }}>
                          当前筛选条件下暂无对应对局记录（请检查棋手标准中文译名，或放宽口径筛选）。
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Per-Season Rules & Individual Honors */}
              {cwqlSeasonsMeta?.[String(cwqlSeason)] && (() => {
                const sm = cwqlSeasonsMeta[String(cwqlSeason)]
                return (
                  <div className="cwql-season-dossier">
                    <div className="section-bar" style={{ marginBottom: 16 }}>
                      <h3>{cwqlSeason}赛季主要规则与个人荣誉</h3>
                      <span className="section-bar-meta">{sm.scale}</span>
                    </div>
                    <div className="cwql-season-grid">
                      <div>
                        <div className="cwql-subhead">当赛季联赛主要规则</div>
                        <dl className="cwql-dl">
                          <dt>赛制结构</dt>
                          <dd>{sm.format}</dd>
                          <dt>计分与主将</dt>
                          <dd>{sm.scoring}</dd>
                          <dt>降级机制</dt>
                          <dd>{sm.relegation}</dd>
                        </dl>
                      </div>
                      <div>
                        <div className="cwql-subhead">当赛季官方个人荣誉</div>
                        <dl className="cwql-dl">
                          <dt>最有价值棋手（MVP）</dt>
                          <dd><strong>{sm.awards.mvp}</strong></dd>
                          <dt>最佳主将</dt>
                          <dd><strong>{sm.awards.bestCaptain}</strong></dd>
                          <dt>最多胜局</dt>
                          <dd>{sm.awards.mostWins}</dd>
                          <dt>最佳新人</dt>
                          <dd><strong>{sm.awards.bestNewcomer}</strong></dd>
                          {sm.awards.note && (
                            <>
                              <dt>规则备注</dt>
                              <dd style={{ color: 'var(--muted)' }}>{sm.awards.note}</dd>
                            </>
                          )}
                        </dl>
                      </div>
                    </div>
                  </div>
                )
              })()}
            </>
          )}
        </div>
      )}

      {/* VIEW 4: Chinese Weiqi League (CWQL 2010-2020) */}
      {subTab === 'cwql' && (
        <div>
          <div className="toolbar" style={{ paddingTop: 10 }}>
            <div className="tab-group">
              <button
                className={`tab-btn ${cwqlMode === 'season' ? 'active' : ''}`}
                onClick={() => setCwqlMode('season')}
              >
                分赛季官方总榜与阵容（2010–2020）
              </button>
              <button
                className={`tab-btn ${cwqlMode === 'player' ? 'active' : ''}`}
                onClick={() => setCwqlMode('player')}
              >
                按棋手反查围甲俱乐部履历
              </button>
            </div>
            <span className="section-bar-meta">11赛季 · 144队季官方终榜</span>
          </div>

          {cwqlMode === 'season' ? (
            <>
              <div className="bracket-filter-row" style={{ marginBottom: 18 }}>
                <span className="bracket-filter-label">赛季</span>
                <div className="tab-group" style={{ gap: '4px 12px' }}>
                  {cwqlSeasons.map((yr) => (
                    <button
                      key={yr}
                      className={`tab-btn ${cwqlSeason === yr ? 'active' : ''}`}
                      onClick={() => {
                        setCwqlSeason(yr)
                        setCwqlHighlightTeam('')
                      }}
                    >
                      {yr}
                    </button>
                  ))}
                </div>
              </div>

              <CwqlRoundChart
                cwqlRounds={cwqlRounds}
                season={cwqlSeason}
                highlightTeam={cwqlHighlightTeam}
                onSelectTeam={setCwqlHighlightTeam}
              />

              {cwqlPlayoffs?.[String(cwqlSeason)] && (
                <CwqlPlayoffDiagram
                  playoff={cwqlPlayoffs[String(cwqlSeason)]}
                  season={cwqlSeason}
                />
              )}

              <div className="table-scroll">
                <table className="editorial-table">
                  <thead>
                    <tr>
                      <th className="num">总排行</th>
                      <th className="num">常规赛</th>
                      <th>队伍</th>
                      <th className="num">场分</th>
                      <th className="num">局分</th>
                      <th>备注</th>
                      <th>官方参赛阵容</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleCwqlRows.map((r) => {
                      const isHl = cwqlHighlightTeam && sameCwqlTeam(cwqlHighlightTeam, r.team)
                      return (
                        <tr
                          key={`${r.season}-${r.team}`}
                          style={{
                            cursor: 'pointer',
                            background: isHl ? 'var(--surface)' : undefined,
                          }}
                          onClick={() => setCwqlHighlightTeam(isHl ? '' : r.team)}
                        >
                          <td className="num" style={{ fontWeight: 700 }}>{r.rank}</td>
                          <td className="num" style={{ color: 'var(--muted)' }}>{r.regRank || '—'}</td>
                          <td style={{ fontWeight: 700, whiteSpace: 'nowrap', color: isHl ? '#b83324' : 'var(--ink)' }}>
                            {r.team}
                          </td>
                          <td className="num">{r.matchPts}</td>
                          <td className="num">{r.gamePts}</td>
                          <td style={{ whiteSpace: 'nowrap', fontSize: 12.5, color: r.note.includes('冠') ? 'var(--accent)' : 'var(--muted)' }}>
                            {r.note || '—'}
                          </td>
                          <td style={{ fontSize: 13, color: 'var(--muted)' }}>{r.roster}</td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>

              {/* Per-Season Rules & Individual Honors */}
              {cwqlSeasonsMeta?.[String(cwqlSeason)] && (() => {
                const sm = cwqlSeasonsMeta[String(cwqlSeason)]
                return (
                  <div className="cwql-season-dossier">
                    <div className="section-bar" style={{ marginBottom: 16 }}>
                      <h3>{cwqlSeason}赛季主要规则与个人荣誉</h3>
                      <span className="section-bar-meta">{sm.scale}</span>
                    </div>
                    <div className="cwql-season-grid">
                      <div>
                        <div className="cwql-subhead">当赛季联赛主要规则</div>
                        <dl className="cwql-dl">
                          <dt>赛制结构</dt>
                          <dd>{sm.format}</dd>
                          <dt>计分与主将</dt>
                          <dd>{sm.scoring}</dd>
                          <dt>降级机制</dt>
                          <dd>{sm.relegation}</dd>
                        </dl>
                      </div>
                      <div>
                        <div className="cwql-subhead">当赛季官方个人荣誉</div>
                        <dl className="cwql-dl">
                          <dt>最有价值棋手（MVP）</dt>
                          <dd><strong>{sm.awards.mvp}</strong></dd>
                          <dt>最佳主将</dt>
                          <dd><strong>{sm.awards.bestCaptain}</strong></dd>
                          <dt>最多胜局</dt>
                          <dd>{sm.awards.mostWins}</dd>
                          <dt>最佳新人</dt>
                          <dd><strong>{sm.awards.bestNewcomer}</strong></dd>
                          {sm.awards.note && (
                            <>
                              <dt>规则备注</dt>
                              <dd style={{ color: 'var(--muted)' }}>{sm.awards.note}</dd>
                            </>
                          )}
                        </dl>
                      </div>
                    </div>
                  </div>
                )
              })()}
            </>
          ) : (
            <>
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 14, marginBottom: 18 }}>
                <div className="search-box" style={{ minWidth: 260 }}>
                  <Search size={14} />
                  <input
                    type="text"
                    value={cwqlPlayerQuery}
                    onChange={(e) => setCwqlPlayerQuery(e.target.value)}
                    placeholder="输入棋手姓名（如 柯洁、古力、朴廷桓）…"
                    aria-label="反查围甲效力履历"
                  />
                </div>
                <div className="tab-group" style={{ gap: '4px 10px' }}>
                  {['柯洁', '古力', '朴廷桓', '申真谞', '陈耀烨', '连笑', '芈昱廷', '柁嘉熹'].map((n) => (
                    <button
                      key={n}
                      className={`tab-btn ${cwqlPlayerQuery === n ? 'active' : ''}`}
                      onClick={() => setCwqlPlayerQuery(n)}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>

              <div className="table-scroll">
                <table className="editorial-table">
                  <thead>
                    <tr>
                      <th>赛季</th>
                      <th>届次</th>
                      <th>效力队伍</th>
                      <th className="num">总排行</th>
                      <th className="num">场分</th>
                      <th className="num">局分</th>
                      <th>备注</th>
                      <th>当季全队阵容</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleCwqlRows.map((r) => (
                      <tr key={`${r.season}-${r.team}`}>
                        <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 700 }}>{r.season}</td>
                        <td style={{ whiteSpace: 'nowrap' }}>{r.edition}</td>
                        <td style={{ fontWeight: 700, whiteSpace: 'nowrap' }}>{r.team}</td>
                        <td className="num" style={{ fontWeight: 700 }}>第{r.rank}名</td>
                        <td className="num">{r.matchPts}</td>
                        <td className="num">{r.gamePts}</td>
                        <td style={{ whiteSpace: 'nowrap', color: r.note.includes('冠') ? 'var(--accent)' : 'var(--muted)' }}>
                          {r.note || '—'}
                        </td>
                        <td style={{ fontSize: 13, color: 'var(--muted)' }}>{r.roster}</td>
                      </tr>
                    ))}
                    {cwqlPlayerQuery.trim() && visibleCwqlRows.length === 0 && (
                      <tr>
                        <td colSpan={8} style={{ textAlign: 'center', color: 'var(--muted)', padding: '24px 0' }}>
                          2010–2020年中国围甲官方参赛名单中未检索到「{cwqlPlayerQuery}」。
                        </td>
                      </tr>
                    )}
                    {!cwqlPlayerQuery.trim() && (
                      <tr>
                        <td colSpan={8} style={{ textAlign: 'center', color: 'var(--muted)', padding: '24px 0' }}>
                          请输入或点选上方棋手姓名，查看其2010–2020年效力过的全部围甲俱乐部与赛季名次。
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Per-Season Rules & Individual Honors */}
              {cwqlSeasonsMeta?.[String(cwqlSeason)] && (() => {
                const sm = cwqlSeasonsMeta[String(cwqlSeason)]
                return (
                  <div className="cwql-season-dossier">
                    <div className="section-bar" style={{ marginBottom: 16 }}>
                      <h3>{cwqlSeason}赛季主要规则与个人荣誉</h3>
                      <span className="section-bar-meta">{sm.scale}</span>
                    </div>
                    <div className="cwql-season-grid">
                      <div>
                        <div className="cwql-subhead">当赛季联赛主要规则</div>
                        <dl className="cwql-dl">
                          <dt>赛制结构</dt>
                          <dd>{sm.format}</dd>
                          <dt>计分与主将</dt>
                          <dd>{sm.scoring}</dd>
                          <dt>降级机制</dt>
                          <dd>{sm.relegation}</dd>
                        </dl>
                      </div>
                      <div>
                        <div className="cwql-subhead">当赛季官方个人荣誉</div>
                        <dl className="cwql-dl">
                          <dt>最有价值棋手（MVP）</dt>
                          <dd><strong>{sm.awards.mvp}</strong></dd>
                          <dt>最佳主将</dt>
                          <dd><strong>{sm.awards.bestCaptain}</strong></dd>
                          <dt>最多胜局</dt>
                          <dd>{sm.awards.mostWins}</dd>
                          <dt>最佳新人</dt>
                          <dd><strong>{sm.awards.bestNewcomer}</strong></dd>
                          {sm.awards.note && (
                            <>
                              <dt>规则备注</dt>
                              <dd style={{ color: 'var(--muted)' }}>{sm.awards.note}</dd>
                            </>
                          )}
                        </dl>
                      </div>
                    </div>
                  </div>
                )
              })()}
            </>
          )}
        </div>
      )}
    </div>
  )
}
