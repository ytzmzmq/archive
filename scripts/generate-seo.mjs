// Post-build SEO & GEO generator for GitHub Pages (https://ytzmzmq.github.io/archive/)
// Generates:
// 1. Pre-rendered static HTML entry points for every section and football dossier
//    (unique <title>, <meta description>, canonical, OpenGraph, JSON-LD Article/Dataset,
//     and complete semantic HTML tables inside <div id="root"> for zero-JS crawlers & AI agents)
// 2. dist/robots.txt (welcomes Googlebot, Bingbot, OAI-SearchBot, PerplexityBot, ClaudeBot, etc.)
// 3. dist/sitemap.xml (all canonical URLs with lastmod dates)
// 4. dist/llms.txt & dist/llms-full.txt (structured Markdown index & full content for AI retrieval)

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  ASIA_EUROPE_DATA,
  DENMARK_DATA,
  EPL_ENGLAND_DATA,
  FOOTBALL_ARTICLES,
  FOSSILS_DATA,
  GERMANY_DATA,
  LEICESTER_ENGLAND_DATA,
  LOWER_TIER_DATA,
  SAUDI_NON_BIG4_DATA,
  SCHALKE_DATA,
  UECL_FEYENOORD_DATA,
  UECL_OVERVIEW_DATA,
} from '../src/football/data/football.js'
import { WEIQI_ARTICLES, WEIQI_COLUMN, WEIQI_GLOSSARY } from '../src/weiqi/data/weiqi.js'
import { TOOLS_CATALOG } from '../src/tools/data/tools.js'
import { ESSAYS_LIST } from '../src/essays/data/essays.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const DIST = path.join(ROOT, 'dist')
const SITE_URL = 'https://ytzmzmq.github.io/archive'
const SITE_NAME = '经纬录 · 边角料档案馆'
const AUTHOR = 'S04LEIVIL'

const WEEKLY_ISSUES = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'src/weekly/data/weekly.json'), 'utf8')
)

const BASE_HTML = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8')

function escHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function renderHtmlTable(headers, rows) {
  const thead = `<thead><tr>${headers.map((h) => `<th>${escHtml(h)}</th>`).join('')}</tr></thead>`
  const tbody = `<tbody>${rows
    .map((r) => `<tr>${r.map((c) => `<td>${escHtml(c)}</td>`).join('')}</tr>`)
    .join('')}</tbody>`
  return `<table>${thead}${tbody}</table>`
}

function renderMdTable(headers, rows) {
  const sep = headers.map(() => '---')
  const fmt = (arr) => `| ${arr.map((c) => String(c ?? '').replace(/\|/g, '\\|')).join(' | ')} |`
  return [fmt(headers), fmt(sep), ...rows.map(fmt)].join('\n')
}

