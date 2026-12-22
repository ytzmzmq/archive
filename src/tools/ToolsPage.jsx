import { useMemo, useState } from 'react'
import { ArrowLeft, Check, Copy, Download, Search } from 'lucide-react'
import { TOOLS_CATALOG } from './data/tools'
import ToolMarkdown from './ToolMarkdown'

function getBasePrefix() {
  if (typeof window === 'undefined') return ''
  const p = window.location.pathname
  if (p === '/archive' || p.startsWith('/archive/')) return '/archive'
  return ''
}

function getDownloadUrl(toolId, fileName) {
  return `${getBasePrefix()}/downloads/${toolId}/${encodeURIComponent(fileName)}`
}

export default function ToolsPage({ toolId, onBack }) {
  const activeTool =
    TOOLS_CATALOG.find((t) => t.id === toolId) || TOOLS_CATALOG[0]

  const [tab, setTab] = useState('overview')
  const [selectedGuideId, setSelectedGuideId] = useState(activeTool.guides[0]?.id || '')
  const [guideQuery, setGuideQuery] = useState('')
  const [copied, setCopied] = useState(false)

  const filteredGuides = useMemo(() => {
    const q = guideQuery.trim().toLowerCase()
    if (!q) return activeTool.guides
    return activeTool.guides.filter(
      (g) =>
        g.title.toLowerCase().includes(q) ||
        g.summary.toLowerCase().includes(q) ||
        g.markdown.toLowerCase().includes(q)
    )
  }, [activeTool, guideQuery])

  const activeGuide = useMemo(() => {
    return (
      filteredGuides.find((g) => g.id === selectedGuideId) ||
      filteredGuides[0] ||
      null
    )
  }, [filteredGuides, selectedGuideId])

  const copyPrompt = async () => {
    const text = activeTool.aiPrompt
    const markDone = () => {
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2200)
    }
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text)
        markDone()
        return
      }
    } catch {
      // Fallback below
    }
    const ta = document.createElement('textarea')
    ta.value = text
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    try {
      document.execCommand('copy')
      markDone()
    } catch {
      // ignore
    }
    document.body.removeChild(ta)
  }

  return (
    <div>
      <section className="dark-band">
        <div className="wrap">
          {onBack && (
            <button className="back-link" onClick={onBack}>
              <ArrowLeft size={13} /> RETURN TO OPEN SOURCE TOOLS
            </button>
          )}
          <div className="eyebrow-inv">
            <span>{activeTool.code}</span>
            <span>/</span>
            <span>{activeTool.category}</span>
            <span>/</span>
            <span>{activeTool.version}</span>
            <span>/</span>
            <span>{activeTool.date}</span>
          </div>
          <h1 className="display-h1">{activeTool.name}</h1>
          <p className="dark-band-lead">{activeTool.summary}</p>

          <div className="kpi-strip">
            {activeTool.metrics.map((m) => (
              <div key={m.label} className="kpi-cell">
                <div className="kpi-num">{m.value}</div>
                <div className="kpi-lbl">{m.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="wrap">
        <div className="toolbar" style={{ marginBottom: 0 }}>
          <div className="tab-group" style={{ gap: '4px 24px' }}>
            <button
              className={`tab-btn ${tab === 'overview' ? 'active' : ''}`}
              onClick={() => setTab('overview')}
              style={{ fontSize: 14.5 }}
            >
              简介与下载
            </button>
            <button
              className={`tab-btn ${tab === 'guides' ? 'active' : ''}`}
              onClick={() => setTab('guides')}
              style={{ fontSize: 14.5 }}
            >
              考前速查手册（{activeTool.guides.length} 篇）
            </button>
            <button
              className={`tab-btn ${tab === 'arch' ? 'active' : ''}`}
              onClick={() => setTab('arch')}
              style={{ fontSize: 14.5 }}
            >
              模块与实现
            </button>
          </div>

          <a
            href={getDownloadUrl(activeTool.id, activeTool.bundle.file)}
            download={activeTool.bundle.file}
            className="tool-dl-link"
          >
            <Download size={14} />
            <span>下载完整压缩包（{activeTool.bundle.size}）</span>
          </a>
        </div>
      </div>

      {tab === 'overview' && (
        <section className="wrap-narrow" style={{ padding: '36px 28px 68px' }}>
          <div className="section-bar" style={{ marginTop: 0 }}>
            <h2>整包与分文件下载</h2>
            <span className="section-bar-meta">{activeTool.platform}</span>
          </div>

          <div className="top-rule-note" style={{ marginTop: 0, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
            <div>
              <h3>{activeTool.bundle.file}</h3>
              <p>{activeTool.bundle.desc}（更新时间：{activeTool.date}）</p>
            </div>
            <a
              href={getDownloadUrl(activeTool.id, activeTool.bundle.file)}
              download={activeTool.bundle.file}
              className="tool-dl-btn"
            >
              <Download size={15} />
              <span>一键下载完整版（{activeTool.bundle.size}）</span>
            </a>
          </div>

          <div className="table-scroll" style={{ margin: '20px 0 36px' }}>
            <table className="editorial-table">
              <thead>
                <tr>
                  <th>文件名</th>
                  <th>用途</th>
                  <th style={{ textAlign: 'right' }}>大小</th>
                  <th style={{ textAlign: 'right' }}>获取</th>
                </tr>
              </thead>
              <tbody>
                {activeTool.files.map((f) => (
                  <tr key={f.file}>
                    <td>
                      <div style={{ fontFamily: 'var(--font-mono)', fontSize: 12.5, fontWeight: 700 }}>
                        {f.file}
                      </div>
                      <div style={{ fontSize: 12.5, color: 'var(--muted)', marginTop: 2 }}>{f.desc}</div>
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>{f.role}</td>
                    <td style={{ textAlign: 'right', whiteSpace: 'nowrap', fontFamily: 'var(--font-mono)', fontSize: 12.5 }}>
                      {f.size}
                    </td>
                    <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                      <a
                        href={getDownloadUrl(activeTool.id, f.file)}
                        download={f.file}
                        className="tool-inline-dl"
                      >
                        下载
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h2 className="md-h2">核心功能清单</h2>
          <div className="table-scroll" style={{ margin: '14px 0 36px' }}>
            <table className="editorial-table">
              <thead>
                <tr>
                  <th style={{ width: 170 }}>功能模块</th>
                  <th>说明</th>
                </tr>
              </thead>
              <tbody>
                {activeTool.features.map((feat) => (
                  <tr key={feat.module}>
                    <td style={{ fontWeight: 700, whiteSpace: 'nowrap' }}>{feat.module}</td>
                    <td>{feat.desc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h2 className="md-h2">安装方式</h2>
          <h3 className="md-h3">方式A：本地AI助手全自动安装提示词</h3>
          <p className="md-p">
            解压下载的压缩包后，在该目录打开Claude Code、Antigravity、Cursor或Codex等本地AI助手，发送以下提示词即可自动完成Anki检测、插件解压安装与题库导入。
          </p>
          <div className="tool-prompt-wrap">
            <div className="tool-prompt-head">
              <span>AUTO-INSTALL PROMPT</span>
              <button type="button" className="tool-copy-btn" onClick={copyPrompt}>
                {copied ? <Check size={13} /> : <Copy size={13} />}
                <span>{copied ? '已复制' : '复制提示词'}</span>
              </button>
            </div>
            <pre className="tool-prompt-pre">{activeTool.aiPrompt}</pre>
          </div>

          <h3 className="md-h3" style={{ marginTop: 28 }}>方式B：手动三步安装</h3>
          <ol className="md-list">
            {activeTool.manualSteps.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>

          <h2 className="md-h2">自评档位与常用快捷键</h2>
          <div className="table-scroll" style={{ margin: '14px 0 24px' }}>
            <table className="editorial-table">
              <thead>
                <tr>
                  <th style={{ width: 100 }}>自评按钮</th>
                  <th style={{ width: 90 }}>快捷键</th>
                  <th>使用口径</th>
                </tr>
              </thead>
              <tbody>
                {activeTool.ratings.map((r) => (
                  <tr key={r.btn}>
                    <td style={{ fontWeight: 700 }}>{r.btn}</td>
                    <td>
                      <code className="md-code">{r.key}</code>
                    </td>
                    <td>{r.when}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="table-scroll" style={{ margin: '18px 0 32px' }}>
            <table className="editorial-table">
              <thead>
                <tr>
                  <th style={{ width: 190 }}>操作 / 快捷键</th>
                  <th>功能说明</th>
                </tr>
              </thead>
              <tbody>
                {activeTool.shortcuts.map((s) => (
                  <tr key={s.key}>
                    <td>
                      <code className="md-code">{s.key}</code>
                    </td>
                    <td>{s.desc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="top-rule-note">
            <h3>常见问题与说明</h3>
            <p>{activeTool.faq}</p>
          </div>
        </section>
      )}

      {tab === 'guides' && (
        <section className="wrap tool-guides-grid">
          <aside className="tool-guides-aside">
            <div className="search-box" style={{ width: '100%', marginBottom: 14 }}>
              <Search size={14} />
              <input
                placeholder="检索手册关键词..."
                value={guideQuery}
                onChange={(e) => setGuideQuery(e.target.value)}
                aria-label="检索速查手册关键词"
              />
            </div>

            <div className="tool-guide-list">
              {filteredGuides.map((g, idx) => {
                const isActive = activeGuide?.id === g.id
                return (
                  <button
                    key={g.id}
                    type="button"
                    className={`tool-guide-item ${isActive ? 'active' : ''}`}
                    onClick={() => setSelectedGuideId(g.id)}
                  >
                    <span className="tool-guide-num">{String(idx + 1).padStart(2, '0')}</span>
                    <span className="tool-guide-title">{g.title}</span>
                  </button>
                )
              })}
              {filteredGuides.length === 0 && (
                <p style={{ fontSize: 13, color: 'var(--muted)', padding: '12px 0', margin: 0 }}>
                  未找到包含「{guideQuery}」的手册。
                </p>
              )}
            </div>
          </aside>

          <article className="tool-guide-reader">
            {activeGuide ? (
              <>
                <div className="eyebrow" style={{ marginBottom: 8 }}>
                  <span>{activeGuide.file}</span>
                </div>
                <h2 className="tool-guide-heading">{activeGuide.title}</h2>
                <p className="tool-guide-summary">{activeGuide.summary}</p>
                <ToolMarkdown markdown={activeGuide.markdown} keyword={guideQuery} />
              </>
            ) : (
              <p style={{ color: 'var(--muted)' }}>请更换关键词后重试。</p>
            )}
          </article>
        </section>
      )}

      {tab === 'arch' && (
        <section className="wrap-narrow" style={{ padding: '36px 28px 68px' }}>
          <div className="section-bar" style={{ marginTop: 0 }}>
            <h2>插件模块结构</h2>
            <span className="section-bar-meta">animal_exp_assistant / Python (aqt)</span>
          </div>
          <p className="md-p">
            核心统计引擎（<code className="md-code">stats.py</code>）与自动评级规则（
            <code className="md-code">rules.py</code>）均已与Anki运行时解耦为纯函数模块，便于独立测试与二次修改。用户作答日志与配置统一落盘至插件目录
            <code className="md-code">user_files/</code> 下，覆盖升级不会丢失历史进度。
          </p>

          <div className="table-scroll" style={{ margin: '18px 0 36px' }}>
            <table className="editorial-table">
              <thead>
                <tr>
                  <th style={{ width: 170 }}>文件</th>
                  <th style={{ width: 80, textAlign: 'right' }}>行数</th>
                  <th>职责</th>
                </tr>
              </thead>
              <tbody>
                {activeTool.modules.map((m) => (
                  <tr key={m.file}>
                    <td style={{ fontFamily: 'var(--font-mono)', fontSize: 12.5, fontWeight: 700 }}>{m.file}</td>
                    <td style={{ textAlign: 'right', fontFamily: 'var(--font-mono)', fontSize: 12.5 }}>{m.lines}</td>
                    <td>{m.role}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h2 className="md-h2">纯净题库规格与联动机制</h2>
          <div className="table-scroll" style={{ margin: '14px 0 28px' }}>
            <table className="editorial-table">
              <thead>
                <tr>
                  <th style={{ width: 160 }}>项目</th>
                  <th>说明</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td style={{ fontWeight: 700 }}>牌组结构</td>
                  <td>主牌组「动物实验考试」下分3个子牌组：01判断题（734）、02单项选择题（675）、03多项选择题（383），合计1,792题。</td>
                </tr>
                <tr>
                  <td style={{ fontWeight: 700 }}>纯净状态</td>
                  <td>复习日志（revlog）为0，全部卡片均为新卡状态，不含任何个人作答记录、本地路径或错题标签。</td>
                </tr>
                <tr>
                  <td style={{ fontWeight: 700 }}>主题标签</td>
                  <td>内置11类主题标签（动物品种与生物学、微生物与寄生虫、遗传与品系、传染病与防控、设施与环境、实验技术与操作、营养与饲料、法规与质量、实验动物学基础、3R与动物福利、生物安全与职业健康）。</td>
                </tr>
                <tr>
                  <td style={{ fontWeight: 700 }}>卡面与插件通信</td>
                  <td>卡片模板内嵌JavaScript选项交互，通过<code className="md-code">apick:</code>与<code className="md-code">aeauto:</code>消息向插件回传选择及自动评级请求，无需任何外部网络依赖。</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="top-rule-note">
            <h3>关于离线速查包与二次开发</h3>
            <p>
              <code className="md-code">.ankiaddon</code>本质为ZIP压缩包，解压即可阅读和修改全部Python源代码与7篇Markdown速查手册；所有速查内容均已去除个人练习日志表述，可直接作为通用备考资料复用。
            </p>
          </div>
        </section>
      )}
    </div>
  )
}
