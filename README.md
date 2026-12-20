# 经纬录 · 边角料档案馆（S04LEIVIL）

线上地址：https://ytzmzmq.github.io/archive/

多主题静态网站，按栏目采用独立编辑部视觉风格：

- **总览**：瑞士编辑部期刊风枢纽页
- **足球档案（《一些无聊的搜集》）**：深墨画报头图 + 出版级三线交互表（沙尔克专题切换皇家蓝）
- **周报汇总（Weekly Digest）**：暖纸研究简报风，支持标签筛选与全文检索
- **围棋理论（《瞎说围棋理论》）**：宣纸棋盘墨韵风，含热谱分析译丛与组合博弈术语表

## 开发与构建

```bash
npm install
npm run dev
npm run build
```

如需从外部周报目录自动同步 `summary.md` 到 `src/data/weekly.json`，可在未入库的 `.env.local` 中配置 `WEEKLY_SOURCE_DIR` 环境变量后运行 `npm run sync:weekly`。
