import { useMemo, useState } from 'react'
import { ArrowLeft, ExternalLink, Search } from 'lucide-react'
import {
  ASIA_EUROPE_DATA,
  DENMARK_DATA,
  FOOTBALL_ARTICLES,
  FOSSILS_DATA,
  GERMANY_DATA,
  LOWER_TIER_DATA,
  SAUDI_NON_BIG4_DATA,
  SCHALKE_DATA,
} from './data/football'

function probDotClass(prob) {
  if (prob === '极高') return 'dot-high'
  if (prob === '高') return 'dot-mid-high'
  if (prob === '中') return 'dot-mid'
  return 'dot-low'
}

export default function FootballArticle({ articleId, onBack }) {
  const meta = FOOTBALL_ARTICLES.find((a) => a.id === articleId) || FOOTBALL_ARTICLES[0]

  return (
    <div>
      {articleId === 'denmark-relegation' && <DenmarkView meta={meta} onBack={onBack} />}
      {articleId === 'germany-wildcards' && <GermanyView meta={meta} onBack={onBack} />}
      {articleId === 'wc2026-fossils' && <FossilsView meta={meta} onBack={onBack} />}
      {articleId === 'schalke-wc2026' && <SchalkeView meta={meta} onBack={onBack} />}
      {articleId === 'lower-tier-internationals' && <LowerTierView meta={meta} onBack={onBack} />}
      {articleId === 'asia-europe-1' && <AsiaEuropeView meta={meta} onBack={onBack} />}
      {articleId === 'saudi-non-big4' && <SaudiNonBig4View meta={meta} onBack={onBack} />}
    </div>
  )
}

