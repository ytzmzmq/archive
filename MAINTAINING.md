# 维护与内容生产工作流说明（MAINTAINING）

本文件用于固化 **《经纬录 · 边角料档案馆》（S04LEIVIL）** 的设计规范、数据采集口径、知乎联动写作流程与 SEO/GEO 发布规范，确保后续新增专题或交接维护时保持完全一致。

---

## 1. 项目结构与自动化钩子

```text
src/
  hub/          # 首页总览（HomePage.jsx，瑞士编辑部期刊风）
  football/     # 足球数据档案（FootballIndex, FootballArticle, SciCharts, data/football.js）
  weekly/       # 周报与月报汇总（WeeklyPage, data/weekly.json，分月度总结与周度简报）
  weiqi/        # 围棋理论与GoRatings历史榜（WeiqiPage, GoRatingsExplorer, data/weiqi.js）
  tools/        # 开源工具目录与详情（ToolsIndex, ToolsPage, ToolMarkdown, data/tools.js, data/animalExpGuides.js）
  essays/       # 我的随笔与长谈录（EssaysIndex, EssayArticle, data/essays.js）
  App.jsx       # 真实路径 + 兼容旧Hash双轨路由、动态title/description
  index.css     # 全局编辑部设计系统（零底色框）
public/
  downloads/    # 开源工具静态分发包（经脱敏核验）
scripts/
  sync-weekly.mjs   # prebuild：从 .env.local 的 WEEKLY_SOURCE_DIR 与 MONTHLY_SOURCE_DIR 同步周报与月报
  generate-seo.mjs  # postbuild：预渲染全部独立HTML页 + robots.txt + sitemap.xml + llms.txt / llms-full.txt
local-data/         # 仅本地保留的原始抓取JSON/CSV与外部平台草稿（经 .git/info/exclude 忽略，不推送）
```

- **线上地址**：`https://ytzmzmq.github.io/archive/`（推送 `main` 后由 `.github/workflows/deploy.yml` 自动部署）。
- **固定保留标签（`index.html`）**：Cloudflare Web Analytics、Bing 站长验证（`msvalidate.01`）、Google Search Console 验证（`google-site-verification`）。
- **首页外链约束**：开源仓库仅关联 `WorldCup_Player_Club_Experience` 与 `goratings_history_data`；站外主页保留知乎与哔哩哔哩个人主页；独立开源工具（如 `实验动物刷题助手`）由站内 `开源工具` 栏目托管介绍、速查手册与脱敏下载包。

---

## 2. 视觉与 HTML 排版规范（硬约束）

以本地 `html-to-editable-pptx` 编辑部规范为总体纲领，严格适配 HTML 阅读体验：

1. **零底色框原则**：全站禁止任何灰底/彩底说明框与引用框（`.top-rule-note`、`.md-quote` 均保持透明背景、无左右内边距，仅以细分割线区分层次）。
2. **去 AI 味基础禁令**：禁止 `border-left` 彩色引用条、禁止卡片套卡片、禁止糖果色胶囊标签堆叠、禁止装饰性假进度条；统一使用 `1px` 细分割线、出版级三线表（`.editorial-table`）及 `Noto Serif SC` + `Noto Sans SC` 双字体配对。
3. **图表布局铁律**：
   - **禁止右侧留白**：所有图表按 `960px` viewBox 宽屏通栏（`width: 100%`）渲染，不人为限宽；
   - **禁止横竖图并排**：同一专题存在多张图时，统一使用 `SciChartSwitcher` 单图切换，每次仅展示一张通栏大图；
   - **禁止图表同行**：严格遵循「通栏图在上、通栏三线表在下」的单列纵向排版；
   - **坐标轴对齐**：SVG 轴标签自动剥离国旗 emoji（防止跨系统渲染为字母代码导致锯齿错位），保持纯中文右对齐；
   - **图型选择**：离散排行用 `SciHorizontalBarChart`，构成占比用 `SciStackedBarChart`，区间分布用 `SciVerticalHistogram`，**跨赛季/跨届别时序演变统一用 `SciBarLineChart`（直方图+折线图组合）**。
