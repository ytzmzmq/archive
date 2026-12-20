import { useMemo, useState } from 'react'
import { ArrowLeft, ExternalLink, Search } from 'lucide-react'
import {
  ASIA_EUROPE_DATA,
  DENMARK_DATA,
  FOOTBALL_ARTICLES,
  FOSSILS_DATA,
  GERMANY_DATA,
  SCHALKE_DATA,
} from '../data/football'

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
      {articleId === 'asia-europe-1' && <AsiaEuropeView meta={meta} onBack={onBack} />}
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
          <span>/</span>
          <a
            href={meta.zhihuUrl}
            target="_blank"
            rel="noreferrer"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 4, textDecoration: 'underline' }}
          >
            知乎原稿 <ExternalLink size={11} />
          </a>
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

        <div className="top-rule-note">
          <h3>结论：不是诅咒，是结构</h3>
          <p>{DENMARK_DATA.conclusion}</p>
          <div style={{ marginTop: 12, fontSize: 12, color: 'var(--muted)', fontFamily: 'var(--font-mono)' }}>
            SOURCES: {DENMARK_DATA.sources.join(' · ')}
          </div>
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

        <div className="top-rule-note">
          <h3>结语：体系与彩票</h3>
          <p>{GERMANY_DATA.conclusion}</p>
          <div style={{ marginTop: 12, fontSize: 12, color: 'var(--muted)', fontFamily: 'var(--font-mono)' }}>
            SOURCES: {GERMANY_DATA.sources.join(' · ')}
          </div>
        </div>
      </div>
    </>
  )
}

/* ============================================================================
   3. World Cup 2026 Fossils View
   ============================================================================ */
function FossilsView({ meta, onBack }) {
  const [conf, setConf] = useState('ALL')
  const [era, setEra] = useState('ALL')
  const [prob, setProb] = useState('ALL')
  const [hideErrata, setHideErrata] = useState(false)
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    return FOSSILS_DATA.players.filter((p) => {
      if (hideErrata && p.errata) return false
      if (conf !== 'ALL' && p.conf !== conf) return false
      if (era !== 'ALL' && !p.eras.includes(era)) return false
      if (prob !== 'ALL' && p.prob !== prob) return false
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
  }, [conf, era, prob, hideErrata, query])

  return (
    <>
      <ArticleBand meta={meta} lead={FOSSILS_DATA.lead} kpis={FOSSILS_DATA.kpis} onBack={onBack} />
      <div className="wrap" style={{ paddingBottom: 64 }}>
        <div className="section-bar" style={{ marginTop: 36 }}>
          <h3>2006 年世界杯“幸存者”高光榜（4人）</h3>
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
                <th>当前俱乐部</th>
                <th>2026 概率</th>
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
                    <span className="status-label">
                      <span className={`status-dot ${probDotClass(s.prob)}`} />
                      {s.prob}
                    </span>
                  </td>
                  <td style={{ fontSize: 12.5, color: 'var(--muted)' }}>{s.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="section-bar" style={{ marginTop: 36 }}>
          <h3>六大洲全员检索表（当前 {filtered.length} 人）</h3>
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
              <button className={`tab-btn ${hideErrata ? 'active' : ''}`} onClick={() => setHideErrata(!hideErrata)}>
                {hideErrata ? '已隐藏勘误' : '隐藏评论区勘误'}
              </button>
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
                <th>当前俱乐部</th>
                <th>2026 概率</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={`${p.name}-${p.country}`}>
                  <td>
                    <strong>{p.name}</strong>
                    {p.errata && (
                      <span className="status-label" style={{ marginLeft: 10, color: '#be185d' }} title={p.errata}>
                        <span className="status-dot dot-errata" />勘误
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
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="top-rule-note">
          <h3>数据口径与勘误说明</h3>
          <p>
            本表依据知乎原稿及作者评论区勘误整理：原稿共列 57 人次，其中克拉马里奇与默尼耶实际未入选 2014 世界杯大名单，已在表中标出「勘误」并支持一键过滤。
          </p>
          <div style={{ marginTop: 10, fontSize: 12, color: 'var(--muted)', fontFamily: 'var(--font-mono)' }}>
            SOURCES: {FOSSILS_DATA.sources.join(' · ')}
          </div>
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
   5. Asian Players in Europe Vol. 1 View
   ============================================================================ */
function AsiaEuropeView({ meta, onBack }) {
  return (
    <>
      <ArticleBand meta={meta} lead={ASIA_EUROPE_DATA.lead} onBack={onBack} />
      <div className="wrap" style={{ paddingBottom: 64 }}>
        <div className="top-rule-note">
          <h3>原表国家队层级色标体系</h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20, marginTop: 10 }}>
            {ASIA_EUROPE_DATA.legend.map((l) => (
              <div key={l.label} style={{ fontSize: 13.5 }}>
                <span className="status-label" style={{ marginRight: 6 }}>
                  <span
                    className={`status-dot ${
                      l.style === 'badge-mid-high' ? 'dot-mid-high' : l.style === 'badge-high' ? 'dot-high' : 'dot-low'
                    }`}
                  />
                  {l.label}
                </span>
                <span style={{ color: 'var(--muted)' }}>— {l.desc}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="open-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))' }}>
          {ASIA_EUROPE_DATA.countries.map((c) => (
            <div key={c.name} className="open-item">
              <div className="open-item-title" style={{ fontSize: 19, marginBottom: 4 }}>{c.name}</div>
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

        <div className="top-rule-note">
          <h3>后续数据扩展位</h3>
          <p>
            原知乎文章中该篇以 3 张彩色电子表格截图展示明细。后续把本地 Excel 明细导入后，本页可直接升级为完整的逐人三线交互表。
          </p>
        </div>
      </div>
    </>
  )
}