function getFootballContent(articleId) {
  switch (articleId) {
    case 'uecl-feyenoord-2021-22': {
      const d = UECL_FEYENOORD_DATA
      const headers = ['球员', '英文名', '位置', '赛季初年龄', '21-22欧协联/总出场', '赛季初→峰值→当前身价', '首次达峰', '当前俱乐部', '成年国家队履历']
      const rows = d.players.map((p) => [
        p.name,
        p.en,
        p.pos,
        p.ageStart,
        `${p.ueclApps}场${p.ueclGoals}球 / ${p.totApps}场${p.totGoals}球`,
        `€${p.mvStartM}M → €${p.mvPeakM}M → €${p.mvCurrentM}M`,
        p.firstPeakDate,
        p.currentClub,
        p.ntRecord,
      ])
      return {
        lead: d.lead,
        note: d.contextNote,
        headers,
        rows,
        keywords: ['欧协联', '费耶诺德', '2021-22赛季', '阿内·斯洛特', '海特勒伊达', '柯克曲', '塞内西', '拉蒙·亨德里克斯', '西尼斯特拉', '奥尔斯内斯', '德瑟斯'],
      }
    }
    case 'uecl-non-top5-overview': {
      const d = UECL_OVERVIEW_DATA
      const headers = ['球队（联赛）', '赛季', '成绩', '欧协联场次', '潜力球员人数', '潜力球员后续峰值总和', '淘汰赛晋级路线', '五大联赛交锋记录']
      const rows = d.teams.map((t) => [
        `${t.name}（${t.league}）`,
        t.season,
        t.result,
        t.ueclMatches,
        t.lockedLabel,
        `€${t.peakSumM.toFixed(1)}M`,
        t.knockoutRoute,
        t.top5Record,
      ])
      return {
        lead: d.lead,
        note: d.rulesNote,
        headers,
        rows,
        keywords: ['欧协联', '非五大联赛', '费耶诺德', '阿尔克马尔', '巴塞尔', '奥林匹亚科斯', '布鲁日', '赖因德斯', '卡拉菲奥里'],
      }
    }
    case 'leicester-england-streak': {
      const d = LEICESTER_ENGLAND_DATA
      const headers = ['赛季', '级别', '出场', '未登场', '当季符合条件球员（截至当季末：入选/出场）', '备注']
      const rows = d.seasons.map((s) => [
        s.season,
        s.league,
        s.cappedCount,
        s.uncappedCount,
        s.entries.length === 0
          ? '无（纪录中断）'
          : s.entries
              .map(
                (e) =>
                  `${e.name}（入选${e.squad}/出场${e.caps}${e.uncapped ? '，入选未登场' : ''}${e.tag ? `，${e.tag}` : ''}）`
              )
              .join('、'),
        s.note,
      ])
      return {
        lead: d.lead,
        note: d.rulesNote,
        headers,
        rows,
        keywords: ['莱斯特城', '英格兰国脚', '亚历克斯·麦卡锡', '杰米·瓦尔迪', '连续20赛季', '英超', '英冠', '英甲'],
      }
    }
    case 'denmark-relegation': {
      const d = DENMARK_DATA
      const headers = ['球员', '俱乐部', '降级层级', '位置', '出场', '进球', '在队方式', '大赛经历']
      const rows = d.players.map((p) => [p.name, p.club, p.league, p.pos, p.caps, p.goals, p.status, p.major])
      return {
        lead: d.lead,
        headers,
        rows,
        keywords: ['丹麦国脚', '2025-26赛季', '降级', '沃尔夫斯堡', '莱斯特城', '埃里克森'],
      }
    }
    case 'germany-wildcards': {
      const d = GERMANY_DATA
      const headers = ['球员', '届别', '入选前出场', '总出场', '倍增', '结局标签', '核心轨迹']
      const rows = d.players.map((p) => [p.name, p.year, p.preCaps, p.finalCaps, p.multLabel, p.outcome, p.summary])
      return {
        lead: d.lead,
        note: d.criteria,
        headers,
        rows,
        keywords: ['德国队', '世界杯', '空降奇兵', '韦德拉奥果', '穆勒', '克罗斯', '格策'],
      }
    }
    case 'wc2026-fossils': {
      const d = FOSSILS_DATA
      const headers = ['球员', '大洲', '国家队', '参加届别', '年龄', '赛前俱乐部', '赛前预测', '2026实际结果']
      const rows = d.players.map((p) => [
        p.name,
        p.conf,
        p.country,
        p.eras.join('/'),
        p.age,
        p.club,
        p.prob,
        p.selected2026 ? '已入选' : '未入选',
      ])
      return {
        lead: d.lead,
        headers,
        rows,
        keywords: ['2026世界杯', '美加墨世界杯', '活化石', 'C罗', '梅西', '莫德里奇', '奥乔亚', '48队'],
      }
    }
    case 'schalke-wc2026': {
      const d = SCHALKE_DATA
      const headers = ['球员', '英文名', '国家队', '类型', '矿厂岁月', '现状俱乐部']
      const rows = d.players.map((p) => [p.name, p.en, p.team, p.type, p.era, p.current])
      return {
        lead: d.lead,
        note: d.epilogue,
        headers,
        rows,
        keywords: ['沙尔克04', 'S04', '2026世界杯', '美加墨世界杯', '德乙冠军'],
      }
    }
    case 'epl-england-internationals': {
      const d = EPL_ENGLAND_DATA
      const headers = ['球队', '（前）英格兰国脚（≤3）', '出场人数', '总计']
      const rows = d.clubs.map((c) => [c.club, c.playersText, c.capped, c.totalLabel])
      return {
        lead: d.lead,
        headers,
        rows,
        keywords: ['英超', '2025-26赛季', '英格兰国脚', '桑德兰', '布莱顿', '利物浦'],
      }
    }
    case 'lower-tier-internationals': {
      const d = LOWER_TIER_DATA
      const headers = ['国家', '球员', '联赛', '层级', '效力球队']
      const rows = d.players.map((p) => [p.country, p.name, p.league, p.tier, p.club])
      return {
        lead: d.lead,
        note: d.scopeNote,
        headers,
        rows,
        keywords: ['低级别职业联赛', '德乙', '英冠', '意乙', '西乙', '本国前国脚'],
      }
    }
    case 'asia-europe-1': {
      const d = ASIA_EUROPE_DATA
      const headers = ['国家', '球员', '俱乐部/梯队', '联赛层级', '国字号履历']
      const rows = d.players.map((p) => [p.country, p.name, p.club, p.league, p.tier])
      return {
        lead: d.lead,
        headers,
        rows,
        keywords: ['亚洲球员旅欧', '乌兹别克斯坦', '卡塔尔', '中国留洋'],
      }
    }
    case 'saudi-non-big4': {
      const d = SAUDI_NON_BIG4_DATA
      const headers = ['球队', '球员', '最高身价（欧元）', '前球队（五大联赛）', '国家队']
      const rows = d.players.map((p) => [p.club, p.name, p.peakLabel, p.formerClubs, p.nationalTeam])
      return {
        lead: d.lead,
        headers,
        rows,
        keywords: ['沙特联', '五大联赛球员', '奥巴梅扬', '卡迪西亚', '达曼协作'],
      }
    }
    default:
      return { lead: '', headers: [], rows: [], keywords: [] }
  }
}