4. **图表美学（`sci-figure-studio`）**：莫兰迪低饱和学术色板（`#4A6FA5` 岩板蓝、`#5B8E7D` 鼠尾草绿、`#C69C53` 赭砂、`#C06C54` 陶土红、`#7F8C8D` 中性灰、`#2C3E50` 炭墨轴线）、`0 px` 直角、L 型坐标轴、朝外刻度线、零阴影。

---

## 3. 内容口径与中文排版规范

1. **纯描述性分析**：网页只做客观数据与描述性展示，**不写主观结论推断框**，也**不在网页前台展示 `SOURCES:` / 数据来源区块**（来源保留在代码注释中即可）。
2. **栏目简介与排序**：
   - 首页各栏目简介只说明内容范围，不写视觉或排版风格自述；
   - 足球档案、首页索引及围棋专栏均严格按日期**从最新到最老**排列。
3. **数据严谨性**：
   - 勘误条目直接从表格剔除，不留「勘误」标签；
   - 涉及时间快照的数据必须标明信息收集时间与统计口径（如 `信息收集时间：2026-04-23`、截至当季末累计入选/出场）；
   - 每次新增或修改数据后，必须同步核对并更新全站篇数与总追踪人次。
4. **中英文与数字间距（`word-cn-academic-format`）**：中文与数字/英文之间**不留空格**（数字与计量单位之间保留一个空格），适用于本站新增文案与所有外部平台文稿。

---

## 4. 足球新专题采集、入库与知乎写作 SOP

### 4.1 数据采集与多源核验
- **Transfermarkt 合规查询**：主站部分页面存在 WAF 质询时严禁尝试绕过；优先使用官方比赛统计接口 `tmapi.transfermarkt.technology/player/{id}/performance-game`（可精确区分国家队 `played` 出场与 `in squad` 入选未登场）、开源接口 `transfermarkt-api.fly.dev`，并结合 Wikipedia 规范词条链接做同名消歧与交叉核验；关键节点可用浏览器实地复核。
- **本地原始归档**：原始抓取 JSON、逐场明细及可导出 CSV 统一落盘至 `local-data/<专题slug>/`，仅留本地、不推送至远程仓库。

### 4.2 网站入库四步联动
新增足球专题时，必须同步更新以下 4 处，缺一不可：
1. `src/football/data/football.js`：在 `FOOTBALL_ARTICLES`（按日期倒序）与数据导出对象中写入结构化数据（`zhihuUrl` 可选，发稿后补齐）；
2. `src/football/FootballArticle.jsx`：注册对应视图组件（接入 `SciCharts.jsx` 通栏图与三线表）；
3. `src/football/FootballIndex.jsx` 与 `src/hub/HomePage.jsx`：同步更新专题总数与累计追踪人次（当前为 11 篇 / 322 人次）；
4. `scripts/generate-seo.mjs`：在 `getFootballContent()` 中补充该专题的表格映射与关键词，确保构建后自动生成独立预渲染 HTML、更新 `sitemap.xml` 与 `llms-full.txt`。

### 4.3 知乎专栏同步文稿（防 AI 化）
- 若需同步产出知乎文章，存放于对应 `local-data/<专题slug>/` 目录；
- 必须以资深评论员或熟悉联赛史的球迷视角行文，避免口水话；
- 严格遵循 `de-aigc-academic` 规范（消除 `ZH01–ZH28` 套话、假揭示、结论冒号与列表化行文），并运行审计脚本确认正则规则零命中、Layer A 隐藏字符清零；
- 知乎发布后，将原文链接回填至 `football.js` 的 `zhihuUrl` 字段，并在知乎文末附本站对应专题规范链接以增强搜索权重。

---

## 5. 发布前检查清单

1. **构建与预渲染**：运行 `npm run build`，确认 `prebuild`（周报同步）、`vite build`、`postbuild`（预渲染页面 + `robots.txt` + `sitemap.xml` + `llms.txt` + `llms-full.txt`）均零报错。
2. **计数核验**：确认 `FootballIndex.jsx`、`HomePage.jsx` 与 `football.js` 中的篇数、逐季小计与总人次完全一致。
3. **隐私卫生**：确认 `git status` 不含 `local-data/` 与 `.env.local`，且所有待提交文件中**绝对不包含本地盘符路径或个人目录名**。
4. **提交发布**：执行 `git commit && git push origin main`，推送后由 GitHub Actions 自动部署。
