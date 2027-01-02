import { useMemo, useState } from 'react'
import { ArrowLeft, ExternalLink, Search } from 'lucide-react'
import {
  ASIA_EUROPE_DATA,
  DENMARK_DATA,
  EPL_ENGLAND_DATA,
  FOOTBALL_ARTICLES,
  FOSSILS_DATA,
  GERMANY_DATA,
  LEICESTER_ENGLAND_DATA,
  LOWER_TIER_DATA,
  SAUDI_NON_BIG4_DATA,
  SCHALKE_DATA,
  UECL_FEYENOORD_DATA,
  UECL_OVERVIEW_DATA,
} from './data/football'
import { UECL_FULL_SQUADS } from './data/ueclSquads'
import {
  MORANDI,
  SciBarLineChart,
  SciChartSwitcher,
  SciHorizontalBarChart,
  SciStackedBarChart,
  SciVerticalHistogram,
} from './SciCharts'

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
      {articleId === 'uecl-feyenoord-2021-22' && <UeclFeyenoordView meta={meta} onBack={onBack} />}
      {articleId === 'uecl-non-top5-overview' && <UeclOverviewView meta={meta} onBack={onBack} />}
      {articleId === 'denmark-relegation' && <DenmarkView meta={meta} onBack={onBack} />}
      {articleId === 'germany-wildcards' && <GermanyView meta={meta} onBack={onBack} />}
      {articleId === 'wc2026-fossils' && <FossilsView meta={meta} onBack={onBack} />}
      {articleId === 'schalke-wc2026' && <SchalkeView meta={meta} onBack={onBack} />}
      {articleId === 'leicester-england-streak' && <LeicesterEnglandView meta={meta} onBack={onBack} />}
      {articleId === 'lower-tier-internationals' && <LowerTierView meta={meta} onBack={onBack} />}
      {articleId === 'epl-england-internationals' && <EplEnglandView meta={meta} onBack={onBack} />}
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

  const clubCounts = useMemo(() => {
    const map = new Map()
    for (const p of DENMARK_DATA.players) {
      map.set(p.club, (map.get(p.club) || 0) + 1)
    }
    return Array.from(map.entries())
      .map(([label, value]) => ({ label, value }))
      .sort((a, b) => b.value - a.value)
  }, [])

  return (
    <>
      <ArticleBand meta={meta} lead={DENMARK_DATA.lead} kpis={DENMARK_DATA.kpis} onBack={onBack} />
      <div className="wrap" style={{ paddingBottom: 64 }}>
        <div className="section-bar" style={{ marginTop: 32 }}>
          <h3>降级俱乐部涉及丹麦国脚人数分布</h3>
          <span className="section-bar-meta">7 CLUBS · 15 RECORDS</span>
        </div>
        <div style={{ marginBottom: 18 }}>
          <SciHorizontalBarChart
            data={clubCounts}
            xLabel="涉及人数（含前季降级记录）"
            color={MORANDI.slateBlue}
            labelWidth={118}
            rowHeight={32}
            ariaLabel="7支降级俱乐部涉及丹麦国脚人数分布图"
          />
        </div>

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

  const archetypeCounts = useMemo(() => {
    const labels = {
      firefighter: '极限救火',
      breakout: '联赛妖人',
      lottery: '拔苗助长',
      special: '特别篇（格策）',
    }
    const counts = { firefighter: 0, breakout: 0, lottery: 0, special: 0 }
    for (const p of GERMANY_DATA.players) counts[p.archetype] = (counts[p.archetype] || 0) + 1
    return Object.entries(labels).map(([k, label]) => ({ label, value: counts[k] }))
  }, [])

  const yearCounts = useMemo(() => {
    const years = [2010, 2014, 2022, 2026]
    return years.map((y) => ({
      label: `${y} 届`,
      value: GERMANY_DATA.players.filter((p) => p.year === y).length,
    }))
  }, [])

  return (
    <>
      <ArticleBand meta={meta} lead={GERMANY_DATA.lead} kpis={GERMANY_DATA.kpis} onBack={onBack} />
      <div className="wrap" style={{ paddingBottom: 64 }}>
        <div className="top-rule-note">
          <h3>筛选标准</h3>
          <p>{GERMANY_DATA.criteria}</p>
        </div>

        <div className="section-bar" style={{ marginTop: 28 }}>
          <h3>样本结构分布图</h3>
          <span className="section-bar-meta">15 WILDCARDS · 2010–2026</span>
        </div>
        <SciChartSwitcher
          tabs={[
            {
              id: 'archetype',
              label: '按类型分布',
              meta: 'n = 15',
              render: () => (
                <SciHorizontalBarChart
                  data={archetypeCounts}
                  xLabel="人数"
                  color={MORANDI.slateBlue}
                  labelWidth={112}
                  rowHeight={36}
                  ariaLabel="德国队空降奇兵按类型分布"
                />
              ),
            },
            {
              id: 'year',
              label: '按世界杯届别演变',
              meta: 'n = 15',
              render: () => (
                <SciBarLineChart
                  points={yearCounts}
                  yLabel="人数"
                  xLabel="世界杯届别"
                  barColor={MORANDI.sageTeal}
                  lineColor={MORANDI.charcoal}
                  labelFontSize={12}
                  height={275}
                  ariaLabel="德国队空降奇兵按届别演变图"
                />
              ),
            },
          ]}
        />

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
  return (
    <SciHorizontalBarChart
      data={data.map((d) => ({
        label: d.tier,
        value: d.rate,
        hit: d.hit,
        total: d.total,
      }))}
      maxValue={100}
      tickValues={[0, 25, 50, 75, 100]}
      xLabel="实际入选率（%）"
      colorFn={(d) => (d.value >= 80 ? MORANDI.sageTeal : d.value >= 50 ? MORANDI.slateBlue : MORANDI.neutralGrey)}
      valueFormatter={(d) => `${d.value.toFixed(1)}% (${d.hit}/${d.total})`}
      labelWidth={68}
      rightPad={118}
      rowHeight={36}
      barHeight={18}
      ariaLabel="赛前预测概率分级与实际入选率校准图"
    />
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
          <h3>赛后跟踪总结：五档预测概率校准（严格单调递减）</h3>
          <span className="section-bar-meta">POST-TOURNAMENT AUDIT · 1,248 OFFICIAL SQUAD PLAYERS</span>
        </div>
        <div style={{ marginBottom: 32 }}>
          <CalibrationChart data={FOSSILS_DATA.calibration} />
        </div>

        <div className="section-bar">
          <h3>六大洲联合会实际入选率汇总</h3>
          <span className="section-bar-meta">6 CONFEDERATIONS · 53 PLAYERS</span>
        </div>
        <div className="table-scroll">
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

  const teamCounts = useMemo(() => {
    const map = new Map()
    for (const p of SCHALKE_DATA.players) {
      map.set(p.team, (map.get(p.team) || 0) + 1)
    }
    return Array.from(map.entries())
      .map(([label, value]) => ({ label, value }))
      .sort((a, b) => b.value - a.value)
  }, [])

  const typeCounts = useMemo(() => {
    return ['现役沙尔克', '青训出品', '曾效力'].map((label) => ({
      label,
      value: SCHALKE_DATA.players.filter((p) => p.type === label).length,
    }))
  }, [])

  return (
    <>
      <ArticleBand meta={meta} lead={SCHALKE_DATA.lead} kpis={SCHALKE_DATA.kpis} onBack={onBack} schalke />
      <div className="wrap" style={{ paddingBottom: 64 }}>
        <div className="section-bar" style={{ marginTop: 32 }}>
          <h3>国家队与矿厂履历分布</h3>
          <span className="section-bar-meta">13 NATIONAL TEAMS · 24 PLAYERS</span>
        </div>
        <SciChartSwitcher
          tabs={[
            {
              id: 'teams',
              label: '按参赛国家队分布',
              meta: '13 支国家队',
              render: () => (
                <SciHorizontalBarChart
                  data={teamCounts}
                  xLabel="人数"
                  color={MORANDI.slateBlue}
                  labelWidth={92}
                  rowHeight={26}
                  barHeight={14}
                  ariaLabel="沙尔克球员按参赛国家队分布图"
                />
              ),
            },
            {
              id: 'types',
              label: '按沙尔克履历分类',
              meta: 'n = 24',
              render: () => (
                <SciVerticalHistogram
                  bins={typeCounts}
                  yLabel="人数"
                  xLabel="沙尔克履历分类"
                  color={MORANDI.sageTeal}
                  height={270}
                  ariaLabel="沙尔克球员按履历分类分布图"
                />
              ),
            },
          ]}
        />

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
          <h3>三国国脚层级分布图（收集时间：{ASIA_EUROPE_DATA.collectedAt}）</h3>
          <span className="section-bar-meta">SNAPSHOT · {ASIA_EUROPE_DATA.collectedAt}</span>
        </div>
        <div style={{ marginBottom: 32 }}>
          <SciStackedBarChart
            data={ASIA_EUROPE_DATA.summaryByCountry.map((s) => ({
              label: s.country,
              senior: s.senior,
              youth: s.youth,
              none: s.none,
            }))}
            series={[
              { key: 'senior', label: '成年国脚', color: MORANDI.slateBlue },
              { key: 'youth', label: '青年国脚', color: MORANDI.sageTeal },
              { key: 'none', label: '未曾入选', color: MORANDI.neutralGrey },
            ]}
            xLabel="旅欧球员人数"
            labelWidth={104}
            rowHeight={42}
            ariaLabel="三国旅欧球员国脚层级分布图"
          />
        </div>

        <div className="section-bar">
          <h3>三国国脚层级分布汇总表</h3>
          <span className="section-bar-meta">3 COUNTRIES · 45 PLAYERS</span>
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
          <h3>各国低级别职业联赛层级分布图（收集时间：{LOWER_TIER_DATA.collectedAt}）</h3>
          <span className="section-bar-meta">SNAPSHOT · {LOWER_TIER_DATA.collectedAt}</span>
        </div>
        <div style={{ marginBottom: 32 }}>
          <SciStackedBarChart
            data={LOWER_TIER_DATA.summaryByCountry.map((s) => ({
              label: s.key,
              tier2: s.tier2,
              tier3: s.tier3,
              tier4: s.tier4,
            }))}
            series={[
              { key: 'tier2', label: '二级联赛', color: MORANDI.slateBlue },
              { key: 'tier3', label: '三级联赛', color: MORANDI.ochreSand },
              { key: 'tier4', label: '四级联赛', color: MORANDI.terracotta },
            ]}
            xLabel="本国前国脚人数"
            labelWidth={72}
            rowHeight={38}
            ariaLabel="各国低级别职业联赛本国前国脚分布图"
          />
        </div>

        <div className="section-bar">
          <h3>各国低级别职业联赛分布汇总表</h3>
          <span className="section-bar-meta">4 COUNTRIES · 31 PLAYERS</span>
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

  const clubBarData = useMemo(
    () =>
      [...clubSummary]
        .sort((a, b) => b.count - a.count)
        .map((c) => ({ label: c.club, value: c.count })),
    [clubSummary]
  )

  const peakValueBins = useMemo(() => {
    const bins = [
      { label: '≤500万', min: 0, max: 500, value: 0 },
      { label: '500–1000万', min: 500, max: 1000, value: 0 },
      { label: '1000–2000万', min: 1000, max: 2000, value: 0 },
      { label: '2000–3500万', min: 2000, max: 3500, value: 0 },
      { label: '>3500万', min: 3500, max: Infinity, value: 0 },
    ]
    for (const p of SAUDI_NON_BIG4_DATA.players) {
      const bin = bins.find((b) => p.peakValue > b.min && p.peakValue <= b.max) || bins[0]
      bin.value += 1
    }
    return bins
  }, [])

  return (
    <>
      <ArticleBand meta={meta} lead={SAUDI_NON_BIG4_DATA.lead} kpis={SAUDI_NON_BIG4_DATA.kpis} onBack={onBack} />
      <div className="wrap" style={{ paddingBottom: 64 }}>
        <div className="section-bar" style={{ marginTop: 36 }}>
          <h3>分布统计图（收集时间：{SAUDI_NON_BIG4_DATA.collectedAt}）</h3>
          <span className="section-bar-meta">SNAPSHOT · {SAUDI_NON_BIG4_DATA.collectedAt}</span>
        </div>
        <SciChartSwitcher
          tabs={[
            {
              id: 'clubs',
              label: '各球队收录人数分布',
              meta: '14 支球队 · n = 50',
              render: () => (
                <SciHorizontalBarChart
                  data={clubBarData}
                  xLabel="收录人数"
                  color={MORANDI.slateBlue}
                  labelWidth={104}
                  rowHeight={26}
                  barHeight={14}
                  ariaLabel="沙特联非四大豪门14支球队前五大联赛球员人数分布图"
                />
              ),
            },
            {
              id: 'peak',
              label: '球员历史最高身价分布',
              meta: '欧元 · n = 50',
              render: () => (
                <SciVerticalHistogram
                  bins={peakValueBins}
                  yLabel="球员人数"
                  xLabel="历史最高身价区间（欧元）"
                  color={MORANDI.sageTeal}
                  height={290}
                  ariaLabel="沙特联非四大豪门球员历史最高身价分布直方图"
                />
              ),
            },
          ]}
        />

        <div className="section-bar" style={{ marginTop: 12 }}>
          <h3>14 支球队分布汇总表</h3>
          <span className="section-bar-meta">14 CLUBS · 50 PLAYERS</span>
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

/* ============================================================================
   8. 2025-26 EPL Clubs with <= 3 (Former) England Internationals (2026-04-23)
   ============================================================================ */
function EplEnglandView({ meta, onBack }) {
  const [tierFilter, setTierFilter] = useState('ALL')
  const [query, setQuery] = useState('')

  const filteredClubs = useMemo(() => {
    return EPL_ENGLAND_DATA.clubs.filter((c) => {
      if (tierFilter !== 'ALL' && String(c.capped) !== tierFilter) return false
      if (query.trim()) {
        const q = query.toLowerCase()
        return c.club.toLowerCase().includes(q) || c.playersText.toLowerCase().includes(q)
      }
      return true
    })
  }, [tierFilter, query])

  return (
    <>
      <ArticleBand meta={meta} lead={EPL_ENGLAND_DATA.lead} kpis={EPL_ENGLAND_DATA.kpis} onBack={onBack} />
      <div className="wrap" style={{ paddingBottom: 64 }}>
        <div className="section-bar" style={{ marginTop: 36 }}>
          <h3>出场国脚 ≤ 3 人球队分布图（收集时间：{EPL_ENGLAND_DATA.collectedAt}）</h3>
          <span className="section-bar-meta">SNAPSHOT · {EPL_ENGLAND_DATA.collectedAt}</span>
        </div>
        <div style={{ marginBottom: 32 }}>
          <SciStackedBarChart
            data={EPL_ENGLAND_DATA.clubs.map((c) => ({
              label: c.club,
              capped: c.capped,
              uncapped: c.uncapped,
            }))}
            series={[
              { key: 'capped', label: '成年队出场国脚', color: MORANDI.slateBlue },
              { key: 'uncapped', label: '入选未登场', color: MORANDI.ochreSand },
            ]}
            xLabel="（前）英格兰国脚人数"
            labelWidth={96}
            rowHeight={30}
            barHeight={15}
            ariaLabel="2025-26赛季英超拥有不超过3名英格兰国脚球队分布图"
          />
        </div>

        <div className="section-bar">
          <h3>球队与球员名单（当前显示 {filteredClubs.length} 支球队）</h3>
          <span className="section-bar-meta">11 CLUBS · 21 CAPPED + 2 UNCAPPED</span>
        </div>

        <div className="toolbar">
          <div className="tab-group">
            {[
              { id: 'ALL', label: '全部 (11)' },
              { id: '3', label: '3 人 (3)' },
              { id: '2', label: '2 人 (5)' },
              { id: '1', label: '1 人 (2)' },
              { id: '0', label: '0 人 (1)' },
            ].map((t) => (
              <button
                key={t.id}
                className={`tab-btn ${tierFilter === t.id ? 'active' : ''}`}
                onClick={() => setTierFilter(t.id)}
              >
                {t.label}
              </button>
            ))}
          </div>
          <div className="search-box">
            <Search size={14} />
            <input
              placeholder="检索球队 / 球员..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="table-scroll">
          <table className="editorial-table">
            <thead>
              <tr>
                <th>球队</th>
                <th>（前）英格兰国脚（≤3）</th>
                <th className="num">出场人数</th>
                <th className="num">总计</th>
              </tr>
            </thead>
            <tbody>
              {filteredClubs.map((c) => (
                <tr key={c.club}>
                  <td><strong>{c.club}</strong></td>
                  <td style={{ color: c.capped === 0 ? 'var(--muted)' : 'var(--ink)' }}>{c.playersText}</td>
                  <td className="num">{c.capped}</td>
                  <td className="num"><strong>{c.totalLabel}</strong></td>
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
   9. Leicester City 20-Season Unbroken England Internationals Streak (2007-2027)
   ============================================================================ */
function LeicesterEnglandView({ meta, onBack }) {
  const [leagueFilter, setLeagueFilter] = useState('全部')
  const [onlySingle, setOnlySingle] = useState(false)
  const [query, setQuery] = useState('')

  const seasonPoints = useMemo(
    () =>
      [...LEICESTER_ENGLAND_DATA.seasons]
        .reverse()
        .map((s) => ({
          label: s.short,
          value: s.cappedCount + s.uncappedCount,
          barColor: s.isBreak
            ? MORANDI.neutralGrey
            : s.singleCore
            ? MORANDI.terracotta
            : MORANDI.slateBlue,
          nodeFill: s.singleCore ? MORANDI.terracotta : s.isBreak ? MORANDI.neutralGrey : '#FFFFFF',
          nodeStroke: s.singleCore ? MORANDI.terracotta : MORANDI.charcoal,
        })),
    []
  )

  const topSeasonPlayers = useMemo(
    () =>
      LEICESTER_ENGLAND_DATA.players
        .slice(0, 12)
        .map((p) => ({ label: p.name, value: p.seasonCount })),
    []
  )

  const filteredSeasons = useMemo(() => {
    return LEICESTER_ENGLAND_DATA.seasons.filter((s) => {
      if (leagueFilter !== '全部' && s.league !== leagueFilter) return false
      if (onlySingle && !s.singleCore) return false
      if (query.trim()) {
        const q = query.toLowerCase()
        return (
          s.season.toLowerCase().includes(q) ||
          s.note.toLowerCase().includes(q) ||
          s.entries.some((e) => e.name.toLowerCase().includes(q))
        )
      }
      return true
    })
  }, [leagueFilter, onlySingle, query])

  return (
    <>
      <ArticleBand meta={meta} lead={LEICESTER_ENGLAND_DATA.lead} kpis={LEICESTER_ENGLAND_DATA.kpis} onBack={onBack} />
      <div className="wrap" style={{ paddingBottom: 64 }}>
        <div className="top-rule-note">
          <h3>判定规则与边界说明</h3>
          <p>{LEICESTER_ENGLAND_DATA.rulesNote}</p>
        </div>

        <div className="section-bar" style={{ marginTop: 28 }}>
          <h3>连续 20 季演变与球员分布</h3>
          <span className="section-bar-meta">2006-07 BREAK → 2026-27 STREAK</span>
        </div>
        <SciChartSwitcher
          tabs={[
            {
              id: 'timeline',
              label: '20 季人数演变（含 06-07 中断季）',
              meta: '红点为单核续命季',
              render: () => (
                <SciBarLineChart
                  points={seasonPoints}
                  yLabel="符合条件人数"
                  xLabel="赛季（2006-07 至 2026-27）"
                  labelFontSize={10}
                  height={295}
                  ariaLabel="莱斯特城2006-07至2026-27赛季英格兰国脚人数演变图"
                />
              ),
            },
            {
              id: 'longevity',
              label: '球员符合条件季数排行（前 12 人）',
              meta: 'n = 22 名独立球员',
              render: () => (
                <SciHorizontalBarChart
                  data={topSeasonPlayers}
                  xLabel="符合条件的莱斯特赛季数"
                  color={MORANDI.sageTeal}
                  labelWidth={112}
                  rowHeight={28}
                  barHeight={15}
                  ariaLabel="莱斯特城英格兰国脚符合条件季数排行"
                />
              ),
            },
          ]}
        />

        <div className="section-bar">
          <h3>逐季全纪录（当前显示 {filteredSeasons.length} 季）</h3>
          <span className="section-bar-meta">截至各赛季末累计：入选 / 出场</span>
        </div>

        <div className="toolbar">
          <div className="tab-group">
            {['全部', '英超', '英冠', '英甲'].map((lv) => (
              <button
                key={lv}
                className={`tab-btn ${leagueFilter === lv && !onlySingle ? 'active' : ''}`}
                onClick={() => {
                  setLeagueFilter(lv)
                  setOnlySingle(false)
                }}
              >
                {lv}
              </button>
            ))}
            <button
              className={`tab-btn ${onlySingle ? 'active' : ''}`}
              onClick={() => {
                setLeagueFilter('全部')
                setOnlySingle((v) => !v)
              }}
            >
              仅看单核续命季 (4)
            </button>
          </div>
          <div className="search-box">
            <Search size={14} />
            <input
              placeholder="检索赛季 / 球员 / 备注..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="table-scroll">
          <table className="editorial-table">
            <thead>
              <tr>
                <th>赛季</th>
                <th>级别</th>
                <th className="num">出场</th>
                <th className="num">未登场</th>
                <th>当季符合条件球员（截至当季末：入选/出场）</th>
                <th>赛季备注</th>
              </tr>
            </thead>
            <tbody>
              {filteredSeasons.map((s) => (
                <tr key={s.season}>
                  <td style={{ fontFamily: 'var(--font-mono)', whiteSpace: 'nowrap' }}>
                    <strong>{s.season}</strong>
                  </td>
                  <td style={{ whiteSpace: 'nowrap', color: 'var(--muted)' }}>{s.league}</td>
                  <td className="num"><strong>{s.cappedCount}</strong></td>
                  <td className="num" style={{ color: s.uncappedCount > 0 ? 'var(--ink)' : 'var(--muted)' }}>
                    {s.uncappedCount}
                  </td>
                  <td style={{ lineHeight: 1.75 }}>
                    {s.entries.length === 0 ? (
                      <span style={{ color: 'var(--muted)' }}>无（纪录中断）</span>
                    ) : (
                      s.entries.map((e, idx) => (
                        <span key={e.name}>
                          {idx > 0 && '、'}
                          <strong>{e.name}</strong>
                          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--muted)' }}>
                            （入选{e.squad}/出场{e.caps}
                            {e.uncapped ? '，入选未登场' : ''}
                            {e.tag ? `，${e.tag}` : ''}）
                          </span>
                        </span>
                      ))
                    )}
                  </td>
                  <td style={{ fontSize: 12.5, color: 'var(--muted)', maxWidth: 260 }}>{s.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="section-bar" style={{ marginTop: 36 }}>
          <h3>22 名独立球员英格兰成年队履历总表</h3>
          <span className="section-bar-meta">CAREER TOTALS · 22 PLAYERS</span>
        </div>
        <div className="table-scroll">
          <table className="editorial-table">
            <thead>
              <tr>
                <th>球员</th>
                <th>英文名</th>
                <th>符合条件的莱斯特赛季</th>
                <th className="num">季数</th>
                <th className="num">首次入选</th>
                <th className="num">首次出场</th>
                <th className="num">生涯入选</th>
                <th className="num">生涯出场</th>
              </tr>
            </thead>
            <tbody>
              {LEICESTER_ENGLAND_DATA.players.map((p) => (
                <tr key={p.en}>
                  <td><strong>{p.name}</strong></td>
                  <td style={{ color: 'var(--muted)', fontSize: 12.5 }}>{p.en}</td>
                  <td style={{ fontFamily: 'var(--font-mono)', fontSize: 12 }}>{p.seasons}</td>
                  <td className="num"><strong>{p.seasonCount}</strong></td>
                  <td className="num">{p.firstSquad}</td>
                  <td className="num" style={{ color: p.firstCap === '未登场' ? 'var(--muted)' : 'var(--ink)' }}>
                    {p.firstCap}
                  </td>
                  <td className="num">{p.totalSquad}</td>
                  <td className="num"><strong>{p.totalCaps}</strong></td>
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
   10. UECL 2021-24 Non-Top-5 Semi-Finalists Overview (Series Ep 1)
   ============================================================================ */
function UeclOverviewView({ meta, onBack }) {
  const [squadTeam, setSquadTeam] = useState('feyenoord')
  const [onlyLocked, setOnlyLocked] = useState(false)
  const [squadQuery, setSquadQuery] = useState('')
  const [routeTeam, setRouteTeam] = useState('feyenoord')

  const countBars = useMemo(
    () =>
      [...UECL_OVERVIEW_DATA.teams]
        .sort((a, b) => b.lockedCount - a.lockedCount)
        .map((t) => ({
          label: `${t.name}（${t.season.slice(2)}）`,
          value: t.lockedCount,
          color: t.id === 'olympiacos' ? MORANDI.terracotta : MORANDI.slateBlue,
        })),
    []
  )

  const peakMvBars = useMemo(
    () =>
      [...UECL_OVERVIEW_DATA.teams]
        .sort((a, b) => b.peakSumM - a.peakSumM)
        .map((t) => ({
          label: `${t.name}（${t.season.slice(2)}）`,
          value: t.peakSumM,
          color: t.id === 'olympiacos' ? MORANDI.terracotta : MORANDI.sageTeal,
        })),
    []
  )

  const matchBars = useMemo(
    () =>
      [...UECL_OVERVIEW_DATA.teams]
        .sort((a, b) => b.ueclMatches - a.ueclMatches)
        .map((t) => ({
          label: `${t.name}（${t.season.slice(2)}）`,
          value: t.ueclMatches,
          color: t.id === 'olympiacos' ? MORANDI.ochreSand : MORANDI.slateBlue,
        })),
    []
  )

  const activeSquadMeta = useMemo(
    () => UECL_OVERVIEW_DATA.teams.find((t) => t.id === squadTeam) || UECL_OVERVIEW_DATA.teams[0],
    [squadTeam]
  )

  const activeSquadRows = useMemo(() => {
    const base = UECL_FULL_SQUADS[squadTeam] || []
    return base.filter((p) => {
      if (onlyLocked && p.tag !== '潜力球员') return false
      if (squadQuery.trim()) {
        const q = squadQuery.toLowerCase()
        return (
          p.name.toLowerCase().includes(q) ||
          p.en.toLowerCase().includes(q) ||
          p.pos.toLowerCase().includes(q) ||
          p.nat.toLowerCase().includes(q)
        )
      }
      return true
    })
  }, [squadTeam, onlyLocked, squadQuery])

  const activeRouteMeta = useMemo(
    () => UECL_OVERVIEW_DATA.teams.find((t) => t.id === routeTeam) || UECL_OVERVIEW_DATA.teams[0],
    [routeTeam]
  )

  const filteredStages = useMemo(
    () => UECL_OVERVIEW_DATA.stageRows.filter((r) => r.teamId === routeTeam),
    [routeTeam]
  )

  return (
    <>
      <ArticleBand meta={meta} lead={UECL_OVERVIEW_DATA.lead} kpis={UECL_OVERVIEW_DATA.kpis} onBack={onBack} />
      <div className="wrap" style={{ paddingBottom: 64 }}>
        <div className="top-rule-note">
          <h3>统计口径与筛选边界</h3>
          <p>{UECL_OVERVIEW_DATA.rulesNote}</p>
        </div>

        {/* 1. 五支球队赛季历程简述 */}
        <div className="section-bar" style={{ marginTop: 28 }}>
          <h3>五支球队赛季历程简述</h3>
          <span className="section-bar-meta">TEAM DOSSIERS · 5 CLUBS</span>
        </div>
        <div className="open-grid">
          {UECL_OVERVIEW_DATA.teams.map((t) => (
            <div key={`card-${t.id}`} className="open-item">
              <div className="open-item-head">
                <span className="open-item-title">{t.name}（{t.season}）</span>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, fontWeight: 700 }}>{t.result}</span>
              </div>
              <div className="open-item-meta">{t.league} · {t.manager} · 潜力球员{t.lockedLabel}人</div>
              <p className="open-item-body">{t.narrative}</p>
            </div>
          ))}
        </div>

        {/* 2. 五队当季完整阵容（按球队切换） */}
        <div className="section-bar" style={{ marginTop: 40 }}>
          <h3>
            五队当季完整阵容：{activeSquadMeta.name}（{activeSquadMeta.season} · 显示{activeSquadRows.length}人）
          </h3>
          <span className="section-bar-meta">FULL SQUAD · 5-CLUB SWITCHER</span>
        </div>
        <div className="toolbar">
          <div className="tab-group">
            {UECL_OVERVIEW_DATA.teams.map((t) => (
              <button
                key={`squad-tab-${t.id}`}
                className={`tab-btn ${squadTeam === t.id ? 'active' : ''}`}
                onClick={() => setSquadTeam(t.id)}
              >
                {t.name}（{(UECL_FULL_SQUADS[t.id] || []).length}）
              </button>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 14, alignItems: 'center', flexWrap: 'wrap' }}>
            <button
              className={`tab-btn ${onlyLocked ? 'active' : ''}`}
              onClick={() => setOnlyLocked((v) => !v)}
            >
              仅看锁定潜力球员
            </button>
            <div className="search-box">
              <Search size={14} />
              <input
                placeholder="检索球员 / 位置 / 国籍..."
                value={squadQuery}
                onChange={(e) => setSquadQuery(e.target.value)}
              />
            </div>
          </div>
        </div>
        <div className="table-scroll">
          <table className="editorial-table">
            <thead>
              <tr>
                <th className="num">号码</th>
                <th>球员</th>
                <th>位置</th>
                <th>国籍</th>
                <th className="num">出生日期</th>
                <th className="num">赛季初年龄</th>
                <th className="num">赛季初身价</th>
                <th className="num">赛季末身价</th>
                <th className="num">后续峰值身价</th>
                <th>状态</th>
              </tr>
            </thead>
            <tbody>
              {activeSquadRows.map((p) => (
                <tr key={`${squadTeam}-${p.en}`}>
                  <td className="num" style={{ color: 'var(--muted)' }}>{p.no}</td>
                  <td>
                    <strong>{p.name}</strong>
                    {p.hasCn && (
                      <span style={{ color: 'var(--muted)', fontSize: 12, marginLeft: 8 }}>{p.en}</span>
                    )}
                  </td>
                  <td style={{ whiteSpace: 'nowrap' }}>{p.pos}</td>
                  <td style={{ whiteSpace: 'nowrap', color: 'var(--muted)' }}>{p.nat}</td>
                  <td className="num" style={{ fontSize: 12, color: 'var(--muted)' }}>{p.dob}</td>
                  <td className="num">{p.age}</td>
                  <td className="num" style={{ color: 'var(--muted)' }}>{p.mvStart}</td>
                  <td className="num">{p.mvEnd}</td>
                  <td className="num"><strong>{p.peakMv}</strong></td>
                  <td style={{ whiteSpace: 'nowrap' }}>
                    {p.tag === '潜力球员' && (
                      <span className="status-label" style={{ color: 'var(--accent)' }}>
                        <span className="status-dot dot-high" />潜力球员
                      </span>
                    )}
                    {p.tag === '附录提及' && (
                      <span className="status-label" style={{ color: 'var(--muted)' }}>
                        <span className="status-dot dot-mid" />附录提及
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* 3. 五支球队晋级路线与五大联赛交锋总览 + 按球队切换逐轮赛果 */}
        <div className="section-bar" style={{ marginTop: 40 }}>
          <h3>五支球队晋级路线与五大联赛交锋总览</h3>
          <span className="section-bar-meta">PROGRESSION OVERVIEW</span>
        </div>
        <div className="table-scroll">
          <table className="editorial-table">
            <thead>
              <tr>
                <th>球队（联赛）</th>
                <th>赛季</th>
                <th>成绩</th>
                <th>参赛起点</th>
                <th className="num">欧协联场次</th>
                <th>淘汰赛晋级路线</th>
                <th>五大联赛交锋记录</th>
              </tr>
            </thead>
            <tbody>
              {UECL_OVERVIEW_DATA.teams.map((t) => (
                <tr key={t.id}>
                  <td style={{ whiteSpace: 'nowrap' }}>
                    <strong>{t.name}</strong>
                    <span style={{ color: 'var(--muted)', fontSize: 12, marginLeft: 6 }}>{t.league}</span>
                  </td>
                  <td style={{ fontFamily: 'var(--font-mono)', whiteSpace: 'nowrap' }}>{t.season}</td>
                  <td style={{ whiteSpace: 'nowrap' }}><strong>{t.result}</strong></td>
                  <td style={{ whiteSpace: 'nowrap', color: 'var(--muted)' }}>{t.entry}</td>
                  <td className="num"><strong>{t.ueclMatches}</strong></td>
                  <td style={{ fontSize: 12.5, lineHeight: 1.6 }}>{t.knockoutRoute}</td>
                  <td style={{ fontSize: 12.5, color: 'var(--muted)', lineHeight: 1.6 }}>{t.top5Record}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="section-bar" style={{ marginTop: 32 }}>
          <h3>
            逐轮晋级赛果明细：{activeRouteMeta.name}（{activeRouteMeta.season} · {filteredStages.length}个阶段）
          </h3>
          <span className="section-bar-meta">ROUND-BY-ROUND RESULTS</span>
        </div>
        <div className="toolbar">
          <div className="tab-group">
            {UECL_OVERVIEW_DATA.teams.map((t) => (
              <button
                key={`route-tab-${t.id}`}
                className={`tab-btn ${routeTeam === t.id ? 'active' : ''}`}
                onClick={() => setRouteTeam(t.id)}
              >
                {t.name}（{t.season.slice(2)}）
              </button>
            ))}
          </div>
        </div>
        <div className="table-scroll">
          <table className="editorial-table">
            <thead>
              <tr>
                <th>阶段</th>
                <th>对手</th>
                <th>首回合/前三轮</th>
                <th>次回合/后三轮</th>
                <th>总比分/结果</th>
              </tr>
            </thead>
            <tbody>
              {filteredStages.map((r, i) => (
                <tr key={`${r.teamId}-${i}`}>
                  <td style={{ whiteSpace: 'nowrap' }}><strong>{r.stage}</strong></td>
                  <td>{r.opponent}</td>
                  <td style={{ fontSize: 12.5 }}>{r.leg1}</td>
                  <td style={{ fontSize: 12.5 }}>{r.leg2}</td>
                  <td style={{ fontWeight: 600, whiteSpace: 'nowrap' }}>{r.agg}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* 4. 五队潜力球员规模与赛程对比图表 + 概览表 */}
        <div className="section-bar" style={{ marginTop: 40 }}>
          <h3>五支球队潜力球员规模与赛程对比</h3>
          <span className="section-bar-meta">2021-22 TO 2023-24 · 5 CLUBS</span>
        </div>
        <SciChartSwitcher
          tabs={[
            {
              id: 'peak-mv',
              label: '潜力球员后续峰值身价总和（€M）',
              meta: '44名独立球员去重总计€1,177M',
              render: () => (
                <SciHorizontalBarChart
                  data={peakMvBars}
                  xLabel="锁定潜力球员后续峰值身价总和（百万欧元）"
                  valueFormatter={(d) => `€${d.value.toFixed(1)}M`}
                  labelWidth={138}
                  rightPad={84}
                  rowHeight={36}
                  barHeight={18}
                  ariaLabel="五支欧协联非五大联赛四强球队潜力球员后续峰值身价总和对比图"
                />
              ),
            },
            {
              id: 'count',
              label: '潜力球员人数分布',
              meta: '费耶诺德含跨队球员沃特·布尔格',
              render: () => (
                <SciHorizontalBarChart
                  data={countBars}
                  xLabel="锁定潜力球员人数（人）"
                  valueFormatter={(d) => `${d.value}人`}
                  labelWidth={138}
                  rightPad={72}
                  rowHeight={36}
                  barHeight={18}
                  ariaLabel="五支欧协联非五大联赛四强球队潜力球员人数分布图"
                />
              ),
            },
            {
              id: 'matches',
              label: '欧协联总赛程场次',
              meta: '奥林匹亚科斯由欧联小组第3降级参赛',
              render: () => (
                <SciHorizontalBarChart
                  data={matchBars}
                  xLabel="当季欧协联比赛场次（场）"
                  valueFormatter={(d) => `${d.value}场`}
                  labelWidth={138}
                  rightPad={72}
                  rowHeight={36}
                  barHeight={18}
                  ariaLabel="五支欧协联非五大联赛四强球队欧协联比赛场次对比图"
                />
              ),
            },
          ]}
        />

        <div className="section-bar" style={{ marginTop: 12 }}>
          <h3>五队当季阵容与潜力球员概览</h3>
          <span className="section-bar-meta">SQUAD PROFILE · AS OF 2026-12</span>
        </div>
        <div className="table-scroll">
          <table className="editorial-table">
            <thead>
              <tr>
                <th>球队</th>
                <th>赛季</th>
                <th>主教练</th>
                <th className="num">核验总人数</th>
                <th className="num">潜力球员人数</th>
                <th className="num">潜力球员后续峰值总和</th>
                <th>代表球员（赛季初→后续峰值）</th>
              </tr>
            </thead>
            <tbody>
              {UECL_OVERVIEW_DATA.teams.map((t) => (
                <tr key={`profile-${t.id}`}>
                  <td style={{ whiteSpace: 'nowrap' }}><strong>{t.name}</strong></td>
                  <td style={{ fontFamily: 'var(--font-mono)', whiteSpace: 'nowrap' }}>{t.season}</td>
                  <td style={{ fontSize: 12.5, color: 'var(--muted)' }}>{t.manager}</td>
                  <td className="num">{t.tmRegistered}</td>
                  <td className="num"><strong>{t.lockedLabel}</strong></td>
                  <td className="num"><strong>€{t.peakSumM.toFixed(1)}M</strong></td>
                  <td style={{ fontSize: 12.5, lineHeight: 1.6 }}>{t.repPlayers}</td>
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
   11. UECL Non-Top-5 Semi-Finalists Series (2): 2021-22 Feyenoord
   ============================================================================ */
function UeclFeyenoordView({ meta, onBack }) {
  const [groupFilter, setGroupFilter] = useState('全部')
  const [query, setQuery] = useState('')

  const groups = ['全部', '后防线与门将', '中前场核心', '当季出场不多']

  const feyenoordStages = useMemo(
    () => UECL_OVERVIEW_DATA.stageRows.filter((r) => r.teamId === 'feyenoord'),
    []
  )

  const mvJumpData = useMemo(
    () =>
      UECL_FEYENOORD_DATA.players.map((p) => ({
        label: p.name.replace('*', ''),
        start: p.mvStartM,
        gain: Number(Math.max(p.mvPeakM - p.mvStartM, 0).toFixed(1)),
      })),
    []
  )

  const appsBars = useMemo(
    () =>
      [...UECL_FEYENOORD_DATA.players]
        .sort((a, b) => b.totApps - a.totApps)
        .map((p) => ({
          label: p.name.replace('*', ''),
          value: p.totApps,
          color: p.totApps <= 12 ? MORANDI.ochreSand : MORANDI.slateBlue,
        })),
    []
  )

  const groupBars = useMemo(() => {
    const order = ['后防线与门将', '中前场核心', '当季出场不多']
    const colorMap = {
      后防线与门将: MORANDI.slateBlue,
      中前场核心: MORANDI.sageTeal,
      当季出场不多: MORANDI.ochreSand,
    }
    return order.map((g) => {
      const list = UECL_FEYENOORD_DATA.players.filter((p) => p.group === g)
      const sum = list.reduce((acc, p) => acc + p.mvPeakM, 0)
      return {
        label: `${g}（${list.length}人）`,
        value: Number(sum.toFixed(1)),
        color: colorMap[g],
      }
    })
  }, [])

  const filteredPlayers = useMemo(() => {
    return UECL_FEYENOORD_DATA.players.filter((p) => {
      if (groupFilter !== '全部' && p.group !== groupFilter) return false
      if (query.trim()) {
        const q = query.toLowerCase()
        return (
          p.name.toLowerCase().includes(q) ||
          p.en.toLowerCase().includes(q) ||
          p.pos.toLowerCase().includes(q) ||
          p.currentClub.toLowerCase().includes(q) ||
          p.ntRecord.toLowerCase().includes(q)
        )
      }
      return true
    })
  }, [groupFilter, query])

  const hero = UECL_FEYENOORD_DATA.seasonHero

  return (
    <>
      <ArticleBand meta={meta} lead={UECL_FEYENOORD_DATA.lead} kpis={UECL_FEYENOORD_DATA.kpis} onBack={onBack} />
      <div className="wrap" style={{ paddingBottom: 64 }}>
        <div className="top-rule-note">
          <h3>赛季背景与数据口径</h3>
          <p>{UECL_FEYENOORD_DATA.contextNote}</p>
        </div>

        {/* 1. 19场晋级路：五大关键战役 + 逐轮赛果表 */}
        <div className="section-bar" style={{ marginTop: 28 }}>
          <h3>19场晋级路：五大关键战役</h3>
          <span className="section-bar-meta">12W 5D 2L · 43 GOALS SCORED</span>
        </div>
        <div className="open-grid">
          {UECL_FEYENOORD_DATA.keyMatches.map((m) => (
            <div key={m.stage} className="open-item">
              <div className="open-item-head">
                <span className="open-item-title">{m.opponent}</span>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, fontWeight: 700 }}>{m.score}</span>
              </div>
              <div className="open-item-meta">{m.stage}</div>
              <p className="open-item-body">{m.detail}</p>
            </div>
          ))}
        </div>

        <div className="section-bar" style={{ marginTop: 32 }}>
          <h3>2021-22欧协联完整8阶段赛果</h3>
          <span className="section-bar-meta">QUALIFYING ROUND 2 TO TIRANA FINAL</span>
        </div>
        <div className="table-scroll">
          <table className="editorial-table">
            <thead>
              <tr>
                <th>阶段</th>
                <th>对手</th>
                <th>首回合/前三轮</th>
                <th>次回合/后三轮</th>
                <th>结果</th>
              </tr>
            </thead>
            <tbody>
              {feyenoordStages.map((r, i) => (
                <tr key={`fey-stage-${i}`}>
                  <td style={{ whiteSpace: 'nowrap' }}><strong>{r.stage}</strong></td>
                  <td>{r.opponent}</td>
                  <td style={{ fontSize: 12.5 }}>{r.leg1}</td>
                  <td style={{ fontSize: 12.5 }}>{r.leg2}</td>
                  <td style={{ fontWeight: 600, whiteSpace: 'nowrap' }}>{r.agg}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* 2. 自绘莫兰迪 SVG 图表组 */}
        <div className="section-bar" style={{ marginTop: 40 }}>
          <h3>13名潜力球员身价跃升与出场结构</h3>
          <span className="section-bar-meta">MORANDI SVG CHARTS · AS OF 2026-12</span>
        </div>
        <SciChartSwitcher
          tabs={[
            {
              id: 'mv-jump',
              label: '赛季初身价 vs 后续净增值（€M）',
              meta: '13人峰值总计€282M · 赛季初总计€80.2M',
              render: () => (
                <SciStackedBarChart
                  data={mvJumpData}
                  series={[
                    { key: 'start', label: '21-22赛季初身价', color: MORANDI.slateBlue },
                    { key: 'gain', label: '后续净增值至峰值', color: MORANDI.sageTeal },
                  ]}
                  xLabel="市场身价（百万欧元）"
                  labelWidth={128}
                  rowHeight={32}
                  ariaLabel="2021-22费耶诺德13名潜力球员赛季初身价与后续峰值身价对比图"
                />
              ),
            },
            {
              id: 'tot-apps',
              label: '2021-22赛季各项赛事总出场',
              meta: '赭砂色标示当季出场≤12次的潜力球员',
              render: () => (
                <SciHorizontalBarChart
                  data={appsBars}
                  xLabel="2021-22赛季各项赛事出场次数（场）"
                  valueFormatter={(d) => `${d.value}场`}
                  labelWidth={128}
                  rightPad={72}
                  rowHeight={32}
                  barHeight={16}
                  ariaLabel="2021-22费耶诺德13名潜力球员当季总出场次数图"
                />
              ),
            },
            {
              id: 'group-peak',
              label: '按阵容板块统计峰值身价总和',
              meta: '后防线与门将5人 · 中前场核心5人 · 当季出场不多3人',
              render: () => (
                <SciHorizontalBarChart
                  data={groupBars}
                  xLabel="后续峰值身价总和（百万欧元）"
                  valueFormatter={(d) => `€${d.value.toFixed(1)}M`}
                  labelWidth={168}
                  rightPad={84}
                  rowHeight={42}
                  barHeight={20}
                  ariaLabel="2021-22费耶诺德潜力球员按阵容板块统计峰值身价总和图"
                />
              ),
            },
          ]}
        />

        {/* 3. 13名潜力球员完整三线表 */}
        <div className="section-bar" style={{ marginTop: 12 }}>
          <h3>13名潜力球员完整明细（当前显示{filteredPlayers.length}人）</h3>
          <span className="section-bar-meta">SORTED BY PEAK MV · AS OF 2026-12</span>
        </div>
        <div className="toolbar">
          <div className="tab-group">
            {groups.map((g) => (
              <button
                key={`fey-grp-${g}`}
                className={`tab-btn ${groupFilter === g ? 'active' : ''}`}
                onClick={() => setGroupFilter(g)}
              >
                {g}
              </button>
            ))}
          </div>
          <div className="search-box">
            <Search size={14} />
            <input
              placeholder="检索球员 / 位置 / 俱乐部 / 国家队..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>
        <div className="table-scroll">
          <table className="editorial-table">
            <thead>
              <tr>
                <th>球员</th>
                <th>位置</th>
                <th className="num">赛季初年龄</th>
                <th className="num">21-22欧协联 / 总出场</th>
                <th className="num">赛季初→峰值→当前</th>
                <th className="num">首次达峰</th>
                <th>当前俱乐部</th>
                <th>成年国家队履历</th>
              </tr>
            </thead>
            <tbody>
              {filteredPlayers.map((p) => (
                <tr key={`fey-p-${p.en}`}>
                  <td style={{ whiteSpace: 'nowrap' }}>
                    <strong>{p.name}</strong>
                    <span style={{ color: 'var(--muted)', fontSize: 12, marginLeft: 8 }}>{p.en}</span>
                  </td>
                  <td style={{ whiteSpace: 'nowrap' }}>{p.pos}</td>
                  <td className="num">{p.ageStart}</td>
                  <td className="num" style={{ fontSize: 12.5 }}>
                    {p.ueclApps}场{p.ueclGoals}球 / {p.totApps}场{p.totGoals}球
                  </td>
                  <td className="num" style={{ fontSize: 12.5, whiteSpace: 'nowrap' }}>
                    €{p.mvStartM}M → <strong>€{p.mvPeakM}M</strong> → €{p.mvCurrentM}M
                  </td>
                  <td className="num" style={{ fontSize: 12, color: 'var(--muted)', whiteSpace: 'nowrap' }}>
                    {p.firstPeakDate}
                  </td>
                  <td style={{ whiteSpace: 'nowrap' }}>{p.currentClub}</td>
                  <td style={{ color: 'var(--muted)', whiteSpace: 'nowrap' }}>{p.ntRecord}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* 4. 逐人后续发展档案 */}
        {['后防线与门将', '中前场核心', '当季出场不多'].map((grpName) => {
          const list = UECL_FEYENOORD_DATA.players.filter((p) => p.group === grpName)
          return (
            <div key={`dossier-grp-${grpName}`}>
              <div className="section-bar" style={{ marginTop: 36 }}>
                <h3>{grpName}（{list.length}人）</h3>
                <span className="section-bar-meta">PLAYER DOSSIERS</span>
              </div>
              <div className="open-grid">
                {list.map((p) => (
                  <div key={`bio-${p.en}`} className="open-item">
                    <div className="open-item-head">
                      <span className="open-item-title">{p.name}</span>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, fontWeight: 700 }}>
                        €{p.mvStartM}M → €{p.mvPeakM}M
                      </span>
                    </div>
                    <div className="open-item-meta">
                      {p.pos} · {p.currentClub} · {p.ntRecord}
                    </div>
                    <p className="open-item-body">{p.bio}</p>
                  </div>
                ))}
              </div>
            </div>
          )
        })}

        {/* 5. 未列入名单的赛季英雄 */}
        <div className="section-bar" style={{ marginTop: 36 }}>
          <h3>未列入名单的赛季英雄：{hero.name}</h3>
          <span className="section-bar-meta">SEASON HERO · TOP SCORER</span>
        </div>
        <div className="top-rule-note" style={{ marginTop: 0 }}>
          <h3>{hero.name}（{hero.en}）· {hero.stats}</h3>
          <p>{hero.narrative}</p>
        </div>
      </div>
    </>
  )
}