function buildPageHtml({ relDepth, title, description, canonicalUrl, ogType = 'website', jsonLd, bodyHtml }) {
  const prefix = relDepth === 0 ? './' : '../'.repeat(relDepth)
  let html = BASE_HTML

  // Rewrite relative Vite assets so nested /football/<id>/index.html resolves cleanly
  html = html.replace(/(src|href)="\.\/assets\//g, `$1="${prefix}assets/`)

  // Replace title, description, canonical, OG tags
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escHtml(title)}</title>`)
  html = html.replace(
    /<meta name="description" content="[^"]*"\s*\/>/,
    `<meta name="description" content="${escHtml(description)}" />`
  )
  html = html.replace(
    /<meta property="og:type" content="[^"]*"\s*\/>/,
    `<meta property="og:type" content="${escHtml(ogType)}" />`
  )
  html = html.replace(
    /<meta property="og:title" content="[^"]*"\s*\/>/,
    `<meta property="og:title" content="${escHtml(title)}" />`
  )
  html = html.replace(
    /<meta property="og:description" content="[^"]*"\s*\/>/,
    `<meta property="og:description" content="${escHtml(description)}" />`
  )
  html = html.replace(
    /<meta property="og:url" content="[^"]*"\s*\/>/,
    `<meta property="og:url" content="${escHtml(canonicalUrl)}" />`
  )
  html = html.replace(
    /<link rel="canonical" href="[^"]*"\s*\/>/,
    `<link rel="canonical" href="${escHtml(canonicalUrl)}" />`
  )

  if (jsonLd) {
    const ldTag = `    <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>\n  </head>`
    html = html.replace('  </head>', ldTag)
  }

  // Inject semantic pre-rendered HTML inside #root (React mounts and replaces cleanly in browser)
  html = html.replace('<div id="root"></div>', `<div id="root">${bodyHtml}</div>`)
  return html
}

function writeOut(relPath, content) {
  const full = path.join(DIST, relPath)
  fs.mkdirSync(path.dirname(full), { recursive: true })
  fs.writeFileSync(full, content, 'utf8')
}

const sortedArticles = [...FOOTBALL_ARTICLES].sort((a, b) => b.date.localeCompare(a.date))
const MONTHLY_ISSUES = WEEKLY_ISSUES.filter((w) => w.period === 'monthly')
const WEEKLY_ONLY_ISSUES = WEEKLY_ISSUES.filter((w) => w.period !== 'monthly')
const latestDate =
  [sortedArticles[0]?.date, WEEKLY_ISSUES[0]?.date, ESSAYS_LIST[0]?.date]
    .filter(Boolean)
    .sort((a, b) => b.localeCompare(a))[0] || '2026-12-21'
const sitemapUrls = []

// 1. Home page (dist/index.html)
{
  const url = `${SITE_URL}/`
  sitemapUrls.push({ loc: url, lastmod: latestDate, priority: '1.0' })
  const homeBody = `<main><h1>${SITE_NAME}</h1><p>S04LEIVIL的足球数据盘点、科研财经周报与月报、围棋理论笔记、开源工具与我的随笔。</p><nav><ul><li><a href="./football/">足球数据档案（${sortedArticles.length}篇）</a></li><li><a href="./weekly/">周报与月报（${MONTHLY_ISSUES.length}期月报 / ${WEEKLY_ONLY_ISSUES.length}期周报）</a></li><li><a href="./weiqi/">瞎说围棋理论与GoRatings历史榜</a></li></ul></nav><section><h2>足球数据档案目录</h2><ul>${sortedArticles
    .map((a) => `<li><a href="./football/${a.id}/">${escHtml(a.title)}</a>（${a.date}）— ${escHtml(a.summary)}</li>`)
    .join('')}</ul></section></main>`
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    alternateName: 'S04LEIVIL Archive',
    url,
    inLanguage: 'zh-CN',
    author: {
      '@type': 'Person',
      name: AUTHOR,
      sameAs: [
        'https://github.com/ytzmzmq',
        'https://www.zhihu.com/people/guo-hu-zheng-rong',
        'https://space.bilibili.com/1558485777',
      ],
    },
  }
  writeOut(
    'index.html',
    buildPageHtml({
      relDepth: 0,
      title: `${SITE_NAME} | ${AUTHOR}`,
      description: '经纬录——边角料档案馆：S04LEIVIL的足球数据盘点、科研财经周报与月报、围棋理论笔记、开源工具与我的随笔。',
      canonicalUrl: url,
      jsonLd,
      bodyHtml: homeBody,
    })
  )
}

