import ANIMAL_EXP_GUIDES from './animalExpGuides.js'

export const TOOLS_CATALOG = [
  {
    id: 'animal-exp-assistant',
    code: 'TOOL 01',
    name: '实验动物刷题助手（电脑版）',
    subtitle: 'Anki电脑端一体化刷题插件、纯净题库与考前速查包',
    date: '2026-12-22',
    version: 'v1.0',
    platform: 'Windows / macOS（Anki 23.10及以上）',
    category: '学习辅助 · Anki插件',
    license: '开源共享',
    summary:
      '基于电脑端Anki的实验动物考试一体化刷题方案，集成点选判分、自动错题本、FSRS备考计划向导、进度复盘报告与7篇考前专题速查手册，附1,792题纯净题库与A4三页数值速查表。',
    metrics: [
      { label: '纯净题库', value: '1,792 题', note: '判断734 / 单选675 / 多选383' },
      { label: '专题分类', value: '11 个主题', note: '支持一键专项筛选' },
      { label: '内置手册', value: '7 篇', note: '高频速记与核心参数辨析' },
      { label: '完整压缩包', value: '582 KB', note: '含插件、题库、速查表与说明' },
    ],
    bundle: {
      file: '动物实验刷题助手-电脑版.zip',
      size: '582 KB',
      bytes: 596452,
      desc: '完整分发包，解压后包含插件、纯净题库、数值速查表及中英文版使用说明。',
    },
    files: [
      {
        file: '动物实验刷题助手.ankiaddon',
        size: '60 KB',
        role: '核心插件包',
        desc: '一体化电脑端Anki插件（点选判分、自动打标、计划向导、复盘报告、专题速查、可选自动评级）。',
      },
      {
        file: '动物实验考试-纯净题库.apkg',
        size: '516 KB',
        role: '纯净题库包',
        desc: '无历史作答记录的1,792题全量题库（判断734 / 单选675 / 多选383），每题附解析与易混辨析。',
      },
      {
        file: '实验动物数值速查表.docx',
        size: '43 KB',
        role: '打印速查表',
        desc: 'A4三页共9表数值速查表（基本参数、生殖发育、给药容量、采血麻醉、环境指标等），适合考前打印。',
      },
      {
        file: '使用说明.md',
        size: '6.4 KB',
        role: '纯文本说明',
        desc: '包含AI助手自动安装提示词、三步手动安装流程、快捷键与常见排障说明。',
      },
      {
        file: '使用说明（先看这个）.html',
        size: '10.9 KB',
        role: '离线指南页',
        desc: '双击即可在浏览器打开的本地上手指南，内置提示词一键复制按钮。',
      },
    ],
    features: [
      {
        module: '点选作答与反馈',
        desc: '通过卡片JS消息拦截（apick:）记录鼠标选项点击，判断点√/×、单选即点即判、多选勾选后提交；答案面顶部即时显示对错反馈，并将底部按钮中文化为「不会 / 不熟 / 熟悉 / 掌握」。',
      },
      {
        module: '自动错题收集',
        desc: '每次客观选错后实时写入本地JSONL日志，并自动给笔记添加「我的错选」「常错（≥2次）」「高危（≥3次）」标签，无需人工维护错题本。',
      },
      {
        module: '备考计划向导',
        desc: '输入距考试天数（3–120天），按剩余未学题量均匀计算判断/单选/多选每日新卡配额，自动开启FSRS记忆算法（80% / 85% / 90%保留率可选）并跨题型随机混排。',
      },
      {
        module: '一键专项刷题',
        desc: '顶部菜单内置常错题、高危顽题、曾错选题、标记与顽题及11个主题专项入口；自动同步标签、重建筛选牌组，刷完一键归还主牌组且保留FSRS排程状态。',
      },
      {
        module: '复盘诊断报告',
        desc: '统计口径严格区分「首答正确率」与「复答正确率」，展示分题型表现、11个主题首答错误率排行、危险信号（选错却自评熟悉/掌握）与错题清单；支持导出HTML报告及备份/恢复JSONL日志。',
      },
      {
        module: '内置专题手册',
        desc: '集成7篇考前专题速查手册，内置零外部依赖的轻量Markdown→HTML渲染器，支持关键词实时过滤与高亮检索。',
      },
      {
        module: '智能自动评级（可选）',
        desc: '默认关闭；开启后每题首次作答仍由用户手动自评，后续仅依据「初次评级 + 历史准确率（70%/90%）+ 连续答对次数」在顶部倒计时自动提交，按1/2/3/4键可随时覆盖。',
      },
    ],
    aiPrompt: `我下载了「实验动物刷题助手（电脑版）」文件夹（就在当前目录或你看到的这个文件夹里），里面包含 \`动物实验刷题助手.ankiaddon\` 和 \`动物实验考试-纯净题库.apkg\`。请帮我完成电脑端 Anki 的全自动安装与配置：

1. 检查本机是否已安装电脑端 Anki（Windows 常见路径如 \`%LOCALAPPDATA%\\Programs\\Anki\` 或 \`C:\\Program Files\\Anki\`；macOS 为 \`/Applications/Anki.app\`）。如果没装，请帮我下载并安装稳定版 Anki（注意：Windows 11 若新版 26.x 启动闪退，请改用 Qt5 版或 24.11 稳定版）。
2. 先确认 Anki 未运行，然后把当前目录下的 \`动物实验刷题助手.ankiaddon\`（本质是 zip）解压安装到 Anki 的插件目录 \`addons21/animal_exp_assistant/\`（Windows 在 \`%APPDATA%\\Anki2\\addons21\\animal_exp_assistant\`，macOS 在 \`~/Library/Application Support/Anki2/addons21/animal_exp_assistant\`），不要改动我原有的其他牌组或插件。
3. 启动 Anki，并帮我打开/导入当前目录下的 \`动物实验考试-纯净题库.apkg\`（如不能静默导入，请直接调起 Anki 打开该 \`.apkg\` 文件，我点一下确认即可）。
4. 完成后告诉我安装路径、是否成功启动，并提醒我在 Anki 顶部菜单点「实验动物刷题 → 备考计划向导」设置考试天数。`,
    manualSteps: [
      '安装并打开电脑端Anki（推荐23.10及以上版本，官方地址：https://apps.ankiweb.net/ ；已有Anki可跳过）。',
      '双击「动物实验刷题助手.ankiaddon」确认安装后重启Anki；若未自动关联，可在顶部菜单「工具 → 插件 → 从文件安装」手动选中该文件。',
      '双击「动物实验考试-纯净题库.apkg」导入全部1,792题，随后在顶部菜单「实验动物刷题 → 备考计划向导」设定距考试天数即可开始学习。',
    ],
    ratings: [
      { btn: '不会', key: '1', when: '选错了、完全没印象或蒙对的（当天重出）' },
      { btn: '不熟', key: '2', when: '回忆较吃力或犹豫较久（短间隔复习）' },
      { btn: '熟悉', key: '3', when: '正常答出（最常用，按FSRS科学排程）' },
      { btn: '掌握', key: '4', when: '一眼秒答、高度确定（拉长复习间隔）' },
    ],
    shortcuts: [
      { key: '鼠标点击选项', desc: '推荐操作：判断点√/×、单选即点即判、多选勾选后点「确认作答」（会记录错选选项）' },
      { key: '1 / 2 / 3 / 4', desc: '自评「不会 / 不熟 / 熟悉 / 掌握」（自动评级倒计时期间可随时覆盖）' },
      { key: 'Space / Enter', desc: '题面直接翻看答案（不记录选项）；答案面按默认「熟悉(3)」提交并切换下一题' },
      { key: 'Ctrl+Z / ⌘+Z', desc: '撤销上一题的评级（误点救急）' },
      { key: '*', desc: '标记重点题（添加marked标签，可从菜单「刷标记与顽题」集中回刷）' },
      { key: 'Ctrl+1～7 / ⌘+1～7', desc: '给当前题目添加颜色旗标（红/橙/绿/蓝等）' },
      { key: '@ / !', desc: '@搁置到明天再复习；!暂停该题不再出现' },
      { key: 'E / B / D / T', desc: 'E编辑题目；B打开浏览检索（如tag:常错）；D返回牌组列表；T查看Anki原生统计曲线' },
    ],
    modules: [
      { file: '__init__.py', lines: 466, role: '主入口与钩子绑定：拦截JS消息、反馈条注入、按钮中文化、作答记录写入、菜单装配' },
      { file: 'filtered.py', lines: 216, role: '筛选牌组管理：同步错题标签、创建/清空/重建专项筛选牌组与11主题练习弹窗' },
      { file: 'planner.py', lines: 247, role: '备考计划向导：按剩余新题与目标天数计算三题型每日配额并自动写入FSRS预设' },
      { file: 'stats.py', lines: 243, role: '纯函数统计引擎（与Anki解耦）：首答/复答正确率、主题错误率排行、危险信号与错题聚合' },
      { file: 'rules.py', lines: 68, role: '纯函数自动评级规则（与Anki解耦）：依据初次评级、历史准确率与连对门槛决定1–4档' },
      { file: 'storage.py', lines: 86, role: '本地持久化：全部数据存于插件user_files/下，升级插件不丢失作答日志与配置' },
      { file: 'report_dialog.py', lines: 235, role: '复盘报告窗口：按今日/7天/全部渲染HTML报告，支持报告导出与JSONL日志备份/恢复' },
      { file: 'guides_dialog.py', lines: 209, role: '专题速查窗口：内置零依赖Markdown渲染器与关键词搜索高亮' },
      { file: 'help_dialog.py', lines: 71, role: '使用说明弹窗：快速查阅日常流程、4档自评口径与常用快捷键' },
    ],
    guides: ANIMAL_EXP_GUIDES,
    faq: '若个别Windows 11电脑安装最新版Anki启动闪退（提示Application has crashed），请前往Anki官网下载页改用Qt5版本或24.06 / 24.11稳定版。逐题解析与专题速记仅供备考辅助，涉及生物安全、麻醉剂量及争议题（解析中已标注），请以官方教材、最新国标与考纲为准。',
  },
]

export const TOTAL_TOOL_GUIDES = TOOLS_CATALOG.reduce((sum, t) => sum + (t.guides?.length || 0), 0)
