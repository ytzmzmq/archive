import { ArrowRight, ExternalLink } from 'lucide-react'
import { ESSAYS_LIST } from './data/essays'

export default function EssaysIndex({ onOpenEssay }) {
  const sorted = [...ESSAYS_LIST].sort((a, b) => b.date.localeCompare(a.date))
  const latestYear = sorted[0]?.date?.slice(0, 4) || '2026'

  return (
    <div>
      <section className="dark-band">
        <div className="wrap">
          <div className="eyebrow-inv">
            <span>DOSSIER 05 — ESSAYS &amp; DIALOGUES</span>
            <span>/</span>
            <span>我的随笔</span>
          </div>
          <h1 className="display-h1">我的随笔与长谈录</h1>
          <p className="dark-band-lead">
            收录围绕科教体制、产业周期、技术演进与人机对谈展开的长篇随笔、论辩实录与跨年复盘。
          </p>

          <div className="kpi-strip">
            <div className="kpi-cell">
              <div className="kpi-num">{String(ESSAYS_LIST.length).padStart(2, '0')}</div>
              <div className="kpi-lbl">收录随笔篇目</div>
            </div>
            <div className="kpi-cell">
              <div className="kpi-num">2025–2026</div>
              <div className="kpi-lbl">对谈与复盘跨度</div>
            </div>
            <div className="kpi-cell">
              <div className="kpi-num">02</div>
              <div className="kpi-lbl">跨世代模型对照</div>
            </div>
            <div className="kpi-cell">
              <div className="kpi-num">{latestYear}</div>
              <div className="kpi-lbl">最近收录年份</div>
            </div>
          </div>
        </div>
      </section>

      <section className="wrap dossier-catalog">
        {sorted.map((essay, i) => (
          <article
            key={essay.id}
            className="catalog-row"
            onClick={() => onOpenEssay(essay.id)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && onOpenEssay(essay.id)}
          >
            <div className="catalog-idx">{String(i + 1).padStart(2, '0')}</div>
            <div>
              <div className="catalog-tag">
                {essay.tag} · {essay.date}
              </div>
              <h2 className="catalog-title">{essay.title}</h2>
              <p className="catalog-summary">{essay.summary}</p>
            </div>
            <div className="catalog-side">
              <div className="catalog-metrics">
                {essay.metrics.map((m) => (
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
                {essay.zhihuUrl && (
                  <a
                    href={essay.zhihuUrl}
                    target="_blank"
                    rel="noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    style={{ color: 'var(--muted)', display: 'inline-flex', alignItems: 'center', gap: 4 }}
                  >
                    知乎原稿 <ExternalLink size={11} />
                  </a>
                )}
                <span
                  style={{
                    fontWeight: 700,
                    color: 'var(--accent)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                  }}
                >
                  阅读全文 <ArrowRight size={13} />
                </span>
              </div>
            </div>
          </article>
        ))}
      </section>
    </div>
  )
}