// 2. Football index (dist/football/index.html)
{
  const url = `${SITE_URL}/football/`
  sitemapUrls.push({ loc: url, lastmod: latestDate, priority: '0.9' })
  const body = `<main><h1>足球数据档案与结构化盘点</h1><p>基于Transfermarkt、FIFA、RSSSF等公开数据的跨赛季与跨届别盘点。</p><ul>${sortedArticles
    .map(
      (a) =>
        `<li><a href="./${a.id}/">${escHtml(a.title)}</a>（${a.date}）：${escHtml(a.summary)}</li>`
    )
    .join('')}</ul></main>`
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: `足球数据档案 | ${SITE_NAME}`,
    url,
    inLanguage: 'zh-CN',
    author: { '@type': 'Person', name: AUTHOR },
  }
  writeOut(
    'football/index.html',
    buildPageHtml({
      relDepth: 1,
      title: `足球数据档案 | ${SITE_NAME}`,
      description: '源自《一些无聊的搜集》，包括但不限于收录围绕世界杯、洲际杯赛、欧洲主流与低级别联赛及国脚履历展开的跨赛季统计、名单盘点与数据整理。',
      canonicalUrl: url,
      jsonLd,
      bodyHtml: body,
    })
  )
}

// 3. Individual Football Articles (dist/football/<id>/index.html)
for (const art of sortedArticles) {
  const url = `${SITE_URL}/football/${art.id}/`
  sitemapUrls.push({ loc: url, lastmod: art.date, priority: '0.85' })
  const content = getFootballContent(art.id)
  const body = `<main><article><h1>${escHtml(art.title)}</h1><p>${escHtml(content.lead || art.summary)}</p>${
    content.note ? `<p>${escHtml(content.note)}</p>` : ''
  }${content.headers.length ? renderHtmlTable(content.headers, content.rows) : ''}</article></main>`

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        headline: art.title,
        description: art.summary,
        datePublished: art.date,
        dateModified: art.date,
        inLanguage: 'zh-CN',
        mainEntityOfPage: url,
        author: { '@type': 'Person', name: AUTHOR },
        keywords: content.keywords.join(', '),
      },
      {
        '@type': 'Dataset',
        name: art.title,
        description: content.lead || art.summary,
        url,
        inLanguage: 'zh-CN',
        creator: { '@type': 'Person', name: AUTHOR },
        datePublished: art.date,
      },
    ],
  }

  writeOut(
    `football/${art.id}/index.html`,
    buildPageHtml({
      relDepth: 2,
      title: `${art.title} | ${SITE_NAME}`,
      description: art.summary,
      canonicalUrl: url,
      ogType: 'article',
      jsonLd,
      bodyHtml: body,
    })
  )
}

// 4. Weekly & Monthly Digest (dist/weekly/index.html)
{
  const url = `${SITE_URL}/weekly/`
  const weeklyDate = WEEKLY_ISSUES[0]?.date || latestDate
  sitemapUrls.push({ loc: url, lastmod: weeklyDate, priority: '0.8' })
  const renderSection = (heading, list) =>
    list.length > 0
      ? `<section><h2>${heading}</h2>${list
          .map(
            (w) =>
              `<article><h3>${escHtml(w.title)}（${escHtml(w.date)}）</h3><p>${escHtml(w.summary)}</p></article>`
          )
          .join('')}</section>`
      : ''
  const body = `<main><h1>月度总结与周度简报</h1><p>聚合科研前沿与财经宏观的月度总结与周度简报，整理前沿进展、全球宏观主线、关键时间线与跨期跟踪清单。</p>${renderSection(
    '月度总结',
    MONTHLY_ISSUES
  )}${renderSection('周度简报', WEEKLY_ONLY_ISSUES)}</main>`
  writeOut(
    'weekly/index.html',
    buildPageHtml({
      relDepth: 1,
      title: `周报与月报 | ${SITE_NAME}`,
      description: '聚合科研前沿与财经宏观的月度总结与周度简报，整理前沿进展、全球宏观主线、关键时间线与跨期跟踪清单。',
      canonicalUrl: url,
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: `周报与月报 | ${SITE_NAME}`,
        url,
        inLanguage: 'zh-CN',
      },
      bodyHtml: body,
    })
  )
}

