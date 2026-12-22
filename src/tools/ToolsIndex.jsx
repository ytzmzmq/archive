import { ArrowRight, Download } from 'lucide-react'
import { TOOLS_CATALOG, TOTAL_TOOL_GUIDES } from './data/tools'

function getBasePrefix() {
  if (typeof window === 'undefined') return ''
  const p = window.location.pathname
  if (p === '/archive' || p.startsWith('/archive/')) return '/archive'
  return ''
}

function getDownloadUrl(toolId, fileName) {
  return `${getBasePrefix()}/downloads/${toolId}/${encodeURIComponent(fileName)}`
}

export default function ToolsIndex({ onOpenTool }) {
  const sortedTools = [...TOOLS_CATALOG].sort((a, b) => b.date.localeCompare(a.date))
  const latestYear = sortedTools[0]?.date?.slice(0, 4) || '2026'

  return (
    <div>
      <section className="dark-band">
        <div className="wrap">
          <div className="eyebrow-inv">
            <span>DOSSIER 04 — OPEN SOURCE TOOLS</span>
            <span>/</span>
            <span>开源工具目录</span>
          </div>
          <h1 className="display-h1">开源工具与配套资料</h1>
          <p className="dark-band-lead">
            收录个人开发并开源的学习辅助与效率工具，点击具体项目进入完整功能说明、在线速查手册与分发包下载页。
          </p>

          <div className="kpi-strip">
            <div className="kpi-cell">
              <div className="kpi-num">{String(TOOLS_CATALOG.length).padStart(2, '0')}</div>
              <div className="kpi-lbl">收录开源工具</div>
            </div>
            <div className="kpi-cell">
              <div className="kpi-num">{String(TOTAL_TOOL_GUIDES).padStart(2, '0')}</div>
              <div className="kpi-lbl">配套速查手册</div>
            </div>
            <div className="kpi-cell">
              <div className="kpi-num">05</div>
              <div className="kpi-lbl">分文件直链下载</div>
            </div>
            <div className="kpi-cell">
              <div className="kpi-num">{latestYear}</div>
              <div className="kpi-lbl">最近更新年份</div>
            </div>
          </div>
        </div>
      </section>

      <section className="wrap dossier-catalog">
        {sortedTools.map((tool, i) => (
          <article
            key={tool.id}
            className="catalog-row"
            onClick={() => onOpenTool(tool.id)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && onOpenTool(tool.id)}
          >
            <div className="catalog-idx">{String(i + 1).padStart(2, '0')}</div>
            <div>
              <div className="catalog-tag">
                {tool.category} · {tool.version} · {tool.date}
              </div>
              <h2 className="catalog-title">{tool.name}</h2>
              <p className="catalog-summary">{tool.summary}</p>
            </div>
            <div className="catalog-side">
              <div className="catalog-metrics">
                {tool.metrics.slice(0, 3).map((m) => (
                  <div key={m.label}>
                    {m.label}：{m.value}
                  </div>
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
                <a
                  href={getDownloadUrl(tool.id, tool.bundle.file)}
                  download={tool.bundle.file}
                  onClick={(e) => e.stopPropagation()}
                  style={{ color: 'var(--muted)', display: 'inline-flex', alignItems: 'center', gap: 4 }}
                >
                  直接下载 <Download size={11} />
                </a>
                <span
                  style={{
                    fontWeight: 700,
                    color: 'var(--accent)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                  }}
                >
                  进入项目 <ArrowRight size={13} />
                </span>
              </div>
            </div>
          </article>
        ))}
      </section>
    </div>
  )
}