function ArticleBand({ meta, lead, kpis, onBack, schalke }) {
  return (
    <section className={`dark-band ${schalke ? 'dark-band--schalke' : ''}`}>
      <div className="wrap">
        <button className="back-link" onClick={onBack}>
          <ArrowLeft size={13} /> RETURN TO FOOTBALL ARCHIVE
        </button>
        <div className="eyebrow-inv">
          <span>{meta.tag}</span>
          <span>/</span>
          <span>{meta.date}</span>
          {meta.zhihuUrl && (
            <>
              <span>/</span>
              <a
                href={meta.zhihuUrl}
                target="_blank"
                rel="noreferrer"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 4, textDecoration: 'underline' }}
              >
                知乎原稿 <ExternalLink size={11} />
              </a>
            </>
          )}
        </div>
        <h1 className="display-h1">{meta.title}</h1>
        <p className="dark-band-lead">{lead}</p>
        {kpis && (
          <div className="kpi-strip">
            {kpis.map((k) => (
              <div key={k.label} className="kpi-cell">
                <div className="kpi-num">{k.value}</div>
                <div className="kpi-lbl">{k.label}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

/* ============================================================================
   1. Denmark Relegation View
   ============================================================================ */
function DenmarkView({ meta, onBack }) {
  const [clubFilter, setClubFilter] = useState('全部')
  const [query, setQuery] = useState('')
  const [sortBy, setSortBy] = useState('caps')

  const clubNames = ['全部', ...DENMARK_DATA.clubs.map((c) => c.name)]

  const filtered = useMemo(() => {
    return DENMARK_DATA.players
      .filter((p) => (clubFilter === '全部' ? true : p.club === clubFilter))
      .filter((p) => {
        if (!query.trim()) return true
        const q = query.toLowerCase()
        return (
          p.name.toLowerCase().includes(q) ||
          p.club.toLowerCase().includes(q) ||
          p.pos.toLowerCase().includes(q) ||
          p.major.toLowerCase().includes(q)
        )
      })
      .sort((a, b) => (sortBy === 'caps' ? b.caps - a.caps : b.goals - a.goals))
  }, [clubFilter, query, sortBy])

  return (
    <>
      <ArticleBand meta={meta} lead={DENMARK_DATA.lead} kpis={DENMARK_DATA.kpis} onBack={onBack} />
      <div className="wrap" style={{ paddingBottom: 64 }}>
        <div className="toolbar">
          <div className="tab-group">
            {clubNames.map((c) => (
              <button
                key={c}
                className={`tab-btn ${clubFilter === c ? 'active' : ''}`}
                onClick={() => setClubFilter(c)}
              >
                {c}
              </button>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 18, alignItems: 'center', flexWrap: 'wrap' }}>
            <div className="tab-group">
              <button className={`tab-btn ${sortBy === 'caps' ? 'active' : ''}`} onClick={() => setSortBy('caps')}>
                按出场
              </button>
              <button className={`tab-btn ${sortBy === 'goals' ? 'active' : ''}`} onClick={() => setSortBy('goals')}>
                按进球
              </button>
            </div>
            <div className="search-box">
              <Search size={14} />
              <input
                placeholder="检索球员 / 位置 / 大赛..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
          </div>
        </div>

        <div className="table-scroll">
          <table className="editorial-table">
            <thead>
              <tr>
                <th>球员</th>
                <th>俱乐部与降级层级</th>
                <th>位置</th>
                <th className="num">出场</th>
                <th className="num">进球</th>
                <th>在队方式</th>
                <th>大赛经历</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={`${p.name}-${p.club}`}>
                  <td>
                    <strong>{p.name}</strong>
                    {p.core && (
                      <span className="status-label" style={{ marginLeft: 10, color: 'var(--accent)' }}>
                        <span className="status-dot dot-high" />50+核心
                      </span>
                    )}
                  </td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{p.club}</div>
                    <div style={{ fontSize: 12, color: 'var(--muted)' }}>{p.league}</div>
                  </td>
                  <td>{p.pos}</td>
                  <td className="num"><strong>{p.caps}</strong></td>
                  <td className="num">{p.goals}</td>
                  <td style={{ fontSize: 12.5, color: 'var(--muted)' }}>{p.status}</td>
                  <td style={{ fontSize: 12.5 }}>{p.major}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="section-bar" style={{ marginTop: 40 }}>
          <h3>7 支降级俱乐部背景拆解</h3>
          <span className="section-bar-meta">CLUB CONTEXT</span>
        </div>
        <div className="open-grid">
          {DENMARK_DATA.clubs.map((c) => (
            <div key={c.name} className="open-item">
              <div className="open-item-head">
                <span className="open-item-title">{c.name}</span>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, fontWeight: 700 }}>{c.count} 人</span>
              </div>
              <div className="open-item-meta">{c.league}</div>
              <p className="open-item-body">{c.note}</p>
            </div>
          ))}
        </div>
      </div>
    </>
  )
}

/* ============================================================================
   2. Germany Wildcards View
   ============================================================================ */
function GermanyView({ meta, onBack }) {
  const [archetype, setArchetype] = useState('all')
  const [sortField, setSortField] = useState('mult')

  const rows = useMemo(() => {
    return GERMANY_DATA.players
      .filter((p) => (archetype === 'all' ? true : p.archetype === archetype))
      .sort((a, b) => b[sortField] - a[sortField])
  }, [archetype, sortField])

  return (
    <>
      <ArticleBand meta={meta} lead={GERMANY_DATA.lead} kpis={GERMANY_DATA.kpis} onBack={onBack} />
      <div className="wrap" style={{ paddingBottom: 64 }}>
        <div className="top-rule-note">
          <h3>筛选标准</h3>
          <p>{GERMANY_DATA.criteria}</p>
        </div>

        <div className="toolbar">
          <div className="tab-group">
            {GERMANY_DATA.archetypes.map((a) => (
              <button
                key={a.id}
                className={`tab-btn ${archetype === a.id ? 'active' : ''}`}
                onClick={() => setArchetype(a.id)}
              >
                {a.label}
              </button>
            ))}
          </div>
          <div className="tab-group">
            <button className={`tab-btn ${sortField === 'mult' ? 'active' : ''}`} onClick={() => setSortField('mult')}>
              按成长倍数
            </button>
            <button className={`tab-btn ${sortField === 'finalCaps' ? 'active' : ''}`} onClick={() => setSortField('finalCaps')}>
              按总出场
            </button>
            <button className={`tab-btn ${sortField === 'year' ? 'active' : ''}`} onClick={() => setSortField('year')}>
              按届别
            </button>
          </div>
        </div>

        <div className="table-scroll">
          <table className="editorial-table">
            <thead>
              <tr>
                <th>球员</th>
                <th className="num">届别</th>
                <th className="num">入选前</th>
                <th className="num">总出场</th>
                <th className="num">倍增</th>
                <th>结局标签</th>
                <th>核心轨迹</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((p) => (
                <tr key={p.name}>
                  <td><strong>{p.name}</strong></td>
                  <td className="num">{p.year}</td>
                  <td className="num">{p.preCaps}</td>
                  <td className="num"><strong>{p.finalCaps}</strong></td>
                  <td className="num">
                    <span style={{ fontWeight: 700, color: p.mult >= 20 ? 'var(--accent)' : 'var(--ink)' }}>
                      {p.multLabel}
                    </span>
                  </td>
                  <td>
                    <span className="status-label">
                      <span className={`status-dot dot-${p.tier}`} />
                      {p.outcome}
                    </span>
                  </td>
                  <td style={{ fontSize: 12.5, color: 'var(--muted)', maxWidth: 380 }}>{p.summary}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}

/* ============================================================================
   3. World Cup 2026 Fossils View (with Post-Tournament Audit & Calibration)
   ============================================================================ */
function CalibrationChart({ data }) {
  const W = 540
  const H = 205
  const pad = { top: 12, right: 92, bottom: 26, left: 54 }
  const innerW = W - pad.left - pad.right
  const rowH = (H - pad.top - pad.bottom) / data.length
  const xOf = (pct) => pad.left + (pct / 100) * innerW

  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto', display: 'block' }} role="img" aria-label="赛前预测概率分级与实际入选率校准图">
      {[0, 25, 50, 75, 100].map((tick) => (
        <g key={tick}>
          <line
            x1={xOf(tick)}
            y1={pad.top}
            x2={xOf(tick)}
            y2={H - pad.bottom}
            stroke="var(--hairline)"
            strokeDasharray={tick === 0 ? undefined : '2 3'}
          />
          <text
            x={xOf(tick)}
            y={H - 8}
            textAnchor="middle"
            fontSize="10.5"
            fill="var(--muted)"
            fontFamily="var(--font-mono)"
          >
            {tick}%
          </text>
        </g>
      ))}
      {data.map((d, i) => {
        const cy = pad.top + i * rowH + rowH / 2
        const barH = 16
        return (
          <g key={d.tier}>
            <text
              x={pad.left - 10}
              y={cy + 4}
              textAnchor="end"
              fontSize="12"
              fontWeight="700"
              fill="var(--ink)"
            >
              {d.tier}
            </text>
            <rect
              x={pad.left}
              y={cy - barH / 2}
              width={Math.max(2, (d.rate / 100) * innerW)}
              height={barH}
              fill={d.rate >= 80 ? 'var(--accent)' : d.rate >= 50 ? '#004d9d' : '#71717a'}
            />
            <text
              x={xOf(d.rate) + 8}
              y={cy + 4}
              fontSize="11.5"
              fontWeight="700"
              fill="var(--ink)"
              fontFamily="var(--font-mono)"
            >
              {d.rate.toFixed(1)}% ({d.hit}/{d.total})
            </text>
          </g>
        )
      })}
    </svg>
  )
}

function FossilsView({ meta, onBack }) {
  const [conf, setConf] = useState('ALL')
  const [era, setEra] = useState('ALL')
  const [prob, setProb] = useState('ALL')
  const [outcome, setOutcome] = useState('ALL')
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    return FOSSILS_DATA.players.filter((p) => {
      if (conf !== 'ALL' && p.conf !== conf) return false
      if (era !== 'ALL' && !p.eras.includes(era)) return false
      if (prob !== 'ALL' && p.prob !== prob) return false
      if (outcome === 'IN' && !p.selected2026) return false
      if (outcome === 'OUT' && p.selected2026) return false
      if (outcome === 'UPSET' && !p.upset) return false
      if (query.trim()) {
        const q = query.toLowerCase()
        return (
          p.name.toLowerCase().includes(q) ||
          p.country.toLowerCase().includes(q) ||
          p.club.toLowerCase().includes(q)
        )
      }
      return true
    })
  }, [conf, era, prob, outcome, query])

  return (
    <>
      <ArticleBand meta={meta} lead={FOSSILS_DATA.lead} kpis={FOSSILS_DATA.kpis} onBack={onBack} />
      <div className="wrap" style={{ paddingBottom: 64 }}>
        <div className="section-bar" style={{ marginTop: 36 }}>
          <h3>赛后跟踪总结：预测校准与六大洲实际入选率</h3>
          <span className="section-bar-meta">POST-TOURNAMENT AUDIT · 1,248 OFFICIAL SQUAD PLAYERS</span>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: 36,
            marginBottom: 28,
            alignItems: 'start',
          }}
        >
          <div>
            <div style={{ fontSize: 13.5, fontWeight: 700, marginBottom: 10 }}>
              五档赛前预测概率 vs. 实际入选率（严格单调递减）
            </div>
            <CalibrationChart data={FOSSILS_DATA.calibration} />
          </div>

          <div className="table-scroll" style={{ marginBottom: 0 }}>
            <table className="editorial-table">
              <thead>
                <tr>
                  <th>大洲联合会</th>
                  <th className="num">追踪</th>
                  <th className="num">实际入选</th>
                  <th className="num">入选率</th>
                </tr>
              </thead>
              <tbody>
                {FOSSILS_DATA.confSummary.map((c) => (
                  <tr key={c.conf}>
                    <td><strong>{c.conf}</strong></td>
                    <td className="num">{c.total}</td>
                    <td className="num"><strong>{c.hit}</strong></td>
                    <td className="num">{((c.hit / c.total) * 100).toFixed(1)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="section-bar" style={{ marginTop: 12 }}>
          <h3>三大冷门复盘（仅 3 人偏离高/低预测区间）</h3>
          <span className="section-bar-meta">UPSETS REVIEW</span>
        </div>
        <div className="open-grid" style={{ marginBottom: 36 }}>
          {FOSSILS_DATA.upsets.map((u) => (
            <div key={u.name} className="open-item">
              <div className="open-item-head">
                <span className="open-item-title">{u.name}</span>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--accent)', fontWeight: 700 }}>
                  {u.pred}
                </span>
              </div>
              <div className="open-item-meta">{u.country} · {u.type}</div>
              <p className="open-item-body">{u.note}</p>
            </div>
          ))}
        </div>

        <div className="section-bar">
          <h3>2006 年世界杯“幸存者”高光榜（4/4 全员入选）</h3>
          <span className="section-bar-meta">2006 SURVIVORS</span>
        </div>
        <div className="table-scroll">
          <table className="editorial-table">
            <thead>
              <tr>
                <th>球员</th>
                <th>国家队</th>
                <th className="num">2006</th>
                <th className="num">2010</th>
                <th className="num">2014</th>
                <th className="num">年龄</th>
                <th>赛前俱乐部</th>
                <th>2026 实际结果</th>
                <th>备注</th>
              </tr>
            </thead>
            <tbody>
              {FOSSILS_DATA.survivors2006.map((s) => (
                <tr key={s.name}>
                  <td><strong>{s.name}</strong></td>
                  <td>{s.country}</td>
                  <td className="num">{s.y2006 ? '✓' : '—'}</td>
                  <td className="num">{s.y2010 ? '✓' : '—'}</td>
                  <td className="num">{s.y2014 ? '✓' : '—'}</td>
                  <td className="num">{s.age}</td>
                  <td>{s.club}</td>
                  <td>
                    <span className="status-label" style={{ color: '#15803d' }}>
                      <span className="status-dot dot-high" />已入选
                    </span>
                  </td>
                  <td style={{ fontSize: 12.5, color: 'var(--muted)' }}>{s.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="section-bar" style={{ marginTop: 36 }}>
          <h3>六大洲全员预测与实际结果对照表（当前 {filtered.length} 人）</h3>
          <span className="section-bar-meta">ALL CONFEDERATIONS</span>
        </div>

        <div className="toolbar" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 12 }}>
          <div className="tab-group">
            {FOSSILS_DATA.confederations.map((c) => (
              <button
                key={c.id}
                className={`tab-btn ${conf === c.id ? 'active' : ''}`}
                onClick={() => setConf(c.id)}
              >
                {c.label}
              </button>
            ))}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'center', justifyContent: 'space-between' }}>
            <div className="tab-group">
              {[
                { id: 'ALL', label: '全部结果' },
                { id: 'IN', label: '实际入选 (39)' },
                { id: 'OUT', label: '最终落选 (14)' },
                { id: 'UPSET', label: '预测冷门 (3)' },
              ].map((o) => (
                <button key={o.id} className={`tab-btn ${outcome === o.id ? 'active' : ''}`} onClick={() => setOutcome(o.id)}>
                  {o.label}
                </button>
              ))}
              {['ALL', '2006', '2010', '2014'].map((e) => (
                <button key={e} className={`tab-btn ${era === e ? 'active' : ''}`} onClick={() => setEra(e)}>
                  {e === 'ALL' ? '全部届别' : `${e} 届`}
                </button>
              ))}
              {['ALL', '极高', '高', '中', '低-中', '极低'].map((pr) => (
                <button key={pr} className={`tab-btn ${prob === pr ? 'active' : ''}`} onClick={() => setProb(pr)}>
                  {pr === 'ALL' ? '全部概率' : pr}
                </button>
              ))}
            </div>
            <div className="search-box">
              <Search size={14} />
              <input
                placeholder="检索球员 / 国家 / 俱乐部..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
          </div>
        </div>

        <div className="table-scroll">
          <table className="editorial-table">
            <thead>
              <tr>
                <th>球员</th>
                <th>大洲</th>
                <th>国家队</th>
                <th>参加届别</th>
                <th className="num">年龄</th>
                <th>赛前俱乐部</th>
                <th>赛前预测</th>
                <th>2026 实际结果</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={`${p.name}-${p.country}`}>
                  <td>
                    <strong>{p.name}</strong>
                    {p.upset && (
                      <span style={{ marginLeft: 8, fontFamily: 'var(--font-mono)', fontSize: 11, color: '#b91c1c' }}>
                        [冷门]
                      </span>
                    )}
                  </td>
                  <td style={{ fontFamily: 'var(--font-mono)', fontSize: 12 }}>{p.conf}</td>
                  <td>{p.country}</td>
                  <td style={{ fontFamily: 'var(--font-mono)', fontSize: 12 }}>{p.eras.join(' / ')}</td>
                  <td className="num">{p.age}</td>
                  <td>{p.club}</td>
                  <td>
                    <span className="status-label">
                      <span className={`status-dot ${probDotClass(p.prob)}`} />
                      {p.prob}
                    </span>
                  </td>
                  <td>
                    <span className="status-label" style={{ color: p.selected2026 ? '#15803d' : 'var(--muted)' }}>
                      <span className={`status-dot ${p.selected2026 ? 'dot-high' : 'dot-neutral'}`} />
                      {p.selected2026 ? '已入选' : '未入选'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}

/* ============================================================================
   4. Schalke 04 World Cup View
   ============================================================================ */
function SchalkeView({ meta, onBack }) {
  const [teamFilter, setTeamFilter] = useState('全部')
  const [typeFilter, setTypeFilter] = useState('全部')
  const [query, setQuery] = useState('')

  const teams = ['全部', ...Array.from(new Set(SCHALKE_DATA.players.map((p) => p.team)))]
  const types = ['全部', '现役沙尔克', '青训出品', '曾效力']

  const filtered = useMemo(() => {
    return SCHALKE_DATA.players.filter((p) => {
      if (teamFilter !== '全部' && p.team !== teamFilter) return false
      if (typeFilter !== '全部' && p.type !== typeFilter) return false
      if (query.trim()) {
        const q = query.toLowerCase()
        return (
          p.name.toLowerCase().includes(q) ||
          p.en.toLowerCase().includes(q) ||
          p.current.toLowerCase().includes(q)
        )
      }
      return true
    })
  }, [teamFilter, typeFilter, query])

  return (
    <>
      <ArticleBand meta={meta} lead={SCHALKE_DATA.lead} kpis={SCHALKE_DATA.kpis} onBack={onBack} schalke />
      <div className="wrap" style={{ paddingBottom: 64 }}>
        <div className="toolbar" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 12 }}>
          <div className="tab-group">
            {teams.map((t) => (
              <button key={t} className={`tab-btn ${teamFilter === t ? 'active' : ''}`} onClick={() => setTeamFilter(t)}>
                {t}
              </button>
            ))}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'center', justifyContent: 'space-between' }}>
            <div className="tab-group">
              {types.map((ty) => (
                <button key={ty} className={`tab-btn ${typeFilter === ty ? 'active' : ''}`} onClick={() => setTypeFilter(ty)}>
                  {ty}
                </button>
              ))}
            </div>
            <div className="search-box">
              <Search size={14} />
              <input
                placeholder="检索球员 / 现状俱乐部..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
          </div>
        </div>

        <div className="open-grid">
          {filtered.map((p) => (
            <div key={p.en} className="open-item">
              <div className="open-item-head">
                <span className="open-item-title">{p.name}</span>
                <span className="status-label">
                  <span
                    className={`status-dot ${
                      p.type === '现役沙尔克' ? 'dot-mid-high' : p.type === '青训出品' ? 'dot-high' : 'dot-neutral'
                    }`}
                  />
                  {p.type}
                </span>
              </div>
              <div className="open-item-meta">
                {p.en} · {p.team} · 矿厂岁月 {p.era}
              </div>
              <p className="open-item-body">{p.current}</p>
            </div>
          ))}
        </div>

        <div className="top-rule-note" style={{ borderTopColor: '#004d9d' }}>
          <h3>尾声</h3>
          <p>{SCHALKE_DATA.epilogue}</p>
        </div>
      </div>
    </>
  )
}

/* ============================================================================
   5. Asian Players in Europe Vol. 1 View (信息收集时间：2026-02-08)
   ============================================================================ */
function tierDotClass(tier) {
  if (tier === '成年国脚') return 'dot-mid-high'
  if (tier === '青年国脚') return 'dot-high'
  return 'dot-low'
}

function AsiaEuropeView({ meta, onBack }) {
  const [countryFilter, setCountryFilter] = useState('全部')
  const [tierFilter, setTierFilter] = useState('全部')
  const [query, setQuery] = useState('')

  const countries = ['全部', '乌兹别克斯坦', '卡塔尔', '中国']
  const tiers = ['全部', '成年国脚', '青年国脚', '未曾入选']

  const filtered = useMemo(() => {
    return ASIA_EUROPE_DATA.players.filter((p) => {
      if (countryFilter !== '全部' && p.country !== countryFilter) return false
      if (tierFilter !== '全部' && p.tier !== tierFilter) return false
      if (query.trim()) {
        const q = query.toLowerCase()
        return (
          p.name.toLowerCase().includes(q) ||
          p.club.toLowerCase().includes(q) ||
          p.league.toLowerCase().includes(q)
        )
      }
      return true
    })
  }, [countryFilter, tierFilter, query])

  return (
    <>
      <ArticleBand meta={meta} lead={ASIA_EUROPE_DATA.lead} kpis={ASIA_EUROPE_DATA.kpis} onBack={onBack} />
      <div className="wrap" style={{ paddingBottom: 64 }}>
        <div className="section-bar" style={{ marginTop: 36 }}>
          <h3>三国国脚层级分布汇总（收集时间：{ASIA_EUROPE_DATA.collectedAt}）</h3>
          <span className="section-bar-meta">SNAPSHOT · {ASIA_EUROPE_DATA.collectedAt}</span>
        </div>
        <div className="table-scroll">
          <table className="editorial-table">
            <thead>
              <tr>
                <th>国家</th>
                <th className="num">收录人数</th>
                <th className="num">成年国脚</th>
                <th className="num">青年国脚</th>
                <th className="num">未曾入选</th>
              </tr>
            </thead>
            <tbody>
              {ASIA_EUROPE_DATA.summaryByCountry.map((s) => (
                <tr key={s.country}>
                  <td><strong>{s.country}</strong></td>
                  <td className="num"><strong>{s.total}</strong></td>
                  <td className="num">{s.senior}</td>
                  <td className="num">{s.youth}</td>
                  <td className="num">{s.none}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="section-bar" style={{ marginTop: 32 }}>
          <h3>旅欧球员明细表（当前显示 {filtered.length} 人）</h3>
          <span className="section-bar-meta">信息收集时间：{ASIA_EUROPE_DATA.collectedAt}</span>
        </div>

        <div className="toolbar" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 12 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'center', justifyContent: 'space-between' }}>
            <div className="tab-group">
              {countries.map((c) => (
                <button
                  key={c}
                  className={`tab-btn ${countryFilter === c ? 'active' : ''}`}
                  onClick={() => setCountryFilter(c)}
                >
                  {c}
                </button>
              ))}
            </div>
            <div className="search-box">
              <Search size={14} />
              <input
                placeholder="检索球员 / 俱乐部 / 联赛..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
          </div>
          <div className="tab-group">
            {tiers.map((t) => (
              <button
                key={t}
                className={`tab-btn ${tierFilter === t ? 'active' : ''}`}
                onClick={() => setTierFilter(t)}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div className="table-scroll">
          <table className="editorial-table">
            <thead>
              <tr>
                <th>国家</th>
                <th>球员</th>
                <th>俱乐部 / 梯队</th>
                <th>联赛层级</th>
                <th>国字号履历</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={`${p.country}-${p.name}-${p.club}`}>
                  <td>{p.flag}</td>
                  <td><strong>{p.name}</strong></td>
                  <td>{p.club}</td>
                  <td style={{ color: 'var(--muted)' }}>{p.league}</td>
                  <td>
                    <span className="status-label">
                      <span className={`status-dot ${tierDotClass(p.tier)}`} />
                      {p.tier}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="section-bar" style={{ marginTop: 36 }}>
          <h3>三国留洋结构简述</h3>
          <span className="section-bar-meta">COUNTRY NOTES</span>
        </div>
        <div className="open-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))' }}>
          {ASIA_EUROPE_DATA.countries.map((c) => (
            <div key={c.name} className="open-item">
              <div className="open-item-title" style={{ fontSize: 18, marginBottom: 4 }}>{c.name}</div>
              <div className="open-item-meta" style={{ color: 'var(--accent)', fontWeight: 600 }}>
                路径特征：{c.mode}
              </div>
              <ul className="md-list" style={{ marginTop: 10, fontSize: 14, color: 'var(--muted)' }}>
                {c.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </>
  )
}

/* ============================================================================
   6. Lower-Tier Professional League Former Internationals (2026-04-23)
   ============================================================================ */
function levelDotClass(tier) {
  if (tier === '二级联赛') return 'dot-mid-high'
  if (tier === '三级联赛') return 'dot-mid'
  return 'dot-low'
}

function LowerTierView({ meta, onBack }) {
  const [countryFilter, setCountryFilter] = useState('全部')
  const [tierFilter, setTierFilter] = useState('全部级别')
  const [query, setQuery] = useState('')

  const countries = ['全部', '英格兰', '意大利', '西班牙', '德国']
  const tiers = ['全部级别', '二级联赛', '三级联赛', '四级联赛']

  const filtered = useMemo(() => {
    return LOWER_TIER_DATA.players.filter((p) => {
      if (countryFilter !== '全部' && p.country !== countryFilter) return false
      if (tierFilter !== '全部级别' && p.tier !== tierFilter) return false
      if (query.trim()) {
        const q = query.toLowerCase()
        return (
          p.name.toLowerCase().includes(q) ||
          p.league.toLowerCase().includes(q) ||
          p.club.toLowerCase().includes(q) ||
          p.country.toLowerCase().includes(q)
        )
      }
      return true
    })
  }, [countryFilter, tierFilter, query])

  return (
    <>
      <ArticleBand meta={meta} lead={LOWER_TIER_DATA.lead} kpis={LOWER_TIER_DATA.kpis} onBack={onBack} />
      <div className="wrap" style={{ paddingBottom: 64 }}>
        <div className="top-rule-note">
          <h3>统计口径与时间快照</h3>
          <p>{LOWER_TIER_DATA.scopeNote}</p>
        </div>

        <div className="section-bar" style={{ marginTop: 32 }}>
          <h3>各国低级别职业联赛分布汇总（收集时间：{LOWER_TIER_DATA.collectedAt}）</h3>
          <span className="section-bar-meta">SNAPSHOT · {LOWER_TIER_DATA.collectedAt}</span>
        </div>
        <div className="table-scroll">
          <table className="editorial-table">
            <thead>
              <tr>
                <th>国家</th>
                <th className="num">合计</th>
                <th className="num">二级联赛</th>
                <th className="num">三级联赛</th>
                <th className="num">四级联赛</th>
                <th>覆盖联赛</th>
              </tr>
            </thead>
            <tbody>
              {LOWER_TIER_DATA.summaryByCountry.map((s) => (
                <tr key={s.key}>
                  <td><strong>{s.country}</strong></td>
                  <td className="num"><strong>{s.total}</strong></td>
                  <td className="num">{s.tier2}</td>
                  <td className="num">{s.tier3}</td>
                  <td className="num">{s.tier4}</td>
                  <td style={{ color: 'var(--muted)' }}>{s.leagues}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="section-bar" style={{ marginTop: 32 }}>
          <h3>本国前国脚明细表（当前显示 {filtered.length} 人）</h3>
          <span className="section-bar-meta">信息收集时间：{LOWER_TIER_DATA.collectedAt}</span>
        </div>

        <div className="toolbar" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 12 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'center', justifyContent: 'space-between' }}>
            <div className="tab-group">
              {countries.map((c) => (
                <button
                  key={c}
                  className={`tab-btn ${countryFilter === c ? 'active' : ''}`}
                  onClick={() => setCountryFilter(c)}
                >
                  {c}
                </button>
              ))}
            </div>
            <div className="search-box">
              <Search size={14} />
              <input
                placeholder="检索球员 / 联赛 / 球队..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
          </div>
          <div className="tab-group">
            {tiers.map((t) => (
              <button
                key={t}
                className={`tab-btn ${tierFilter === t ? 'active' : ''}`}
                onClick={() => setTierFilter(t)}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div className="table-scroll">
          <table className="editorial-table">
            <thead>
              <tr>
                <th>国家</th>
                <th>球员</th>
                <th>联赛</th>
                <th>联赛层级</th>
                <th>效力球队</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={`${p.country}-${p.name}-${p.club}`}>
                  <td>{p.flag}</td>
                  <td><strong>{p.name}</strong></td>
                  <td style={{ fontFamily: 'var(--font-mono)', fontSize: 12.5 }}>{p.league}</td>
                  <td>
                    <span className="status-label">
                      <span className={`status-dot ${levelDotClass(p.tier)}`} />
                      {p.tier}
                    </span>
                  </td>
                  <td>{p.club}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="section-bar" style={{ marginTop: 36 }}>
          <h3>多人聚集俱乐部（2 人及以上）</h3>
          <span className="section-bar-meta">CLUB CLUSTERS</span>
        </div>
        <div className="open-grid">
          {LOWER_TIER_DATA.multiPlayerClubs.map((c) => (
            <div key={c.club} className="open-item">
              <div className="open-item-head">
                <span className="open-item-title">{c.club}</span>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, fontWeight: 700 }}>{c.count} 人</span>
              </div>
              <div className="open-item-meta">{c.league}</div>
              <p className="open-item-body">{c.players}</p>
            </div>
          ))}
        </div>
      </div>
    </>
  )
}

/* ============================================================================
   7. Saudi Pro League Non-Big-4 Former Top-5 League Players (2025-05-25)
   ============================================================================ */
function SaudiNonBig4View({ meta, onBack }) {
  const [clubFilter, setClubFilter] = useState('全部')
  const [capFilter, setCapFilter] = useState('ALL')
  const [sortBy, setSortBy] = useState('default')
  const [query, setQuery] = useState('')

  const clubNames = useMemo(
    () => ['全部', ...Array.from(new Set(SAUDI_NON_BIG4_DATA.players.map((p) => p.club)))],
    []
  )

  const clubSummary = useMemo(() => {
    const map = new Map()
    for (const p of SAUDI_NON_BIG4_DATA.players) {
      if (!map.has(p.club)) {
        map.set(p.club, { club: p.club, count: 0, maxVal: 0, maxLabel: '', maxPlayer: '', names: [] })
      }
      const entry = map.get(p.club)
      entry.count += 1
      entry.names.push(p.name)
      if (p.peakValue > entry.maxVal) {
        entry.maxVal = p.peakValue
        entry.maxLabel = p.peakLabel
        entry.maxPlayer = p.name
      }
    }
    return Array.from(map.values())
  }, [])

  const filtered = useMemo(() => {
    const list = SAUDI_NON_BIG4_DATA.players.filter((p) => {
      if (clubFilter !== '全部' && p.club !== clubFilter) return false
      if (capFilter === 'YES' && p.nationalTeam === '无') return false
      if (capFilter === 'NO' && p.nationalTeam !== '无') return false
      if (query.trim()) {
        const q = query.toLowerCase()
        return (
          p.name.toLowerCase().includes(q) ||
          p.club.toLowerCase().includes(q) ||
          p.formerClubs.toLowerCase().includes(q) ||
          p.nationalTeam.toLowerCase().includes(q)
        )
      }
      return true
    })
    if (sortBy === 'peak') {
      return [...list].sort((a, b) => b.peakValue - a.peakValue)
    }
    return list
  }, [clubFilter, capFilter, sortBy, query])

  return (
    <>
      <ArticleBand meta={meta} lead={SAUDI_NON_BIG4_DATA.lead} kpis={SAUDI_NON_BIG4_DATA.kpis} onBack={onBack} />
      <div className="wrap" style={{ paddingBottom: 64 }}>
        <div className="section-bar" style={{ marginTop: 36 }}>
          <h3>14 支球队分布汇总（收集时间：{SAUDI_NON_BIG4_DATA.collectedAt}）</h3>
          <span className="section-bar-meta">SNAPSHOT · {SAUDI_NON_BIG4_DATA.collectedAt}</span>
        </div>
        <div className="table-scroll">
          <table className="editorial-table">
            <thead>
              <tr>
                <th>球队</th>
                <th className="num">收录人数</th>
                <th className="num">队内最高历史身价</th>
                <th>收录球员</th>
              </tr>
            </thead>
            <tbody>
              {clubSummary.map((c) => (
                <tr key={c.club}>
                  <td><strong>{c.club}</strong></td>
                  <td className="num"><strong>{c.count}</strong></td>
                  <td className="num">€{c.maxLabel}（{c.maxPlayer}）</td>
                  <td style={{ color: 'var(--muted)', fontSize: 13 }}>{c.names.join('、')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="section-bar" style={{ marginTop: 32 }}>
          <h3>前五大联赛球员明细表（当前显示 {filtered.length} 人）</h3>
          <span className="section-bar-meta">信息收集时间：{SAUDI_NON_BIG4_DATA.collectedAt}</span>
        </div>

        <div className="toolbar" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 12 }}>
          <div className="tab-group">
            {clubNames.map((c) => (
              <button
                key={c}
                className={`tab-btn ${clubFilter === c ? 'active' : ''}`}
                onClick={() => setClubFilter(c)}
              >
                {c}
              </button>
            ))}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'center', justifyContent: 'space-between' }}>
            <div className="tab-group">
              {[
                { id: 'ALL', label: '全部球员' },
                { id: 'YES', label: '有国家队经历 (41)' },
                { id: 'NO', label: '无国家队经历 (9)' },
              ].map((o) => (
                <button
                  key={o.id}
                  className={`tab-btn ${capFilter === o.id ? 'active' : ''}`}
                  onClick={() => setCapFilter(o.id)}
                >
                  {o.label}
                </button>
              ))}
              <button className={`tab-btn ${sortBy === 'default' ? 'active' : ''}`} onClick={() => setSortBy('default')}>
                按球队顺序
              </button>
              <button className={`tab-btn ${sortBy === 'peak' ? 'active' : ''}`} onClick={() => setSortBy('peak')}>
                按最高身价
              </button>
            </div>
            <div className="search-box">
              <Search size={14} />
              <input
                placeholder="检索球员 / 球队 / 前东家 / 国家队..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
          </div>
        </div>

        <div className="table-scroll">
          <table className="editorial-table">
            <thead>
              <tr>
                <th>球队</th>
                <th>球员</th>
                <th className="num">最高身价（欧元）</th>
                <th>前球队（五大联赛）</th>
                <th>国家队</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={`${p.club}-${p.name}`}>
                  <td><strong>{p.club}</strong></td>
                  <td><strong>{p.name}</strong></td>
                  <td className="num">{p.peakLabel}</td>
                  <td style={{ color: 'var(--muted)' }}>{p.formerClubs}</td>
                  <td>{p.nationalTeam}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}