// 5. Weiqi Theory & GoRatings (dist/weiqi/index.html)
{
  const url = `${SITE_URL}/weiqi/`
  const weiqiDate = WEIQI_ARTICLES[0]?.date || '2025-12-07'
  sitemapUrls.push({ loc: url, lastmod: weiqiDate, priority: '0.85' })
  const body = `<main><h1>${escHtml(WEIQI_COLUMN.title)}、2010–2020大赛档案与GoRatings历史榜（1980–2026）</h1><p>${escHtml(
    WEIQI_COLUMN.subtitle
  )}，集成GoRatings 1980–2026历史等级分档案（4,700条年度记录）与2010–2020全球围棋大赛档案（98届世界大赛交互对阵图、498届历届冠亚军、3,996局核心逐局记录及中国围甲11季144队季官方总榜与阵容）。</p><ul>${WEIQI_ARTICLES.map(
    (a) => `<li>${escHtml(a.title)}（${a.date}）：${escHtml(a.excerpt)}</li>`
  ).join('')}</ul><h2>组合博弈术语表</h2>${renderHtmlTable(
    ['中文术语', '英文术语', '说明'],
    WEIQI_GLOSSARY.map((g) => [g.zh, g.en, g.desc])
  )}</main>`
  writeOut(
    'weiqi/index.html',
    buildPageHtml({
      relDepth: 1,
      title: `瞎说围棋理论、2010–2020大赛档案与GoRatings历史榜 | ${SITE_NAME}`,
      description: '收录《围棋热谱分析》四篇译注、大猪嘴死活常型、2010–2020全球围棋大赛交互对阵图与3,996局逐局库、中国围甲总榜及GoRatings 1980–2026历史等级分榜。',
      canonicalUrl: url,
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'Dataset',
        name: '2010–2020全球围棋大赛对阵与逐局档案、GoRatings历史等级分与热谱分析笔记',
        description: '98届世界大赛交互对阵图、498届历届冠亚军、3,996局逐局明细、中国围甲2010–2020官方总榜，以及4,700条1980–2026 GoRatings世界前百Elo快照。',
        url,
        distribution: [
          {
            '@type': 'DataDownload',
            encodingFormat: 'application/json',
            contentUrl: `${SITE_URL}/data/go_tournaments_2010_2020.json`,
          },
          {
            '@type': 'DataDownload',
            encodingFormat: 'text/csv',
            contentUrl: `${SITE_URL}/data/goratings_top100_by_year.csv`,
          },
        ],
        creator: { '@type': 'Person', name: AUTHOR },
      },
      bodyHtml: body,
    })
  )
}

