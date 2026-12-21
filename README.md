# 经纬录 · 边角料档案馆（S04LEIVIL）

线上地址：https://ytzmzmq.github.io/archive/

## 目录结构（按主题拆分为 3 个独立模块）

```text
src/
  hub/          # 首页总览（HomePage.jsx）
  football/     # 主题 1：足球数据档案（FootballIndex, FootballArticle, data/football.js）
  weekly/       # 主题 2：周报汇总（WeeklyPage, data/weekly.json）
  weiqi/        # 主题 3：围棋理论与 GoRatings 历史榜（WeiqiPage, GoRatingsExplorer, data/weiqi.js）
  App.jsx       # 路由与多主题切换
  index.css     # 全局编辑部设计系统
```

## 开发与构建

```bash
npm install
npm run dev
npm run build
```

如需从外部周报目录自动同步 `summary.md` 到 `src/weekly/data/weekly.json`，可在未入库的 `.env.local` 中配置 `WEEKLY_SOURCE_DIR` 后运行 `npm run sync:weekly`。
