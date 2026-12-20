# 经纬录 · 边角料档案馆（S04LEIVIL）

线上地址：`https://ytzmzmq.github.io/archive/`  
项目路径：`D:\s04leivil-site`

多主题静态网站，按栏目采用完全不同的视觉风格：

- **首页总览**：现代编辑部枢纽页
- **足球数据档案（《一些无聊的搜集》）**：球场深绿 + 记分牌等宽数字 + 可筛选/可排序交互表格与球员卡片（沙尔克专题自动切换皇家蓝横幅）
- **周报汇总（Weekly Digest）**：暖纸手账期刊风，自动同步自 `D:\GmailDigest\summaries\weekly\*\summary.md`，支持标签筛选与全文检索
- **围棋理论笔记（《瞎说围棋理论》）**：宣纸棋盘墨韵风，含热谱分析译丛与组合博弈中英术语表

## 日常更新与本地预览

每次 `D:\GmailDigest\summaries\weekly` 里生成新周报后，只需执行：

```bash
npm run sync:weekly   # 从 D:\GmailDigest\summaries\weekly 同步最新周报到 src/data/weekly.json
npm run dev           # 本地开发预览（也会自动先同步周报）
npm run build         # 构建生产包（也会自动先同步周报）
```

> 同步后的周报会保存在 `src/data/weekly.json` 中并随代码一起提交到 Git；在 GitHub Actions 环境中构建时，脚本会自动跳过本地 D 盘扫描并直接使用仓库里的 `weekly.json`。

## 一键部署到 `你的用户名.github.io`

1. 在 GitHub 上新建一个公开仓库，命名为 `你的GitHub用户名.github.io`（或任意项目名）。
2. 在 `D:\s04leivil-site` 目录下执行：
   ```bash
   git init
   git add .
   git commit -m "Initial multi-theme archive site"
   git branch -M main
   git remote add origin https://github.com/你的用户名/你的用户名.github.io.git
   git push -u origin main
   ```
3. 打开仓库的 **Settings → Pages → Build and deployment → Source**，选择 **GitHub Actions**。
4. 仓库已内置 `.github/workflows/deploy.yml`，以后本地同步完新周报或足球数据，只需 `git push` 即可在约 1 分钟内自动上线。