// 6. Open Source Tools (dist/tools/index.html & dist/tools/<id>/index.html)
{
  const primaryTool = TOOLS_CATALOG[0]
  const renderToolBody = (tool) => `<main><h1>${escHtml(tool.name)}</h1><p>${escHtml(tool.summary)}</p><h2>文件下载清单</h2>${renderHtmlTable(
    ['文件名', '用途', '大小', '说明'],
    [
      [tool.bundle.file, '完整压缩包', tool.bundle.size, tool.bundle.desc],
      ...tool.files.map((f) => [f.file, f.role, f.size, f.desc]),
    ]
  )}<h2>核心功能</h2>${renderHtmlTable(
    ['模块', '说明'],
    tool.features.map((feat) => [feat.module, feat.desc])
  )}<h2>考前专题速查手册（${tool.guides.length}篇）</h2><ul>${tool.guides
    .map((g) => `<li><strong>${escHtml(g.title)}</strong>：${escHtml(g.summary)}</li>`)
    .join('')}</ul></main>`

  const toolsIndexUrl = `${SITE_URL}/tools/`
  const toolsIndexBody = `<main><h1>开源工具与配套资料</h1><p>收录个人开发并开源的学习辅助与效率工具，提供功能说明、配套速查手册与完整安装包下载。</p><ul>${TOOLS_CATALOG.map(
    (t) =>
      `<li><a href="${SITE_URL}/tools/${t.id}/">${escHtml(t.name)}</a>（${t.date}，${escHtml(t.version)}）：${escHtml(t.summary)}</li>`
  ).join('')}</ul></main>`
  sitemapUrls.push({ loc: toolsIndexUrl, lastmod: primaryTool.date, priority: '0.85' })
  writeOut(
    'tools/index.html',
    buildPageHtml({
      relDepth: 1,
      title: `开源工具 | ${SITE_NAME}`,
      description: '收录个人开发并开源的学习辅助与效率工具，提供功能说明、配套速查手册与完整安装包下载。',
      canonicalUrl: toolsIndexUrl,
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: `开源工具 | ${SITE_NAME}`,
        url: toolsIndexUrl,
        inLanguage: 'zh-CN',
      },
      bodyHtml: toolsIndexBody,
    })
  )

  for (const tool of TOOLS_CATALOG) {
    const toolUrl = `${SITE_URL}/tools/${tool.id}/`
    sitemapUrls.push({ loc: toolUrl, lastmod: tool.date, priority: '0.85' })
    writeOut(
      `tools/${tool.id}/index.html`,
      buildPageHtml({
        relDepth: 2,
        title: `${tool.name} · 开源工具 | ${SITE_NAME}`,
        description: tool.summary,
        canonicalUrl: toolUrl,
        jsonLd: {
          '@context': 'https://schema.org',
          '@type': 'SoftwareApplication',
          name: tool.name,
          applicationCategory: 'EducationalApplication',
          operatingSystem: tool.platform,
          softwareVersion: tool.version,
          description: tool.summary,
          url: toolUrl,
          downloadUrl: `${SITE_URL}/downloads/${tool.id}/${encodeURIComponent(tool.bundle.file)}`,
          fileSize: tool.bundle.size,
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'CNY' },
          author: { '@type': 'Person', name: AUTHOR },
          inLanguage: 'zh-CN',
        },
        bodyHtml: renderToolBody(tool),
      })
    )
  }
}

// 6b. Essays & Dialogues (dist/essays/index.html & dist/essays/<id>/index.html)
{
  const sortedEssays = [...ESSAYS_LIST].sort((a, b) => b.date.localeCompare(a.date))
  const essaysIndexUrl = `${SITE_URL}/essays/`
  const latestEssayDate = sortedEssays[0]?.date || latestDate
  sitemapUrls.push({ loc: essaysIndexUrl, lastmod: latestEssayDate, priority: '0.85' })

  const essaysIndexBody = `<main><h1>我的随笔</h1><ul>${sortedEssays
    .map(
      (e) =>
        `<li><a href="${SITE_URL}/essays/${e.id}/">${escHtml(e.title)}</a>（${e.date}）：${escHtml(e.summary)}</li>`
    )
    .join('')}</ul></main>`

  writeOut(
    'essays/index.html',
    buildPageHtml({
      relDepth: 1,
      title: `我的随笔 | ${SITE_NAME}`,
      description: '收录围绕科教体制、产业周期、技术演进与人机对谈展开的长篇随笔、论辩实录与跨年复盘。',
      canonicalUrl: essaysIndexUrl,
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: `我的随笔 | ${SITE_NAME}`,
        url: essaysIndexUrl,
        inLanguage: 'zh-CN',
      },
      bodyHtml: essaysIndexBody,
    })
  )

  for (const essay of sortedEssays) {
    const essayUrl = `${SITE_URL}/essays/${essay.id}/`
    sitemapUrls.push({ loc: essayUrl, lastmod: essay.date, priority: '0.85' })
    const body = `<main><article><h1>${escHtml(essay.title)}</h1><p>${escHtml(essay.preface)}</p><h2>${escHtml(essay.classicalTitle)}（${escHtml(essay.classicalByline)}）</h2>${essay.classicalParagraphs
      .map((p) => `<p>${escHtml(p)}</p>`)
      .join('')}<h2>${escHtml(essay.reflectionTitle)}</h2><p>${escHtml(essay.reflectionLead)}</p><p>${escHtml(essay.summary)}</p></article></main>`

    writeOut(
      `essays/${essay.id}/index.html`,
      buildPageHtml({
        relDepth: 2,
        title: `${essay.title} · 我的随笔 | ${SITE_NAME}`,
        description: essay.summary,
        canonicalUrl: essayUrl,
        ogType: 'article',
        jsonLd: {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: essay.title,
          description: essay.summary,
          datePublished: essay.date,
          dateModified: essay.date,
          url: essayUrl,
          author: { '@type': 'Person', name: AUTHOR },
          inLanguage: 'zh-CN',
        },
        bodyHtml: body,
      })
    )
  }
}

