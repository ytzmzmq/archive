import { ArrowRight, ExternalLink } from 'lucide-react'
import { FOOTBALL_ARTICLES } from '../football/data/football'
import { WEIQI_ARTICLES } from '../weiqi/data/weiqi'
import { TOOLS_CATALOG, TOTAL_TOOL_GUIDES } from '../tools/data/tools'
import { ESSAYS_LIST } from '../essays/data/essays'
import WEEKLY_ISSUES from '../weekly/data/weekly.json'

const GITHUB_REPOS = [
  {
    name: 'WorldCup_Player_Club_Experience',
    url: 'https://github.com/ytzmzmq/WorldCup_Player_Club_Experience',
    desc: '2026 FIFA世界杯48支参赛队、1,245名球员俱乐部履历库（支持中英文检索）。',
  },
  {
    name: 'goratings_history_data',
    url: 'https://github.com/ytzmzmq/goratings_history_data',
    desc: '按年份抓取GoRatings历史围棋棋手与Elo等级分数据的Python爬虫工具。',
  },
]

const EXTERNAL_PROFILES = [
  {
    name: '知乎 · S04LEIVIL',
    url: 'https://www.zhihu.com/people/guo-hu-zheng-rong',
    desc: '《一些无聊的搜集》与《瞎说围棋理论》专栏原发个人主页。',
  },
  {
    name: '哔哩哔哩 · S04LEIVIL',
    url: 'https://space.bilibili.com/1558485777',
    desc: '哔哩哔哩个人空间与视频动态主页。',
  },
]

