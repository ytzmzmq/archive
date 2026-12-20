// 《瞎说围棋理论》专栏真实数据（源自知乎专栏 c_1916289905518178671）

export const WEIQI_COLUMN = {
  title: '瞎说围棋理论',
  subtitle: '组合博弈热谱分析译丛与死活常型拆解',
  author: 'S04LEIVIL',
  signature: '断弦尚可续雅音，盛宴终会落沉寂。',
  zhihuUrl: 'https://www.zhihu.com/column/c_1916289905518178671',
  stats: {
    articles: 5,
    upvotes: 57,
    subscribers: 6,
  },
}

export const WEIQI_ARTICLES = [
  {
    id: 'dazhuzui',
    title: '大猪嘴及其常见变化',
    series: '死活常型研究',
    stone: 'black',
    date: '2025-12-07',
    url: 'https://zhuanlan.zhihu.com/p/1981083832791869432',
    excerpt:
      '拆解围棋死活常型“大猪嘴”的基本杀法口诀——“扳、点、立”，系统说明白先黑净死及黑棋做眼或粘接时的具体应对变化。',
    highlights: [
      '核心杀棋口诀：扳 → 点 → 立',
      '逐一验证外围黑△一子、A 位先手等局部配图变化对死活结果的影响',
    ],
  },
  {
    id: 'thermography-4',
    title: '围棋热谱分析论文翻译（4）——实战分析（二）',
    series: '热谱分析译丛',
    stone: 'white',
    date: '2025-06-15',
    url: 'https://zhuanlan.zhihu.com/p/1917751434813878404',
    excerpt:
      'William L. Spight《Go Thermography: The 4/21/98 Jiang–Rui Endgame》系列翻译第 4 篇，结合图 12 及实战 16–31 手，剖析全局温度降至 3 时局部定型值与环境稠密度的关系。',
    highlights: [
      '对比理想环境正选着法与实际环境疏密变化对胜负目数（如白方获益 1/2 目）的精细影响',
      '展示热谱图在复杂实战官子收束中的量化威力',
    ],
  },
  {
    id: 'thermography-3',
    title: '围棋热谱分析论文翻译（3）——实战分析（一）',
    series: '热谱分析译丛',
    stone: 'black',
    date: '2025-06-11',
    url: 'https://zhuanlan.zhihu.com/p/1916284592224203002',
    excerpt:
      '论文实战分析上半部分：先系统补充劫、后手、先手、气、见合等中英围棋术语对照，再聚焦 1998 年 4 月 21 日江铸久与芮乃伟的环境围棋（数学卡片棋）对局。',
    highlights: [
      '经典对局案例：1998.04.21 江铸久 vs 芮乃伟环境围棋官子',
      '将组合博弈热谱工具直接应用于真实高水平对局拆解',
    ],
  },
  {
    id: 'thermography-2',
    title: '围棋热谱分析论文翻译（2）——劫',
    series: '热谱分析译丛',
    stone: 'white',
    date: '2025-06-09',
    url: 'https://zhuanlan.zhihu.com/p/1915752006070567271',
    excerpt:
      '接续翻译论文中关于“劫（ko）”的专门章节，说明“wall”在文中译作“谱线”，并结合图 5 解释禁全同规则如何使打劫产生循环博弈、劫财转换以及不同斜率的热谱线形态。',
    highlights: [
      '译注约定：将英文术语 wall 统一译为「谱线」',
      '解析禁全同规则下的循环博弈与斜率变化机制',
    ],
  },
  {
    id: 'thermography-1',
    title: '围棋热谱分析论文翻译（1）——概述、后手、先手与双先',
    series: '热谱分析译丛',
    stone: 'black',
    date: '2025-06-08',
    url: 'https://zhuanlan.zhihu.com/p/1915376682824603060',
    excerpt:
      '缘起于检索韩国官子名手安祚永在 2007 年数学卡片棋夺冠的经历，决定系统翻译 William L. Spight 的围棋热谱分析论文。首篇概述热谱图、定型杆与博弈温度。',
    highlights: [
      '核心概念入门：热谱图（Thermograph）、定型杆（Mast）、博弈温度（t）',
      '结合图 1–图 4 图解后手、先手与双先在热谱中的几何特征',
    ],
  },
]

export const WEIQI_GLOSSARY = [
  { zh: '热谱图', en: 'Thermograph', desc: '刻画局部博弈随全局环境温度变化的价值曲线图形。' },
  { zh: '定型杆', en: 'Mast', desc: '当全局温度足够高时，热谱左右谱线汇合后的垂直线（均值）。' },
  { zh: '谱线', en: 'Wall', desc: '热谱图的左/右边界线，斜率反映局部官子的先手或打劫性质。' },
  { zh: '博弈温度', en: 'Temperature (t)', desc: '衡量当前盘面最大急所/官子价值的标尺，随收官逐步下降。' },
  { zh: '劫', en: 'Ko', desc: '受禁全同规则约束的循环博弈结构，需结合劫财转换评估。' },
  { zh: '先手 / 后手', en: 'Sente / Gote', desc: '行棋后是否保留主动权；双先在热谱中呈现对称锐利形态。' },
  { zh: '见合', en: 'Miai', desc: '双方互为补偿的对等要点，对手占其一则己方必得其二。' },
  { zh: '气', en: 'Liberty', desc: '棋块紧邻的空交叉点，决定死活与对杀的基础单位。' },
]
