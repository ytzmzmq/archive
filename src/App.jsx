import { useEffect, useState } from 'react'
import HomePage from './hub/HomePage'
import FootballIndex from './football/FootballIndex'
import FootballArticle from './football/FootballArticle'
import WeeklyPage from './weekly/WeeklyPage'
import WeiqiPage from './weiqi/WeiqiPage'
import ToolsIndex from './tools/ToolsIndex'
import ToolsPage from './tools/ToolsPage'
import EssaysIndex from './essays/EssaysIndex'
import EssayArticle from './essays/EssayArticle'
import { FOOTBALL_ARTICLES } from './football/data/football'
import { TOOLS_CATALOG } from './tools/data/tools'
import { ESSAYS_LIST } from './essays/data/essays'

function getBasePrefix() {
  const p = window.location.pathname
  if (p === '/archive' || p.startsWith('/archive/')) return '/archive'
  return ''
}

function normalizePath(rawPath) {
  let clean = (rawPath || '/').split('?')[0].replace(/\/index\.html$/, '').replace(/\/+$/, '') || '/'
  if (!clean.startsWith('/')) clean = '/' + clean
  return clean
}

function parseRoute() {
  // 1. Honor legacy hash URLs (#/football/...) for 100% backward compatibility
  const hashRaw = window.location.hash.replace(/^#/, '')
  if (hashRaw && hashRaw.startsWith('/') && hashRaw !== '/') {
    const clean = normalizePath(hashRaw)
    if (clean.startsWith('/football/')) {
      return { section: 'football', articleId: clean.slice('/football/'.length) }
    }
    if (clean === '/football') return { section: 'football', articleId: null }
    if (clean === '/weekly') return { section: 'weekly', articleId: null }
    if (clean === '/weiqi') return { section: 'weiqi', articleId: null }
    if (clean.startsWith('/tools/')) {
      return { section: 'tools', articleId: clean.slice('/tools/'.length) }
    }
    if (clean === '/tools') return { section: 'tools', articleId: null }
    if (clean.startsWith('/essays/')) {
      return { section: 'essays', articleId: clean.slice('/essays/'.length) }
    }
    if (clean === '/essays') return { section: 'essays', articleId: null }
  }

  // 2. Clean path routing (/archive/football/<id>/, /football/<id>/, /weekly/, /weiqi/, /tools/, /essays/)
  const base = getBasePrefix()
  let path = window.location.pathname
  if (base && path.startsWith(base)) {
    path = path.slice(base.length) || '/'
  }
  const clean = normalizePath(path)
  if (clean.startsWith('/football/')) {
    return { section: 'football', articleId: clean.slice('/football/'.length) }
  }
  if (clean === '/football') return { section: 'football', articleId: null }
  if (clean === '/weekly') return { section: 'weekly', articleId: null }
  if (clean === '/weiqi') return { section: 'weiqi', articleId: null }
  if (clean.startsWith('/tools/')) {
    return { section: 'tools', articleId: clean.slice('/tools/'.length) }
  }
  if (clean === '/tools') return { section: 'tools', articleId: null }
  if (clean.startsWith('/essays/')) {
    return { section: 'essays', articleId: clean.slice('/essays/'.length) }
  }
  if (clean === '/essays') return { section: 'essays', articleId: null }
  return { section: 'hub', articleId: null }
}

function getRouteMeta(route) {
  const site = '经纬录 · 边角料档案馆 | S04LEIVIL'
  if (route.section === 'football' && route.articleId) {
    const art = FOOTBALL_ARTICLES.find((a) => a.id === route.articleId)
    if (art) {
      return { title: `${art.title} | ${site}`, desc: art.summary }
    }
  }
  if (route.section === 'football') {
    return {
      title: `足球数据档案 | ${site}`,
      desc: '源自《一些无聊的搜集》，围绕世界杯、洲际杯赛、欧洲主流与低级别联赛及国脚履历展开的跨赛季统计、名单盘点与数据整理。',
    }
  }
  if (route.section === 'weekly') {
    return {
      title: `周报与月报 | ${site}`,
      desc: '聚合科研前沿与财经宏观的月度总结与周度简报，整理前沿进展、全球宏观主线、关键时间线与跨期跟踪清单。',
    }
  }
  if (route.section === 'weiqi') {
    return {
      title: `瞎说围棋理论、2010–2020大赛对阵图与GoRatings历史榜 | ${site}`,
      desc: '收录《围棋热谱分析》四篇译注、大猪嘴死活常型、2010–2020全球围棋大赛交互对阵图与3,996局逐局库、中国围甲总榜及GoRatings 1980–2026历史等级分榜。',
    }
  }
  if (route.section === 'tools' && route.articleId) {
    const tool = TOOLS_CATALOG.find((t) => t.id === route.articleId)
    if (tool) {
      return { title: `${tool.name} · 开源工具 | ${site}`, desc: tool.summary }
    }
  }
  if (route.section === 'tools') {
    return {
      title: `开源工具 | ${site}`,
      desc: '收录个人开发并开源的学习辅助与效率工具，提供功能说明、配套速查手册与完整安装包下载。',
    }
  }
  if (route.section === 'essays' && route.articleId) {
    const essay = ESSAYS_LIST.find((e) => e.id === route.articleId)
    if (essay) {
      return { title: `${essay.title} · 我的随笔 | ${site}`, desc: essay.summary }
    }
  }
  if (route.section === 'essays') {
    return {
      title: `我的随笔 | ${site}`,
      desc: '收录围绕科教体制、产业周期、技术演进与人机对谈展开的长篇随笔、论辩实录与跨年复盘。',
    }
  }
  return {
    title: site,
    desc: '经纬录——边角料档案馆：S04LEIVIL的足球数据盘点、科研财经周报与月报、围棋理论笔记、开源工具与我的随笔。',
  }
}

export default function App() {
  const [route, setRoute] = useState(parseRoute)
  const [weeklyFocus, setWeeklyFocus] = useState({ period: 'all', issueId: null, nonce: 0 })

  useEffect(() => {
    const onRouteChange = () => {
      setRoute(parseRoute())
      window.scrollTo({ top: 0, behavior: 'instant' })
    }
    window.addEventListener('hashchange', onRouteChange)
    window.addEventListener('popstate', onRouteChange)
    return () => {
      window.removeEventListener('hashchange', onRouteChange)
      window.removeEventListener('popstate', onRouteChange)
    }
  }, [])

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', route.section)
    const { title, desc } = getRouteMeta(route)
    document.title = title
    const metaDesc = document.querySelector('meta[name="description"]')
    if (metaDesc) metaDesc.setAttribute('content', desc)
  }, [route])

  const navigate = (path, options = null) => {
    const clean = normalizePath(path)
    if (clean === '/weekly') {
      setWeeklyFocus((prev) => ({
        period: options?.period || 'all',
        issueId: options?.issueId || null,
        nonce: prev.nonce + 1,
      }))
    }
    if (window.location.protocol === 'file:') {
      window.location.hash = clean
      return
    }
    const base = getBasePrefix()
    const targetUrl = clean === '/' ? `${base}/` : `${base}${clean}/`
    if (window.location.pathname !== targetUrl || window.location.hash) {
      window.history.pushState(null, '', targetUrl)
    }
    setRoute(parseRoute())
    window.scrollTo({ top: 0, behavior: 'instant' })
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <header className="masthead">
        <div className="masthead-inner">
          <a
            href={`${getBasePrefix()}/`}
            className="masthead-brand"
            onClick={(e) => {
              e.preventDefault()
              navigate('/')
            }}
          >
            <span>经纬录</span>
            <span className="masthead-brand-sub">S04LEIVIL · ARCHIVE</span>
          </a>

          <nav className="masthead-nav" aria-label="主导航">
            <button
              className={`nav-item ${route.section === 'hub' ? 'active' : ''}`}
              onClick={() => navigate('/')}
            >
              总览
            </button>
            <button
              className={`nav-item ${route.section === 'football' ? 'active' : ''}`}
              onClick={() => navigate('/football')}
            >
              足球档案
            </button>
            <button
              className={`nav-item ${route.section === 'weekly' ? 'active' : ''}`}
              onClick={() => navigate('/weekly')}
            >
              周报与月报
            </button>
            <button
              className={`nav-item ${route.section === 'weiqi' ? 'active' : ''}`}
              onClick={() => navigate('/weiqi')}
            >
              围棋理论
            </button>
            <button
              className={`nav-item ${route.section === 'tools' ? 'active' : ''}`}
              onClick={() => navigate('/tools')}
            >
              开源工具
            </button>
            <button
              className={`nav-item ${route.section === 'essays' ? 'active' : ''}`}
              onClick={() => navigate('/essays')}
            >
              我的随笔
            </button>
          </nav>
        </div>
      </header>

      <main style={{ flex: 1 }}>
        {route.section === 'hub' && <HomePage onNavigate={navigate} />}
        {route.section === 'football' && !route.articleId && (
          <FootballIndex onOpenArticle={(id) => navigate(`/football/${id}`)} />
        )}
        {route.section === 'football' && route.articleId && (
          <FootballArticle articleId={route.articleId} onBack={() => navigate('/football')} />
        )}
        {route.section === 'weekly' && (
          <WeeklyPage
            key={weeklyFocus.nonce}
            initialPeriod={weeklyFocus.period}
            initialIssueId={weeklyFocus.issueId}
          />
        )}
        {route.section === 'weiqi' && <WeiqiPage />}
        {route.section === 'tools' && !route.articleId && (
          <ToolsIndex onOpenTool={(id) => navigate(`/tools/${id}`)} />
        )}
        {route.section === 'tools' && route.articleId && (
          <ToolsPage toolId={route.articleId} onBack={() => navigate('/tools')} />
        )}
        {route.section === 'essays' && !route.articleId && (
          <EssaysIndex onOpenEssay={(id) => navigate(`/essays/${id}`)} />
        )}
        {route.section === 'essays' && route.articleId && (
          <EssayArticle essayId={route.articleId} onBack={() => navigate('/essays')} />
        )}
      </main>

      <footer className="colophon-footer">
        <div className="wrap colophon-footer-inner">
          <span>经纬录 · 边角料档案馆 · ytzmzmq.github.io/archive</span>
          <span>S04LEIVIL</span>
        </div>
      </footer>
    </div>
  )
}
