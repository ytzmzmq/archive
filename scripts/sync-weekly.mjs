import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const PROJECT_ROOT = path.resolve(__dirname, '..')
const OUT_FILE = path.join(PROJECT_ROOT, 'src', 'data', 'weekly.json')

function loadSourceDir() {
  if (process.env.WEEKLY_SOURCE_DIR) return process.env.WEEKLY_SOURCE_DIR
  const envLocal = path.join(PROJECT_ROOT, '.env.local')
  if (fs.existsSync(envLocal)) {
    const content = fs.readFileSync(envLocal, 'utf8')
    const match = content.match(/^WEEKLY_SOURCE_DIR=(.+)$/m)
    if (match) return match[1].trim().replace(/^["']|["']$/g, '')
  }
  return ''
}

const SOURCE_DIR = loadSourceDir()

function extractMeta(folderName, markdown) {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n')
  const h1Line = lines.find((l) => l.startsWith('# ')) || `# 周报汇总（${folderName}）`
  const title = h1Line.replace(/^#\s+/, '').trim()

  // Extract date range inside parentheses if present
  const rangeMatch = title.match(/[（(]([^）)]+)[）)]/)
  const dateRange = rangeMatch ? rangeMatch[1].trim() : folderName

  // Extract week number label if present
  const weekMatch = title.match(/(\d{4})\s*年第\s*(\d+)\s*周/)
  const issueNo = weekMatch ? `${weekMatch[1]} · W${weekMatch[2]}` : folderName

  // Extract overview paragraph (first non-empty paragraph under ## 本周总览)
  let summary = ''
  const overviewIdx = lines.findIndex((l) => /^##\s+本周总览/.test(l))
  if (overviewIdx !== -1) {
    const collected = []
    for (let i = overviewIdx + 1; i < lines.length; i++) {
      const line = lines[i].trim()
      if (line.startsWith('## ') || line === '---') break
      if (line && !line.startsWith('- ')) {
        collected.push(line)
      } else if (collected.length > 0) {
        break
      }
    }
    summary = collected.join(' ').replace(/\*\*/g, '').replace(/`/g, '')
  }

  // Extract top-level H2 sections for quick TOC pills
  const sections = lines
    .filter((l) => l.startsWith('## '))
    .map((l) => l.replace(/^##\s+/, '').trim())

  // Derive tags automatically from content
  const tags = []
  if (/科研|学术|Nature|Science/i.test(markdown)) tags.push('科研前沿')
  if (/财经|宏观|美股|央行|原油/i.test(markdown)) tags.push('财经宏观')
  if (/AI|人工智能|Anthropic|OpenAI|英伟达/i.test(markdown)) tags.push('AI 动态')
  if (/跟踪清单/.test(markdown)) tags.push('跨周跟踪')
  if (tags.length === 0) tags.push('周报汇总')

  return {
    id: `weekly-${folderName}`,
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

function main() {
  if (!SOURCE_DIR || !fs.existsSync(SOURCE_DIR)) {
    console.log('[sync-weekly] WEEKLY_SOURCE_DIR not configured or unavailable. Keeping existing weekly.json.')
    return
  }

  const dirs = fs
    .readdirSync(SOURCE_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort((a, b) => b.localeCompare(a))

  const issues = []
  for (const dir of dirs) {
    const mdPath = path.join(SOURCE_DIR, dir, 'summary.md')
    if (fs.existsSync(mdPath)) {
      const content = fs.readFileSync(mdPath, 'utf8')
      issues.push(extractMeta(dir, content))
    }
  }

  fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true })
  fs.writeFileSync(OUT_FILE, JSON.stringify(issues, null, 2), 'utf8')
  console.log(`[sync-weekly] Synced ${issues.length} weekly issue(s) from ${SOURCE_DIR} -> src/data/weekly.json`)
}

main()
