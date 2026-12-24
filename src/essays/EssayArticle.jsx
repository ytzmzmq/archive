import { ArrowLeft, ExternalLink } from 'lucide-react'
import { ESSAYS_LIST } from './data/essays'
import ToolMarkdown from '../tools/ToolMarkdown'

export default function EssayArticle({ essayId, onBack }) {
  const essay = ESSAYS_LIST.find((e) => e.id === essayId) || ESSAYS_LIST[0]

  return (
    <div>
      <section className="dark-band">
        <div className="wrap">
          {onBack && (
            <button className="back-link" onClick={onBack}>
              <ArrowLeft size={13} /> RETURN TO ESSAYS
            </button>
          )}
          <div className="eyebrow-inv">
            <span>{essay.tag}</span>
            <span>/</span>
            <span>{essay.date}</span>
            {essay.zhihuUrl && (
              <>
                <span>/</span>
                <a
                  href={essay.zhihuUrl}
                  target="_blank"
                  rel="noreferrer"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 4, textDecoration: 'underline' }}
                >
                  知乎原稿 <ExternalLink size={11} />
                </a>
              </>
            )}
          </div>
          <h1 className="display-h1">{essay.title}</h1>
          <p className="dark-band-lead">{essay.summary}</p>

          <div className="kpi-strip">
            <div className="kpi-cell">
              <div className="kpi-num">{essay.draftDate}</div>
              <div className="kpi-lbl">初稿成稿日期</div>
            </div>
            <div className="kpi-cell">
              <div className="kpi-num">{essay.date}</div>
              <div className="kpi-lbl">复盘发表日期</div>
            </div>
            <div className="kpi-cell">
              <div className="kpi-num">02</div>
              <div className="kpi-lbl">对话与反思篇章</div>
            </div>
            <div className="kpi-cell">
              <div className="kpi-num">{essay.wordCount}</div>
              <div className="kpi-lbl">全文篇幅</div>
            </div>
          </div>
        </div>
      </section>

      <article className="wrap-narrow essay-body">
        {essay.preface && (
          <div className="top-rule-note" style={{ marginTop: 0 }}>
            <h3>缘起</h3>
            <p style={{ color: 'var(--ink)', lineHeight: 1.85 }}>{essay.preface}</p>
          </div>
        )}

        <section className="essay-classical">
          <header className="essay-part-head">
            <div className="eyebrow" style={{ marginBottom: 6 }}>
              <span>PART I · 原文实录</span>
              <span>/</span>
              <span>{essay.draftDate}</span>
            </div>
            <h2 className="essay-classical-title">{essay.classicalTitle}</h2>
            <div className="essay-classical-byline">{essay.classicalByline}</div>
          </header>

          <div className="essay-classical-prose">
            {essay.classicalParagraphs.map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}
          </div>
        </section>

        <section className="essay-reflection">
          <header className="essay-part-head">
            <div className="eyebrow" style={{ marginBottom: 6 }}>
              <span>PART II · 跨年复盘</span>
              <span>/</span>
              <span>{essay.date}</span>
            </div>
            <h2 className="essay-classical-title">{essay.reflectionTitle}</h2>
            <div className="essay-classical-byline">{essay.reflectionLead}</div>
          </header>

          <ToolMarkdown markdown={essay.reflectionMarkdown} />
        </section>

        {essay.zhihuUrl && (
          <div className="essay-footer-link">
            <a href={essay.zhihuUrl} target="_blank" rel="noreferrer">
              阅读知乎原文 <ExternalLink size={13} />
            </a>
          </div>
        )}
      </article>
    </div>
  )
}
