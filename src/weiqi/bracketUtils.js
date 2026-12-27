// Utilities for parsing go_tournaments_2010_2020.json and reconstructing
// interactive knockout brackets, Samsung double-elimination groups,
// Tianfu A/B group knockouts, 3-player revival flows, and 4-player round robins.

export function unpackRows(tableObj) {
  if (!tableObj || !Array.isArray(tableObj.cols) || !Array.isArray(tableObj.rows)) return []
  const { cols, rows } = tableObj
  return rows.map((r) => {
    const obj = {}
    for (let i = 0; i < cols.length; i++) obj[cols[i]] = r[i]
    return obj
  })
}

export function extractEditionNum(edStr) {
  const m = String(edStr || '').match(/(\d+)/)
  return m ? Number(m[1]) : 0
}

export function extractStartYear(yearStr) {
  const m = String(yearStr || '').match(/(\d{4})/)
  return m ? Number(m[1]) : 0
}

export function getMatchPlayers(m) {
  if (m.black && m.white) return [m.black, m.white]
  if (m.winner && m.loser) return [m.winner, m.loser]
  return [m.black || m.winner || '?', m.white || m.loser || '?']
}

export function normalizeStageKey(roundStr) {
  const r = String(roundStr || '').trim()
  if (/^决赛(\(|第|$)/.test(r)) return '决赛'
  if (/^半决赛/.test(r)) return '半决赛'
  if (r === '8强战') return '8强战'
  if (r === '16强战') return '16强战'
  if (r === '32强战') return '32强战'
  if (r === '64强战') return '64强战'
  return r
}

const KO_ORDER = ['64强战', '32强战', '16强战', '8强战', '半决赛', '决赛']

// Group multiple games between the same two players in the same stage into one series match
export function aggregateSeriesMatches(games, stageLabel) {
  const map = new Map()
  for (const g of games) {
    const [a, b] = getMatchPlayers(g)
    const key = [a, b].sort().join('||')
    if (!map.has(key)) {
      map.set(key, {
        stage: stageLabel,
        p1: a,
        p2: b,
        s1: 0,
        s2: 0,
        games: [],
      })
    }
    const entry = map.get(key)
    entry.games.push(g)
    if (g.winner === entry.p1) entry.s1 += 1
    else if (g.winner === entry.p2) entry.s2 += 1
  }

  const seriesList = []
  for (const entry of map.values()) {
    entry.games.sort((x, y) => String(x.date || '').localeCompare(String(y.date || '')))
    let winner = ''
    let loser = ''
    if (entry.s1 > entry.s2) {
      winner = entry.p1
      loser = entry.p2
    } else if (entry.s2 > entry.s1) {
      winner = entry.p2
      loser = entry.p1
    } else if (entry.games.length === 1 && entry.games[0].winner) {
      winner = entry.games[0].winner
      loser = entry.games[0].loser
    }
    seriesList.push({
      ...entry,
      winner,
      loser,
      isSeries: entry.games.length > 1,
      scoreText: entry.games.length > 1 ? `${entry.s1}-${entry.s2}` : '',
    })
  }
  return seriesList
}

// Reconstruct a binary bracket tree backwards from the deepest round (e.g. 决赛)
export function buildKnockoutTree(stageSeriesMap, roundKeys) {
  if (!roundKeys.length) return null
  const finalKey = roundKeys[roundKeys.length - 1]
  const finalList = stageSeriesMap.get(finalKey) || []
  if (finalList.length !== 1) return null

  const usedPerStage = new Map()
  for (const rk of roundKeys) usedPerStage.set(rk, new Set())

  function findFeeder(playerName, roundIdx) {
    if (roundIdx < 0) return null
    const rk = roundKeys[roundIdx]
    const candidates = stageSeriesMap.get(rk) || []
    const used = usedPerStage.get(rk)
    // Prefer match where playerName won
    for (let i = 0; i < candidates.length; i++) {
      if (used.has(i)) continue
      const c = candidates[i]
      if (c.winner === playerName) {
        used.add(i)
        return buildNode(c, roundIdx)
      }
    }
    // If no match in roundIdx (bye or walkover), check if player has a match even earlier
    return {
      isBye: true,
      stage: rk,
      p1: playerName,
      p2: '',
      winner: playerName,
      loser: '',
      s1: 0,
      s2: 0,
      games: [],
      children: roundIdx > 0 ? [createEmptyBye(playerName, roundIdx - 1)] : [],
    }
  }

  function createEmptyBye(playerName, roundIdx) {
    const rk = roundKeys[roundIdx]
    const candidates = stageSeriesMap.get(rk) || []
    const used = usedPerStage.get(rk)
    for (let i = 0; i < candidates.length; i++) {
      if (used.has(i)) continue
      const c = candidates[i]
      if (c.winner === playerName) {
        used.add(i)
        return buildNode(c, roundIdx)
      }
    }
    return {
      isBye: true,
      stage: rk,
      p1: playerName,
      p2: '',
      winner: playerName,
      loser: '',
      s1: 0,
      s2: 0,
      games: [],
      children: roundIdx > 0 ? [createEmptyBye(playerName, roundIdx - 1)] : [],
    }
  }

  function buildNode(series, roundIdx) {
    const node = {
      ...series,
      isBye: false,
      roundIdx,
      children: [],
    }
    if (roundIdx > 0) {
      const topChild = findFeeder(series.p1, roundIdx - 1)
      const botChild = findFeeder(series.p2, roundIdx - 1)
      node.children = [topChild, botChild]
    }
    return node
  }

  usedPerStage.get(finalKey).add(0)
  const root = buildNode(finalList[0], roundKeys.length - 1)
  return { root, roundKeys }
}

// Reconstruct Samsung Cup 32-player double elimination 8 groups via connected components
export function buildSamsungDoubleElimGroups(deGames) {
  const adj = new Map()
  for (const g of deGames) {
    const [a, b] = getMatchPlayers(g)
    if (!adj.has(a)) adj.set(a, new Set())
    if (!adj.has(b)) adj.set(b, new Set())
    adj.get(a).add(b)
    adj.get(b).add(a)
  }

  const visited = new Set()
  const groups = []
  for (const p of adj.keys()) {
    if (visited.has(p)) continue
    const queue = [p]
    const members = new Set()
    while (queue.length) {
      const u = queue.shift()
      if (visited.has(u)) continue
      visited.add(u)
      members.add(u)
      for (const nxt of adj.get(u) || []) {
        if (!visited.has(nxt)) queue.push(nxt)
      }
    }
    const gGames = deGames.filter((g) => {
      const [a, b] = getMatchPlayers(g)
      return members.has(a) && members.has(b)
    })

    // Order group stages logically
    const stageOrder = {
      '本赛32强双败小组赛·第1轮': 1,
      '本赛32强双败小组赛·胜者组': 2,
      '本赛32强双败小组赛·败者组': 3,
      '本赛32强双败小组赛·败者复活战': 4,
    }
    gGames.sort((x, y) => {
      const sx = stageOrder[x.round] || 9
      const sy = stageOrder[y.round] || 9
      if (sx !== sy) return sx - sy
      return String(x.date || '').localeCompare(String(y.date || ''))
    })

    // Compute wins/losses per player in group to identify the 2 qualifiers (2 wins)
    const stats = new Map()
    for (const m of members) stats.set(m, { name: m, w: 0, l: 0 })
    for (const g of gGames) {
      if (g.winner && stats.has(g.winner)) stats.get(g.winner).w += 1
      if (g.loser && stats.has(g.loser)) stats.get(g.loser).l += 1
    }
    const playerSummary = Array.from(stats.values()).sort((a, b) => b.w - a.w || a.l - b.l)
    const qualifiers = playerSummary.filter((s) => s.w >= 2).map((s) => s.name)

    groups.push({
      members: playerSummary,
      qualifiers,
      games: gGames,
    })
  }

  // Sort groups deterministically by earliest game date / first qualifier name
  groups.sort((a, b) => (a.qualifiers[0] || '').localeCompare(b.qualifiers[0] || '', 'zh-CN'))
  return groups.map((g, idx) => ({
    label: `${String.fromCharCode(65 + idx)}组`,
    ...g,
  }))
}

// Build complete structured view model for any world tournament edition
export function buildEditionBracketModel(editionMatches) {
  if (!editionMatches || !editionMatches.length) return { mode: 'empty' }

  const formats = new Set(editionMatches.map((m) => m.format))
  const rawRounds = new Set(editionMatches.map((m) => m.round))

  // 1. Round-robin (e.g. 世界围棋冠军锦标赛 第1届)
  if (formats.has('单循环赛')) {
    const playersSet = new Set()
    for (const m of editionMatches) {
      const [a, b] = getMatchPlayers(m)
      playersSet.add(a)
      playersSet.add(b)
    }
    const wins = new Map()
    const losses = new Map()
    const matrix = new Map()
    for (const p of playersSet) {
      wins.set(p, 0)
      losses.set(p, 0)
    }
    for (const m of editionMatches) {
      if (m.winner && m.loser) {
        wins.set(m.winner, (wins.get(m.winner) || 0) + 1)
        losses.set(m.loser, (losses.get(m.loser) || 0) + 1)
        matrix.set(`${m.winner}||${m.loser}`, { res: '胜', match: m })
        matrix.set(`${m.loser}||${m.winner}`, { res: '负', match: m })
      }
    }
    const players = Array.from(playersSet).sort((a, b) => (wins.get(b) || 0) - (wins.get(a) || 0))
    return {
      mode: 'round_robin',
      players,
      wins,
      losses,
      matrix,
      games: [...editionMatches].sort((a, b) => String(a.round).localeCompare(String(b.round))),
    }
  }

  // 2. Three-player revival (CCTV贺岁杯、世界围棋名人争霸战)
  if (formats.has('三人复活赛')) {
    if (editionMatches.length === 1) {
      return {
        mode: 'series_only',
        title: editionMatches[0].round,
        games: editionMatches,
      }
    }
    const r1 = editionMatches.find((m) => m.round === '第一轮' || m.round === '第1轮')
    const r2 = editionMatches.find((m) => m.round === '第二轮' || m.round === '第2轮')
    const fin = editionMatches.find((m) => m.round.includes('决赛'))
    return {
      mode: 'three_revival',
      r1,
      r2,
      fin,
      games: editionMatches,
    }
  }

  // 3. Tianfu Cup A/B Group Knockout + Crossover Semis & Final
  if (rawRounds.has('A组决赛') && rawRounds.has('B组决赛')) {
    const buildSubGroup = (prefix) => {
      const stages = [`${prefix}16强战`, `${prefix}8强战`, `${prefix}半决赛`, `${prefix}决赛`]
      const stageMap = new Map()
      for (const st of stages) {
        const gms = editionMatches.filter((m) => m.round === st)
        if (gms.length) stageMap.set(st, aggregateSeriesMatches(gms, st))
      }
      const activeStages = stages.filter((st) => stageMap.has(st))
      return buildKnockoutTree(stageMap, activeStages)
    }
    const groupA = buildSubGroup('A组')
    const groupB = buildSubGroup('B组')
    const semis = aggregateSeriesMatches(
      editionMatches.filter((m) => m.round === '半决赛'),
      '半决赛'
    )
    const finals = aggregateSeriesMatches(
      editionMatches.filter((m) => m.round.startsWith('决赛')),
      '决赛'
    )
    const finalStageMap = new Map([
      ['半决赛', semis],
      ['决赛', finals],
    ])
    const finalTree = buildKnockoutTree(finalStageMap, ['半决赛', '决赛'])
    return {
      mode: 'tianfu_ab',
      groupA,
      groupB,
      finalTree,
    }
  }

  // 4. Samsung Cup (32-player double elimination + 16-player KO) or Standard Knockout
  const deGames = editionMatches.filter((m) => m.round.includes('双败小组赛'))
  const koGames = editionMatches.filter((m) => !m.round.includes('双败小组赛'))

  const stageBuckets = new Map()
  for (const g of koGames) {
    const sk = normalizeStageKey(g.round)
    if (!stageBuckets.has(sk)) stageBuckets.set(sk, [])
    stageBuckets.get(sk).push(g)
  }

  const activeKoStages = KO_ORDER.filter((sk) => stageBuckets.has(sk))
  // Finals-only editions (e.g. Ing Cup 7th & 8th)
  if (activeKoStages.length === 1 && activeKoStages[0] === '决赛') {
    const finGames = [...stageBuckets.get('决赛')].sort((a, b) =>
      String(a.date || '').localeCompare(String(b.date || ''))
    )
    return {
      mode: 'series_only',
      title: '决赛番棋',
      games: finGames,
    }
  }

  const stageSeriesMap = new Map()
  for (const sk of activeKoStages) {
    stageSeriesMap.set(sk, aggregateSeriesMatches(stageBuckets.get(sk), sk))
  }

  const tree = buildKnockoutTree(stageSeriesMap, activeKoStages)
  if (deGames.length > 0) {
    return {
      mode: 'samsung_de',
      tree,
      groups: buildSamsungDoubleElimGroups(deGames),
      deGameCount: deGames.length,
    }
  }

  return {
    mode: 'standard_ko',
    tree,
  }
}

// Extract a subtree starting from a specific slice (e.g. 16强至决赛, 32强至决赛, 上半区, 下半区)
export function sliceBracketTree(tree, sliceMode) {
  if (!tree || !tree.root) return tree
  const { root, roundKeys } = tree
  const depth = roundKeys.length

  const trimToDepth = (keepCols) => {
    if (depth <= keepCols) return tree
    const cutDepth = depth - keepCols
    const maxLevelFromRoot = keepCols - 1
    const trimNode = (node, levelFromRoot) => {
      if (!node) return null
      if (levelFromRoot >= maxLevelFromRoot) {
        return { ...node, children: [] }
      }
      return {
        ...node,
        children: (node.children || []).map((c) => trimNode(c, levelFromRoot + 1)),
      }
    }
    return {
      root: trimNode(root, 0),
      roundKeys: roundKeys.slice(cutDepth),
    }
  }

  if (sliceMode === 'r16') return trimToDepth(4)
  if (sliceMode === 'r32') return trimToDepth(5)

  if ((sliceMode === 'upper' || sliceMode === 'lower') && depth >= 5 && root.children?.length === 2) {
    const idx = sliceMode === 'upper' ? 0 : 1
    return {
      root: root.children[idx],
      roundKeys: roundKeys.slice(0, depth - 1),
    }
  }

  return tree
}

// Determine chronological rank of a qualifying round label
export function getQualRoundRank(roundStr) {
  const r = String(roundStr || '').trim()
  if (/三四名/.test(r)) return -1
  if (/决赛/.test(r)) return 90
  if (/半决赛/.test(r)) return 80
  const mFinal = r.match(/最终预选第(\d+)轮/)
  if (mFinal) return 50 + Number(mFinal[1])
  const mSec = r.match(/二次预选第(\d+)轮/)
  if (mSec) return 30 + Number(mSec[1])
  const mNum = r.match(/第(\d+)轮/)
  if (mNum) return 10 + Number(mNum[1])
  return 0
}

// Prune leading all-bye columns from a knockout tree so mini-brackets stay compact
function pruneLeadingByeRounds(tree) {
  if (!tree || !tree.root || tree.roundKeys.length <= 1) return tree
  const { root, roundKeys } = tree

  function maxNonByeDepth(node, d) {
    if (!node || node.isBye) return -1
    let best = d
    for (const c of node.children || []) {
      const cd = maxNonByeDepth(c, d + 1)
      if (cd > best) best = cd
    }
    return best
  }

  const realMaxDepth = maxNonByeDepth(root, 0) // 0 = root only, 1 = root + 1 feeder col, etc.
  const keepCols = Math.max(1, realMaxDepth + 1)
  if (keepCols >= roundKeys.length) return tree

  const trim = (node, d) => {
    if (!node) return null
    if (d >= realMaxDepth) return { ...node, children: [] }
    return { ...node, children: (node.children || []).map((c) => trim(c, d + 1)) }
  }

  return {
    root: trim(root, 0),
    roundKeys: roundKeys.slice(roundKeys.length - keepCols),
  }
}

// Build chronological elimination DAG trees from games that lack explicit round numbers
// (e.g., 富士通杯日韩预选, 应氏杯韩国预选, 天府杯韩国预选, 吴清源杯韩国预选, 百灵杯第4届韩国预选)
function buildChronologicalDagTrees(zoneGames) {
  const sorted = [...zoneGames].sort((a, b) => {
    const ra = getQualRoundRank(a.round)
    const rb = getQualRoundRank(b.round)
    if (ra === 90 && rb !== 90) return 1
    if (rb === 90 && ra !== 90) return -1
    return String(a.date || '').localeCompare(String(b.date || ''))
  })

  // Track each game as a node; link a player's earlier winning game as a feeder child
  const lastWinNodeByPlayer = new Map()
  const hasParent = new Set()
  const gameNodes = []

  for (let i = 0; i < sorted.length; i++) {
    const g = sorted[i]
    const [p1, p2] = getMatchPlayers(g)
    const node = {
      idx: i,
      stage: g.round,
      p1,
      p2,
      s1: g.winner === p1 ? 1 : 0,
      s2: g.winner === p2 ? 1 : 0,
      winner: g.winner,
      loser: g.loser,
      isSeries: false,
      scoreText: '',
      isBye: false,
      games: [g],
      children: [],
    }
    const c1 = lastWinNodeByPlayer.get(p1) || null
    const c2 = lastWinNodeByPlayer.get(p2) || null
    if (c1 || c2) {
      node.children = [
        c1 || { isBye: true, p1, p2: '', winner: p1, loser: '', games: [], children: [] },
        c2 || { isBye: true, p1: p2, p2: '', winner: p2, loser: '', games: [], children: [] },
      ]
      if (c1) hasParent.add(c1.idx)
      if (c2) hasParent.add(c2.idx)
    }
    if (g.winner) {
      lastWinNodeByPlayer.set(g.winner, node)
    }
    gameNodes.push(node)
  }

  // Roots are games that were never consumed as a feeder for a later round
  const roots = gameNodes.filter((n) => !hasParent.has(n.idx))

  function treeDepth(node) {
    if (!node || !node.children || !node.children.length) return 1
    return 1 + Math.max(...node.children.map(treeDepth))
  }

  // Normalize balanced depth across a root's subtree so columns align cleanly
  function padTreeToDepth(node, targetDepth) {
    if (targetDepth <= 1) return { ...node, children: [] }
    if (!node.children || !node.children.length) {
      if (node.isBye) {
        return {
          ...node,
          children: [padTreeToDepth({ isBye: true, p1: node.p1, p2: '', winner: node.p1, loser: '', games: [], children: [] }, targetDepth - 1)],
        }
      }
      return {
        ...node,
        children: [
          padTreeToDepth({ isBye: true, p1: node.p1, p2: '', winner: node.p1, loser: '', games: [], children: [] }, targetDepth - 1),
          padTreeToDepth({ isBye: true, p1: node.p2, p2: '', winner: node.p2, loser: '', games: [], children: [] }, targetDepth - 1),
        ],
      }
    }
    return {
      ...node,
      children: node.children.map((c) => padTreeToDepth(c, targetDepth - 1)),
    }
  }

  function makeRoundLabels(depth) {
    if (depth === 1) return ['预选决赛']
    if (depth === 2) return ['预选半决赛', '预选决赛']
    const labels = []
    for (let i = 1; i < depth; i++) labels.push(`第${i}轮`)
    labels.push('出线决赛')
    return labels
  }

  // Keep only roots that actually form a multi-round tree (depth >= 2)
  const multiRoundRoots = roots.filter((r) => treeDepth(r) >= 2)
  if (!multiRoundRoots.length) return null

  const groups = multiRoundRoots.map((r, idx) => {
    const d = treeDepth(r)
    const balanced = padTreeToDepth(r, d)
    return {
      groupIdx: idx + 1,
      qualifier: r.winner || '—',
      tree: {
        root: balanced,
        roundKeys: makeRoundLabels(d),
      },
    }
  })

  if (groups.length === 1) {
    return {
      mode: 'single_tree',
      qualifier: groups[0].qualifier,
      tree: groups[0].tree,
    }
  }
  return {
    mode: 'multi_groups',
    groups,
    maxCols: Math.max(...groups.map((g) => g.tree.roundKeys.length)),
  }
}

// Build qualifying bracket visualization model for one qualifying zone
export function buildQualifyingZoneModel(zoneGames) {
  if (!zoneGames || !zoneGames.length) return { mode: 'empty', games: [] }

  const buckets = new Map()
  const rankMap = new Map()
  for (const g of zoneGames) {
    const rk = getQualRoundRank(g.round)
    if (rk < 0) continue // skip 3rd-place playoff in knockout tree
    const label = g.round
    if (!buckets.has(label)) {
      buckets.set(label, [])
      rankMap.set(label, rk)
    }
    buckets.get(label).push(g)
  }

  const orderedRounds = Array.from(buckets.keys()).sort((a, b) => {
    const ra = rankMap.get(a)
    const rb = rankMap.get(b)
    if (ra !== rb) return ra - rb
    return a.localeCompare(b, 'zh-CN')
  })

  const finalLabels = orderedRounds.filter((lbl) => rankMap.get(lbl) === 90)
  const feederLabels = orderedRounds.filter((lbl) => rankMap.get(lbl) > 0 && rankMap.get(lbl) < 90)

  // If explicit round numbers are absent, try reconstructing exact elimination trees via chronological winner-DAG!
  if (!finalLabels.length || !feederLabels.length) {
    const dagModel = buildChronologicalDagTrees(zoneGames.filter((g) => getQualRoundRank(g.round) >= 0))
    if (dagModel) return dagModel
    return {
      mode: 'flat',
      games: [...zoneGames].sort((a, b) => String(a.date || '').localeCompare(String(b.date || ''))),
    }
  }

  const finalGames = finalLabels.flatMap((lbl) => buckets.get(lbl))
  const finalSeries = aggregateSeriesMatches(finalGames, finalLabels[0])

  const stageSeriesMap = new Map()
  for (const lbl of feederLabels) {
    stageSeriesMap.set(lbl, aggregateSeriesMatches(buckets.get(lbl), lbl))
  }
  const finalKey = finalLabels[0]
  stageSeriesMap.set(finalKey, finalSeries)
  const roundKeys = [...feederLabels, finalKey]

  // Single qualifier knockout tree
  if (finalSeries.length === 1) {
    const tree = pruneLeadingByeRounds(buildKnockoutTree(stageSeriesMap, roundKeys))
    if (tree && tree.root) {
      return {
        mode: 'single_tree',
        qualifier: finalSeries[0].winner,
        tree,
      }
    }
  }

  // Multi-qualifier knockout groups: each qualifying final is root of its own mini-tree
  const usedPerStage = new Map()
  for (const rk of roundKeys) usedPerStage.set(rk, new Set())

  function findFeeder(playerName, roundIdx) {
    if (roundIdx < 0) return null
    const rk = roundKeys[roundIdx]
    const candidates = stageSeriesMap.get(rk) || []
    const used = usedPerStage.get(rk)
    for (let i = 0; i < candidates.length; i++) {
      if (used.has(i)) continue
      const c = candidates[i]
      if (c.winner === playerName) {
        used.add(i)
        return buildNode(c, roundIdx)
      }
    }
    return {
      isBye: true,
      stage: rk,
      p1: playerName,
      p2: '',
      winner: playerName,
      loser: '',
      s1: 0,
      s2: 0,
      games: [],
      children: roundIdx > 0 ? [findFeeder(playerName, roundIdx - 1)] : [],
    }
  }

  function buildNode(series, roundIdx) {
    const node = { ...series, isBye: false, roundIdx, children: [] }
    if (roundIdx > 0) {
      node.children = [
        findFeeder(series.p1, roundIdx - 1),
        findFeeder(series.p2, roundIdx - 1),
      ]
    }
    return node
  }

  const groups = finalSeries.map((fin, idx) => {
    usedPerStage.get(finalKey).add(idx)
    const rawTree = { root: buildNode(fin, roundKeys.length - 1), roundKeys }
    const pruned = pruneLeadingByeRounds(rawTree)
    return {
      groupIdx: idx + 1,
      qualifier: fin.winner || '—',
      tree: pruned,
    }
  })

  return {
    mode: 'multi_groups',
    groups,
    maxCols: Math.max(...groups.map((g) => g.tree.roundKeys.length)),
  }
}

// Convert one compact supplement qualifying group ({ label, category, qualifier, rounds, matches })
// into a standard knockout tree consumable by SmartBracketSvg & match inspector
export function buildSupplementGroupTree(groupObj) {
  if (!groupObj || !Array.isArray(groupObj.matches) || !groupObj.matches.length) return null
  const rounds = groupObj.rounds || []
  const stageSeriesMap = new Map()
  for (let i = 0; i < rounds.length; i++) stageSeriesMap.set(rounds[i], [])

  for (let idx = 0; idx < groupObj.matches.length; idx++) {
    const [rIdx, p1, p2, winner, date] = groupObj.matches[idx]
    const stageName = rounds[rIdx] || `第${rIdx + 1}轮`
    if (!stageSeriesMap.has(stageName)) stageSeriesMap.set(stageName, [])
    const loser = winner === p1 ? p2 : winner === p2 ? p1 : ''
    const gameObj = {
      id: `SQ-${groupObj.label}-${idx}`,
      round: stageName,
      date: date || '',
      black: '',
      white: '',
      colorStatus: '未详',
      komi: '',
      moves: '',
      winner,
      loser,
      result: winner ? `${winner}胜` : '',
      p1,
      p2,
    }
    stageSeriesMap.get(stageName).push({
      stage: stageName,
      p1,
      p2,
      s1: winner === p1 ? 1 : 0,
      s2: winner === p2 ? 1 : 0,
      winner,
      loser,
      isSeries: false,
      scoreText: '',
      games: [gameObj],
    })
  }

  const activeRounds = rounds.filter((r) => (stageSeriesMap.get(r) || []).length > 0)
  const tree = buildKnockoutTree(stageSeriesMap, activeRounds)
  if (!tree) return null
  return pruneLeadingByeRounds(tree)
}
