import { useState } from 'react'
import { ExternalLink } from 'lucide-react'
import { WEIQI_ARTICLES, WEIQI_COLUMN, WEIQI_GLOSSARY } from './data/weiqi'
import GoRatingsExplorer from './GoRatingsExplorer'
import GoTournamentsExplorer from './GoTournamentsExplorer'

export default function WeiqiPage() {
  const [tab, setTab] = useState('notes')
  const [series, setSeries] = useState('全部')
  const seriesList = ['全部', '热谱分析译丛', '死活常型研究']
  const visible = WEIQI_ARTICLES.filter((a) => (series === '全部' ? true : a.series === series))

  return (
    <div>
      <section className="weiqi-band">
        <div className="wrap" style={{ position: 'relative' }}>
          <div className="eyebrow-inv">
            <span>DOSSIER 03 — GO THEORY &amp; HISTORICAL RATINGS</span>
            <span>/</span>
            <a
              href={WEIQI_COLUMN.zhihuUrl}
              target="_blank"
              rel="noreferrer"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 4, textDecoration: 'underline' }}
            >
              知乎专栏原址 <ExternalLink size={11} />
            </a>
          </div>
          <h1 className="display-h1">{WEIQI_COLUMN.title}</h1>
          <p className="dark-band-lead">
            {WEIQI_COLUMN.subtitle}，集成GoRatings 1980–2026历史等级分档案（4,700条年度记录）与2010–2020全球及中国围棋大赛档案（226届世界大赛、团体对抗与中国国内/女子大赛交互图谱，含农心杯、天元/名人/倡棋/烂柯/阿含/棋圣/龙星/建桥杯、498届历届冠亚军及中国围甲11季官方总榜）。
          </p>
        </div>
      </section>

      <div className="wrap">
        <div className="toolbar" style={{ marginBottom: 0 }}>
          <div className="tab-group" style={{ gap: '4px 24px' }}>
            <button
              className={`tab-btn ${tab === 'notes' ? 'active' : ''}`}
              onClick={() => setTab('notes')}
              style={{ fontSize: 14.5 }}
            >
              理论与译注（{WEIQI_ARTICLES.length}篇）
            </button>
            <button
              className={`tab-btn ${tab === 'tournaments' ? 'active' : ''}`}
              onClick={() => setTab('tournaments')}
              style={{ fontSize: 14.5 }}
            >
              大赛档案与对阵图（2010–2020）
            </button>
            <button
              className={`tab-btn ${tab === 'ratings' ? 'active' : ''}`}
              onClick={() => setTab('ratings')}
              style={{ fontSize: 14.5 }}
            >
              GoRatings历史榜（1980–2026）
            </button>
          </div>
        </div>
      </div>

      {tab === 'tournaments' ? (
        <section className="wrap">
          <GoTournamentsExplorer />
        </section>
      ) : tab === 'ratings' ? (
        <section className="wrap">
          <GoRatingsExplorer />
        </section>
      ) : (
        <section className="wrap weiqi-grid">
          <div>
            <div className="toolbar" style={{ paddingTop: 0 }}>
              <div className="tab-group">
                {seriesList.map((s) => (
                  <button
                    key={s}
                    className={`tab-btn ${series === s ? 'active' : ''}`}
                    onClick={() => setSeries(s)}
                  >
                    {s}
                  </button>
                ))}
              </div>
              <span className="section-bar-meta">共 {visible.length} 篇</span>
            </div>

            {visible.map((art) => (
              <article key={art.id} className="weiqi-entry">
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    fontFamily: 'var(--font-mono)',
                    fontSize: 12,
                    color: 'var(--muted)',
                  }}
                >
                  <span>
                    <span className={art.stone === 'black' ? 'stone-black' : 'stone-white'} />
                    {art.series}
                  </span>
                  <span>{art.date}</span>
                </div>
                <h3>{art.title}</h3>
                <p style={{ margin: '0 0 12px', color: 'var(--muted)', fontSize: 14.5 }}>{art.excerpt}</p>
                <ul className="md-list" style={{ fontSize: 13.5 }}>
                  {art.highlights.map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ul>
                <a
                  href={art.url}
                  target="_blank"
                  rel="noreferrer"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 5,
                    fontFamily: 'var(--font-mono)',
                    fontSize: 12.5,
                    fontWeight: 700,
                    color: 'var(--accent)',
                  }}
                >
                  阅读知乎原文（含棋谱配图） <ExternalLink size={12} />
                </a>
              </article>
            ))}
          </div>

          <aside className="weiqi-glossary">
            <h3>热谱与官子术语对照</h3>
            <p style={{ fontSize: 12.5, color: 'var(--muted)', margin: '0 0 12px' }}>
              提炼自《围棋热谱分析论文翻译（1）–（4）》的中英术语约定：
            </p>
            {WEIQI_GLOSSARY.map((g) => (
              <div key={g.en} className="glossary-row">
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13.5, fontWeight: 700 }}>
                  <span>{g.zh}</span>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--accent)' }}>{g.en}</span>
                </div>
                <div style={{ fontSize: 12.5, color: 'var(--muted)', marginTop: 3 }}>{g.desc}</div>
              </div>
            ))}
          </aside>
        </section>
      )}
    </div>
  )
}
