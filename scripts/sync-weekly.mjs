import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const PROJECT_ROOT = path.resolve(__dirname, '..')
const OUT_FILE = path.join(PROJECT_ROOT, 'src', 'weekly', 'data', 'weekly.json')

function loadEnvVar(key) {
  if (process.env[key]) return process.env[key]
  const envLocal = path.join(PROJECT_ROOT, '.env.local')
  if (fs.existsSync(envLocal)) {
    const content = fs.readFileSync(envLocal, 'utf8')
    const match = content.match(new RegExp(`^${key}=(.+)$`, 'm'))
    if (match) return match[1].trim().replace(/^["']|["']$/g, '')
  }
  return ''
}

const WEEKLY_SOURCE_DIR = loadEnvVar('WEEKLY_SOURCE_DIR')
const MONTHLY_SOURCE_DIR =
  loadEnvVar('MONTHLY_SOURCE_DIR') ||
  (WEEKLY_SOURCE_DIR && path.basename(WEEKLY_SOURCE_DIR).toLowerCase() === 'weekly'
    ? path.resolve(WEEKLY_SOURCE_DIR, '..', 'monthly')
    : '')

function extractMeta(period, folderName, markdown) {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n')
  const defaultTitle = period === 'monthly' ? `# 月度总结（${folderName}）` : `# 周报汇总（${folderName}）`
  const h1Line = lines.find((l) => l.startsWith('# ')) || defaultTitle
  const title = h1Line.replace(/^#\s+/, '').trim()

  // Extract date range inside parentheses if present
  const rangeMatch = title.match(/[（(]([^）)]+)[）)]/)
  const dateRange = rangeMatch ? rangeMatch[1].trim() : folderName

  // Extract issue label
  let issueNo = folderName
  if (period === 'monthly') {
    const monthMatch = title.match(/(\d{4})\s*年\s*(\d{1,2})\s*月/)
    if (monthMatch) {
      issueNo = `${monthMatch[1]} · M${String(monthMatch[2]).padStart(2, '0')}`
    } else if (/^\d{4}-\d{2}$/.test(dateRange)) {
      const [y, m] = dateRange.split('-')
      issueNo = `${y} · M${m}`
    }
  } else {
    const weekMatch = title.match(/(\d{4})\s*年第\s*(\d+)\s*周/)
    if (weekMatch) {
      issueNo = `${weekMatch[1]} · W${weekMatch[2]}`
    }
  }

  // Extract overview paragraph (first non-empty paragraph under ## 本周总览 or ## 本月核心脉络)
  let summary = ''
  const overviewIdx = lines.findIndex((l) => /^##\s+(本周总览|本月核心脉络|本月总览)/.test(l))
  if (overviewIdx !== -1) {
    const collected = []
    for (let i = overviewIdx + 1; i < lines.length; i++) {
      const line = lines[i].trim()
      if (line.startsWith('## ') || line === '---') break
      if (line && !line.startsWith('- ') && !/^\d+\.\s+/.test(line)) {
        collected.push(line)
      } else if (collected.length > 0) {
        break
      }
    }
    summary = collected.join(' ').replace(/\*\*/g, '').replace(/`/g, '')
  }

  // Extract top-level H2 sections for quick TOC display
  const sections = lines
    .filter((l) => l.startsWith('## '))
    .map((l) => l.replace(/^##\s+/, '').trim())

  // Derive topic tags automatically from content
  const tags = []
  if (/科研|学术|Nature|Science/i.test(markdown)) tags.push('科研前沿')
  if (/财经|宏观|美股|央行|原油/i.test(markdown)) tags.push('财经宏观')
  if (/AI|人工智能|Anthropic|OpenAI|英伟达/i.test(markdown)) tags.push('AI 动态')
  if (period === 'monthly') {
    tags.push('月度复盘')
  } else if (/跟踪清单/.test(markdown)) {
    tags.push('跨周跟踪')
  }
  if (tags.length === 0) tags.push(period === 'monthly' ? '月度总结' : '周报汇总')

  return {
    id: `${period}-${folderName}`,
    period,
    date: folderName,
    issueNo,
    dateRange,
    title,
    summary,
    sections,
    tags,
    markdown: markdown.replace(/\r\n/g, '\n').trim(),
  }
}

function scanSourceDir(period, sourceDir) {
  if (!sourceDir || !fs.existsSync(sourceDir)) return []
  const dirs = fs
    .readdirSync(sourceDir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort((a, b) => b.localeCompare(a))

  const collected = []
  for (const dir of dirs) {
    const mdPath = path.join(sourceDir, dir, 'summary.md')
    if (fs.existsSync(mdPath)) {
      const content = fs.readFileSync(mdPath, 'utf8')
      collected.push(extractMeta(period, dir, content))
    }
  }
  return collected
}

function main() {
  const hasWeekly = Boolean(WEEKLY_SOURCE_DIR && fs.existsSync(WEEKLY_SOURCE_DIR))
  const hasMonthly = Boolean(MONTHLY_SOURCE_DIR && fs.existsSync(MONTHLY_SOURCE_DIR))

  if (!hasWeekly && !hasMonthly) {
    console.log(
      '[sync-weekly] WEEKLY_SOURCE_DIR / MONTHLY_SOURCE_DIR not configured or unavailable. Keeping existing weekly.json.'
    )
    return
  }

  const weeklyIssues = scanSourceDir('weekly', WEEKLY_SOURCE_DIR)
  const monthlyIssues = scanSourceDir('monthly', MONTHLY_SOURCE_DIR)

  const issues = [...monthlyIssues, ...weeklyIssues].sort((a, b) => {
    const byDate = b.date.localeCompare(a.date)
    if (byDate !== 0) return byDate
    if (a.period === b.period) return 0
    return a.period === 'monthly' ? -1 : 1
  })

  fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true })
  fs.writeFileSync(OUT_FILE, JSON.stringify(issues, null, 2), 'utf8')
  console.log(
    `[sync-weekly] Synced ${issues.length} issue(s) (${monthlyIssues.length} monthly, ${weeklyIssues.length} weekly) -> src/weekly/data/weekly.json`
  )
}

main()
