import { useEffect, useState } from 'react'
import HomePage from './pages/HomePage'
import FootballIndex from './pages/FootballIndex'
import FootballArticle from './pages/FootballArticle'
import WeeklyPage from './pages/WeeklyPage'
import WeiqiPage from './pages/WeiqiPage'

function parseRoute() {
  const raw = window.location.hash.replace(/^#/, '') || '/'
  if (raw.startsWith('/football/')) {
    return { section: 'football', articleId: raw.slice('/football/'.length) }
  }
  if (raw === '/football') return { section: 'football', articleId: null }
  if (raw === '/weekly') return { section: 'weekly', articleId: null }
  if (raw === '/weiqi') return { section: 'weiqi', articleId: null }
  return { section: 'hub', articleId: null }
}

export default function App() {
  const [route, setRoute] = useState(parseRoute)

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseRoute())
      window.scrollTo({ top: 0, behavior: 'instant' })
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', route.section)
  }, [route.section])

  const navigate = (path) => {
    window.location.hash = path
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <header className="masthead">
        <div className="masthead-inner">
          <a
            href="#/"
            className="masthead-brand"
            onClick={(e) => {
              e.preventDefault()
              navigate('/')
            }}
          >
            <span>S04LEIVIL</span>
            <span className="masthead-brand-sub">ARCHIVE</span>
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
              周报汇总
            </button>
            <button
              className={`nav-item ${route.section === 'weiqi' ? 'active' : ''}`}
              onClick={() => navigate('/weiqi')}
            >
              围棋理论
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
        {route.section === 'weekly' && <WeeklyPage />}
        {route.section === 'weiqi' && <WeiqiPage />}
      </main>

      <footer className="colophon-footer">
        <div className="wrap colophon-footer-inner">
          <span>S04LEIVIL · ytzmzmq.github.io</span>
          <span>Editorial Multi-Theme Archive</span>
        </div>
      </footer>
    </div>
  )
}