// 7. robots.txt
const robotsTxt = [
  'User-agent: *',
  'Allow: /',
  '',
  'User-agent: Googlebot',
  'Allow: /',
  '',
  'User-agent: Bingbot',
  'Allow: /',
  '',
  'User-agent: OAI-SearchBot',
  'Allow: /',
  '',
  'User-agent: GPTBot',
  'Allow: /',
  '',
  'User-agent: PerplexityBot',
  'Allow: /',
  '',
  'User-agent: ClaudeBot',
  'Allow: /',
  '',
  `Sitemap: ${SITE_URL}/sitemap.xml`,
  '',
].join('\n')
writeOut('robots.txt', robotsTxt)

// 7. sitemap.xml
const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapUrls
  .map(
    (u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${u.lastmod}</lastmod>
    <priority>${u.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>
`
writeOut('sitemap.xml', sitemapXml)

// 8. llms.txt (concise directory per llmstxt.org)
const llmsTxt = [
  `# ${SITE_NAME} (${AUTHOR})`,
  '',
  `> S04LEIVIL的个人公开多主题静态档案馆，包含足球跨赛季结构化数据盘点、科研财经周报与月报、围棋组合博弈理论笔记、开源工具与随笔。完整纯文本内容见 ${SITE_URL}/llms-full.txt 。`,
  '',
  '## 足球数据档案（Football Data Archive）',
  ...sortedArticles.map(
    (a) => `- [${a.title}](${SITE_URL}/football/${a.id}/) (${a.date}): ${a.summary}`
  ),
  '',
  '## 围棋理论、2010–2020大赛档案与GoRatings历史榜（1980–2026）',
  `- [瞎说围棋理论、2010–2020大赛档案与GoRatings历史榜](${SITE_URL}/weiqi/): 收录《围棋热谱分析》四篇译注、大猪嘴死活常型、98届世界大赛交互对阵图、498届历届冠亚军、3,996局核心对局、中国围甲144队季总榜及4,700条1980–2026历史Elo等级分。`,
  `- [2010–2020全球围棋大赛核心JSON数据集](${SITE_URL}/data/go_tournaments_2010_2020.json)`,
  `- [GoRatings 1980–2026 Top 100 CSV 原始数据](${SITE_URL}/data/goratings_top100_by_year.csv)`,
  '',
  '## 科研与财经周报与月报',
  `- [周报与月报](${SITE_URL}/weekly/): 共${MONTHLY_ISSUES.length}期月报、${WEEKLY_ONLY_ISSUES.length}期周报，最新一期：${WEEKLY_ISSUES[0]?.title || ''}（${WEEKLY_ISSUES[0]?.date || ''}）。`,
  '',
  '## 开源工具（Open Source Tools）',
  ...TOOLS_CATALOG.map(
    (t) =>
      `- [${t.name}](${SITE_URL}/tools/${t.id}/) (${t.date}): ${t.summary} 完整包下载：${SITE_URL}/downloads/${t.id}/${encodeURIComponent(t.bundle.file)}`
  ),
  '',
  '## 我的随笔（Essays & Dialogues）',
  ...ESSAYS_LIST.map(
    (e) => `- [${e.title}](${SITE_URL}/essays/${e.id}/) (${e.date}): ${e.summary}`
  ),
  '',
  '## 关联开源仓库与作者主页',
  '- [WorldCup_Player_Club_Experience](https://github.com/ytzmzmq/WorldCup_Player_Club_Experience): 2026 FIFA世界杯48队1,245名球员俱乐部履历库',
  '- [goratings_history_data](https://github.com/ytzmzmq/goratings_history_data): GoRatings历史围棋等级分抓取工具',
  '- [知乎 · S04LEIVIL](https://www.zhihu.com/people/guo-hu-zheng-rong)',
  '- [哔哩哔哩 · S04LEIVIL](https://space.bilibili.com/1558485777)',
  '',
].join('\n')
writeOut('llms.txt', llmsTxt)

// 9. llms-full.txt (complete structured Markdown corpus for AI agents)
const llmsFullParts = [
  `# ${SITE_NAME} (${AUTHOR}) — 完整结构化档案`,
  '',
  `站点地址：${SITE_URL}/`,
  `更新时间：${latestDate}`,
  '',
  '---',
  '',
  '## 一、足球数据档案（共' + sortedArticles.length + '篇）',
  '',
]
for (const art of sortedArticles) {
  const c = getFootballContent(art.id)
  llmsFullParts.push(`### ${art.title}`)
  llmsFullParts.push(`- 链接：${SITE_URL}/football/${art.id}/`)
  llmsFullParts.push(`- 日期：${art.date}`)
  if (art.zhihuUrl) llmsFullParts.push(`- 知乎原稿：${art.zhihuUrl}`)
  llmsFullParts.push('')
  llmsFullParts.push(c.lead || art.summary)
  if (c.note) {
    llmsFullParts.push('')
    llmsFullParts.push(c.note)
  }
  if (c.headers.length && c.rows.length) {
    llmsFullParts.push('')
    llmsFullParts.push(renderMdTable(c.headers, c.rows))
  }
  llmsFullParts.push('')
}

llmsFullParts.push('---', '', '## 二、瞎说围棋理论、2010–2020大赛档案与GoRatings历史榜', '')
llmsFullParts.push(`页面链接：${SITE_URL}/weiqi/`)
llmsFullParts.push(`2010–2020围棋大赛档案JSON：${SITE_URL}/data/go_tournaments_2010_2020.json（98届世界大赛交互对阵图、498届历届冠亚军、3,996局核心逐局记录、中国围甲2010–2020全11季144队季官方总榜与逐轮积分、以及421组综合预选赛补充对阵图）`)
llmsFullParts.push(`GoRatings CSV数据集：${SITE_URL}/data/goratings_top100_by_year.csv（1980–2026每年1月世界前100共4,700条）`)
llmsFullParts.push('')
for (const a of WEIQI_ARTICLES) {
  llmsFullParts.push(`- **${a.title}**（${a.date}，${a.series}）：${a.excerpt}`)
}
llmsFullParts.push('')
llmsFullParts.push(
  renderMdTable(
    ['中文术语', '英文术语', '说明'],
    WEIQI_GLOSSARY.map((g) => [g.zh, g.en, g.desc])
  )
)
llmsFullParts.push('')

llmsFullParts.push('---', '', '## 三、科研与财经周报与月报', '')
llmsFullParts.push(`页面链接：${SITE_URL}/weekly/`)
llmsFullParts.push('')
if (MONTHLY_ISSUES.length > 0) {
  llmsFullParts.push('### 月度总结', '')
  for (const m of MONTHLY_ISSUES) {
    llmsFullParts.push(`#### ${m.title}（${m.date}）`)
    llmsFullParts.push(m.summary || '')
    llmsFullParts.push('')
  }
}
if (WEEKLY_ONLY_ISSUES.length > 0) {
  llmsFullParts.push('### 周度简报', '')
  for (const w of WEEKLY_ONLY_ISSUES) {
    llmsFullParts.push(`#### ${w.title}（${w.date}）`)
    llmsFullParts.push(w.summary || '')
    llmsFullParts.push('')
  }
}

llmsFullParts.push('---', '', '## 四、开源工具', '')
for (const tool of TOOLS_CATALOG) {
  llmsFullParts.push(`### ${tool.name}`)
  llmsFullParts.push(`- 页面链接：${SITE_URL}/tools/${tool.id}/`)
  llmsFullParts.push(`- 完整包下载：${SITE_URL}/downloads/${tool.id}/${encodeURIComponent(tool.bundle.file)}（${tool.bundle.size}）`)
  llmsFullParts.push(`- 适用平台：${tool.platform}`)
  llmsFullParts.push(`- 简介：${tool.summary}`)
  llmsFullParts.push('')
  llmsFullParts.push(
    renderMdTable(
      ['功能模块', '说明'],
      tool.features.map((f) => [f.module, f.desc])
    )
  )
  llmsFullParts.push('')
  llmsFullParts.push('#### 内置专题速查手册')
  for (const g of tool.guides) {
    llmsFullParts.push(`- **${g.title}**：${g.summary}`)
  }
  llmsFullParts.push('')
}

llmsFullParts.push('---', '', '## 五、我的随笔', '')
for (const essay of ESSAYS_LIST) {
  llmsFullParts.push(`### ${essay.title}`)
  llmsFullParts.push(`- 页面链接：${SITE_URL}/essays/${essay.id}/`)
  llmsFullParts.push(`- 日期：${essay.date}（初稿：${essay.draftDate}）`)
  if (essay.zhihuUrl) llmsFullParts.push(`- 知乎原稿：${essay.zhihuUrl}`)
  llmsFullParts.push('')
  llmsFullParts.push(essay.summary)
  llmsFullParts.push('')
}

writeOut('llms-full.txt', llmsFullParts.join('\n'))

console.log(
  `[generate-seo] Generated ${sitemapUrls.length} pre-rendered HTML pages + robots.txt + sitemap.xml + llms.txt + llms-full.txt`
)