export default function HomePage({ onNavigate }) {
  const monthlyIssues = WEEKLY_ISSUES.filter((w) => w.period === 'monthly')
  const weeklyIssues = WEEKLY_ISSUES.filter((w) => w.period !== 'monthly')
  const latestMonthly = monthlyIssues[0]
  const latestWeekly = weeklyIssues[0]

  const byId = (id) => FOOTBALL_ARTICLES.find((a) => a.id === id)
  const ueclFeyenoord = byId('uecl-feyenoord-2021-22')
  const ueclOverview = byId('uecl-non-top5-overview')
  const leicester = byId('leicester-england-streak')
  const denmark = byId('denmark-relegation')
  const schalke = byId('schalke-wc2026')
  const fossils = byId('wc2026-fossils')

  const latestTool = TOOLS_CATALOG[0]
  const latestEssay = ESSAYS_LIST[0]

  const featured = [
    ...(ueclFeyenoord
      ? [
          {
            cat: '足球 · 欧协联系列',
            date: ueclFeyenoord.date,
            title: ueclFeyenoord.title,
            sub: ueclFeyenoord.summary,
            route: '/football/uecl-feyenoord-2021-22',
          },
        ]
      : []),
    ...(ueclOverview
      ? [
          {
            cat: '足球 · 欧协联系列',
            date: ueclOverview.date,
            title: ueclOverview.title,
            sub: ueclOverview.summary,
            route: '/football/uecl-non-top5-overview',
          },
        ]
      : []),
    ...(latestEssay
      ? [
          {
            cat: '随笔 · 人机对谈',
            date: latestEssay.date,
            title: latestEssay.title,
            sub: latestEssay.summary,
            route: `/essays/${latestEssay.id}`,
          },
        ]
      : []),
    ...(latestTool
      ? [
          {
            cat: '工具 · 开源下载',
            date: latestTool.date,
            title: latestTool.name,
            sub: latestTool.summary,
            route: `/tools/${latestTool.id}`,
          },
        ]
      : []),
    ...(latestMonthly
      ? [
          {
            cat: `月报 · ${latestMonthly.issueNo}`,
            date: latestMonthly.date,
            title: latestMonthly.title,
            sub: latestMonthly.summary,
            route: '/weekly',
            navOptions: { period: 'monthly', issueId: latestMonthly.id },
          },
        ]
      : []),
    ...(latestWeekly
      ? [
          {
            cat: `周报 · ${latestWeekly.issueNo}`,
            date: latestWeekly.date,
            title: latestWeekly.title,
            sub: latestWeekly.summary,
            route: '/weekly',
            navOptions: { period: 'weekly', issueId: latestWeekly.id },
          },
        ]
      : []),
    ...(leicester
      ? [
          {
            cat: '足球 · 莱斯特城',
            date: leicester.date,
            title: leicester.title,
            sub: leicester.summary,
            route: '/football/leicester-england-streak',
          },
        ]
      : []),
    ...(denmark
      ? [
          {
            cat: '足球 · 降级样本',
            date: denmark.date,
            title: denmark.title,
            sub: denmark.summary,
            route: '/football/denmark-relegation',
          },
        ]
      : []),
    ...(schalke
      ? [
          {
            cat: '足球 · S04 专题',
            date: schalke.date,
            title: schalke.title,
            sub: schalke.summary,
            route: '/football/schalke-wc2026',
          },
        ]
      : []),
    ...(fossils
      ? [
          {
            cat: '足球 · 48队盘点',
            date: fossils.date,
            title: fossils.title,
            sub: fossils.summary,
            route: '/football/wc2026-fossils',
          },
        ]
      : []),
    {
      cat: '围棋 · 死活常型',
      date: WEIQI_ARTICLES[0].date,
      title: WEIQI_ARTICLES[0].title,
      sub: WEIQI_ARTICLES[0].excerpt,
      route: '/weiqi',
    },
  ].sort((a, b) => b.date.localeCompare(a.date))

  return (
    <div className="wrap">
      <section className="hub-lead-grid">
        <div>
          <div className="eyebrow">
            <span>NO. 01 — MARGINALIA ARCHIVE</span>
            <span>/</span>
            <span>YTZMZMQ.GITHUB.IO/ARCHIVE</span>
          </div>
          <h1 className="display-h1">
            经纬录
            <span
              style={{
                display: 'block',
                fontSize: 'clamp(19px, 2.2vw, 25px)',
                fontWeight: 500,
                color: 'var(--muted)',
                marginTop: 8,
                letterSpacing: '0.04em',
              }}
            >
              —— 边角料档案馆
            </span>
          </h1>
          <p className="hub-signature">「断弦尚可续雅音，盛宴终会落沉寂。」</p>
        </div>

        <aside className="hub-colophon">
          <div className="hub-colophon-row">
            <span>足球结构化盘点</span>
            <strong>{FOOTBALL_ARTICLES.length} 篇 / 322 人次</strong>
          </div>
          <div className="hub-colophon-row">
            <span>科研与财经简报</span>
            <strong>
              {monthlyIssues.length > 0
                ? `${monthlyIssues.length}期月报 / ${weeklyIssues.length}期周报`
                : `${weeklyIssues.length}期周报`}
            </strong>
          </div>
          <div className="hub-colophon-row">
            <span>围棋理论与赛事库</span>
            <strong>{WEIQI_ARTICLES.length}篇 / 3,996局 / 4,700条Elo</strong>
          </div>
          <div className="hub-colophon-row">
            <span>开源工具与速查</span>
            <strong>{TOOLS_CATALOG.length} 款 / {TOTAL_TOOL_GUIDES} 篇手册</strong>
          </div>
          <div className="hub-colophon-row">
            <span>我的随笔与长谈</span>
            <strong>{ESSAYS_LIST.length} 篇</strong>
          </div>
        </aside>
      </section>

      <section className="channels-strip" aria-label="栏目导航">
        <button className="channel-col" onClick={() => onNavigate('/football')}>
          <div>
            <div className="channel-rule" style={{ background: '#14532d' }} />
            <div className="channel-num">01</div>
            <div className="channel-theme-label">DARK BROADSHEET · 体育数据画报</div>
            <h2 className="channel-title">足球数据档案</h2>
            <p className="channel-desc">
              源自《一些无聊的搜集》，包括但不限于收录围绕世界杯、洲际杯赛、欧洲主流与低级别联赛及国脚履历展开的跨赛季统计、名单盘点与数据整理。
            </p>
          </div>
          <div className="channel-action">
            <span>ENTER DOSSIERS</span>
            <ArrowRight size={15} />
          </div>
        </button>

        <button className="channel-col" onClick={() => onNavigate('/weekly')}>
          <div>
            <div className="channel-rule" style={{ background: '#9a3412' }} />
            <div className="channel-num">02</div>
            <div className="channel-theme-label">ARCHIVAL MONOGRAPH · 暖纸研究简报</div>
            <h2 className="channel-title">周报与月报</h2>
            <p className="channel-desc">
              聚合科研前沿与财经宏观的月度总结与周度简报，整理前沿进展、全球宏观主线、关键时间线与跨期跟踪清单。
            </p>
          </div>
          <div className="channel-action">
            <span>READ DIGEST</span>
            <ArrowRight size={15} />
          </div>
        </button>

        <button className="channel-col" onClick={() => onNavigate('/weiqi')}>
          <div>
            <div className="channel-rule" style={{ background: '#8c6239' }} />
            <div className="channel-num">03</div>
            <div className="channel-theme-label">XUAN &amp; SUMI · 宣纸棋理典籍</div>
            <h2 className="channel-title">瞎说围棋理论</h2>
            <p className="channel-desc">
              收录《围棋热谱分析》四篇译注、大猪嘴死活常型、2010–2020全球围棋大赛交互对阵图与逐局库、中国围甲官方总榜及GoRatings 1980–2026历史等级分榜。
            </p>
          </div>
          <div className="channel-action">
            <span>OPEN NOTES</span>
            <ArrowRight size={15} />
          </div>
        </button>

        <button className="channel-col" onClick={() => onNavigate('/tools')}>
          <div>
            <div className="channel-rule" style={{ background: '#1d4e68' }} />
            <div className="channel-num">04</div>
            <div className="channel-theme-label">OPEN SOURCE TOOLS · 工具发布</div>
            <h2 className="channel-title">开源工具</h2>
            <p className="channel-desc">
              收录个人开发并开源的学习辅助与效率工具，提供功能说明、配套速查手册与完整安装包下载。
            </p>
          </div>
          <div className="channel-action">
            <span>EXPLORE TOOLS</span>
            <ArrowRight size={15} />
          </div>
        </button>

        <button className="channel-col" onClick={() => onNavigate('/essays')}>
          <div>
            <div className="channel-rule" style={{ background: '#5a3d5c' }} />
            <div className="channel-num">05</div>
            <div className="channel-theme-label">ESSAYS &amp; DIALOGUES · 长谈与随笔</div>
            <h2 className="channel-title">我的随笔</h2>
            <p className="channel-desc">
              收录围绕科教体制、产业周期、技术演进与人机对谈展开的长篇随笔、论辩实录与跨年复盘。
            </p>
          </div>
          <div className="channel-action">
            <span>READ ESSAYS</span>
            <ArrowRight size={15} />
          </div>
        </button>
      </section>

      <section className="index-list">
        <div className="section-bar">
          <h2>近期收录索引</h2>
          <span className="section-bar-meta">RECENT ARCHIVE ENTRIES</span>
        </div>
        {featured.map((item) => (
          <div
            key={item.title}
            className="index-row"
            onClick={() => onNavigate(item.route, item.navOptions)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && onNavigate(item.route, item.navOptions)}
          >
            <div className="index-row-cat">{item.cat}</div>
            <div>
              <div className="index-row-title">{item.title}</div>
              <div className="index-row-sub">{item.sub}</div>
            </div>
            <div className="index-row-date">{item.date}</div>
          </div>
        ))}
      </section>

      <section>
        <div className="section-bar">
          <h2>关联开源数据仓库</h2>
          <span className="section-bar-meta">GITHUB.COM/YTZMZMQ</span>
        </div>
        <div className="repo-strip" style={{ paddingBottom: 44 }}>
          {GITHUB_REPOS.map((repo) => (
            <a key={repo.name} href={repo.url} target="_blank" rel="noreferrer" className="repo-item">
              <div className="repo-name">
                <span>{repo.name}</span>
                <ExternalLink size={13} />
              </div>
              <p className="repo-desc">{repo.desc}</p>
            </a>
          ))}
        </div>
      </section>

      <section>
        <div className="section-bar">
          <h2>站外个人主页</h2>
          <span className="section-bar-meta">EXTERNAL PROFILES · S04LEIVIL</span>
        </div>
        <div className="repo-strip">
          {EXTERNAL_PROFILES.map((profile) => (
            <a key={profile.name} href={profile.url} target="_blank" rel="noreferrer" className="repo-item">
              <div className="repo-name">
                <span>{profile.name}</span>
                <ExternalLink size={13} />
              </div>
              <p className="repo-desc">{profile.desc}</p>
            </a>
          ))}
        </div>
      </section>
    </div>
  )
}
