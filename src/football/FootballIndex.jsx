import { ArrowRight, ExternalLink } from 'lucide-react'
import { FOOTBALL_ARTICLES } from './data/football'

export default function FootballIndex({ onOpenArticle }) {
  const sortedArticles = [...FOOTBALL_ARTICLES].sort((a, b) => b.date.localeCompare(a.date))

  return (
    <div>
      <section className="dark-band">
        <div className="wrap">
          <div className="eyebrow-inv">
            <span>DOSSIER 01 — FOOTBALL DATA ARCHIVE</span>
            <span>/</span>
            <span>一些无聊的搜集</span>
          </div>
          <h1 className="display-h1">足球数据档案与结构化盘点</h1>
          <p className="dark-band-lead">
            基于 Transfermarkt、FIFA、RSSSF 等公开数据的跨赛季与跨届别盘点。
          </p>

          <div className="kpi-strip">
            <div className="kpi-cell">
              <div className="kpi-num">{String(FOOTBALL_ARTICLES.length).padStart(2, '0')}</div>
              <div className="kpi-lbl">深度专题盘点</div>
            </div>
            <div className="kpi-cell">
              <div className="kpi-num">322</div>
              <div className="kpi-lbl">结构化追踪球员</div>
            </div>
            <div className="kpi-cell">
              <div className="kpi-num">06</div>
              <div className="kpi-lbl">覆盖大洲联合会</div>
            </div>
            <div className="kpi-cell">
              <div className="kpi-num">2026</div>
              <div className="kpi-lbl">最新追踪赛季</div>
            </div>
          </div>
        </div>
      </section>

      <section className="wrap dossier-catalog">
        {sortedArticles.map((art, i) => (
          <article
            key={art.id}
            className="catalog-row"
            onClick={() => onOpenArticle(art.id)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && onOpenArticle(art.id)}
          >
            <div className="catalog-idx">{String(i + 1).padStart(2, '0')}</div>
            <div>
              <div className="catalog-tag">
                {art.tag} · {art.date}
              </div>
              <h2 className="catalog-title">{art.title}</h2>
              <p className="catalog-summary">{art.summary}</p>
            </div>
            <div className="catalog-side">
              <div className="catalog-metrics">
                {art.metrics.map((m) => (
                  <div key={m}>{m}</div>
                ))}
              </div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 14,
                  marginTop: 8,
                  fontFamily: 'var(--font-mono)',
                  fontSize: 12,
                }}
              >
                {art.zhihuUrl && (
                  <a
                    href={art.zhihuUrl}
                    target="_blank"
                    rel="noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    style={{ color: 'var(--muted)', display: 'inline-flex', alignItems: 'center', gap: 4 }}
                  >
                    知乎原稿 <ExternalLink size={11} />
                  </a>
                )}
                <span style={{ fontWeight: 700, color: 'var(--accent)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  进入数据 <ArrowRight size={13} />
                </span>
              </div>
            </div>
          </article>
        ))}
      </section>
    </div>
  )
}
