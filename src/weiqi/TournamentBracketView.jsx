import { useEffect, useMemo, useState } from 'react'
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Search, X } from 'lucide-react'
import {
  buildEditionBracketModel,
  buildQualifyingZoneModel,
  buildSupplementGroupTree,
  extractEditionNum,
  extractStartYear,
  getMatchPlayers,
  sliceBracketTree,
} from './bracketUtils'

const LEVEL_TABS = ['一类世界大赛', '世界女子大赛', '二类世界赛']

function formatResult(res) {
  if (!res) return '—'
  if (res === 'Void') return '无胜负（四劫循环）'
  return res
}

function truncName(name, maxLen) {
  if (!name) return ''
  return name.length > maxLen ? name.slice(0, maxLen) + '…' : name
}

function MatchBoxSvg({
  node,
  x,
  y,
  boxW,
  boxH,
  fontSize,
  maxChars,
  isFinal,
  activePlayer,
  selectedMatch,
  onSelectPlayer,
  onSelectMatch,
}) {
  const isSelected =
    selectedMatch &&
    selectedMatch.stage === node.stage &&
    selectedMatch.p1 === node.p1 &&
    selectedMatch.p2 === node.p2

  if (node.isBye) {
    const isAct = activePlayer && node.p1 === activePlayer
    const bh = Math.min(26, boxH - 8)
    const by = y + (boxH - bh) / 2
    return (
      <g
        style={{ cursor: 'pointer' }}
        onClick={() => onSelectPlayer(isAct ? '' : node.p1)}
      >
        <rect
          x={x}
          y={by}
          width={boxW}
          height={bh}
          fill={isAct ? '#efe5d4' : 'transparent'}
          stroke={isAct ? '#b83324' : '#d4c9b6'}
          strokeDasharray="3 2"
          strokeWidth="1"
        />
        <text
          x={x + 6}
          y={by + bh / 2 + 4}
          fontSize={fontSize}
          fill={isAct ? '#b83324' : '#5c554b'}
          fontWeight={isAct ? 700 : 500}
        >
          {truncName(node.p1, maxChars)}
        </text>
        <text
          x={x + boxW - 5}
          y={by + bh / 2 + 3.5}
          textAnchor="end"
          fontSize={fontSize - 1.5}
          fill="#8c8273"
          fontFamily="var(--font-mono)"
        >
          轮空
        </text>
      </g>
    )
  }

  const p1Win = node.winner === node.p1
  const p2Win = node.winner === node.p2
  const p1Act = activePlayer && node.p1 === activePlayer
  const p2Act = activePlayer && node.p2 === activePlayer
  const hasAct = p1Act || p2Act

  const borderColor = isSelected ? '#191714' : hasAct ? '#b83324' : isFinal ? '#8c6239' : '#c6bca8'
  const borderW = isSelected || hasAct ? 1.8 : isFinal ? 1.5 : 1
  const halfH = boxH / 2
  const textOffset = halfH / 2 + fontSize * 0.35

  return (
    <g style={{ cursor: 'pointer' }} onClick={() => onSelectMatch(node)}>
      <rect
        x={x}
        y={y}
        width={boxW}
        height={boxH}
        fill={isFinal ? '#faf6ee' : '#f8f4ec'}
        stroke={borderColor}
        strokeWidth={borderW}
      />
      <rect
        x={x + 0.5}
        y={y + 0.5}
        width={boxW - 1}
        height={halfH - 0.5}
        fill={p1Act ? '#f3e3cf' : 'transparent'}
        onClick={(e) => {
          e.stopPropagation()
          onSelectMatch(node)
          onSelectPlayer(p1Act ? '' : node.p1)
        }}
      />
      <line x1={x} x2={x + boxW} y1={y + halfH} y2={y + halfH} stroke="#ddd4c4" strokeWidth="0.9" />
      <rect
        x={x + 0.5}
        y={y + halfH}
        width={boxW - 1}
        height={halfH - 0.5}
        fill={p2Act ? '#f3e3cf' : 'transparent'}
        onClick={(e) => {
          e.stopPropagation()
          onSelectMatch(node)
          onSelectPlayer(p2Act ? '' : node.p2)
        }}
      />

      <text
        x={x + 6}
        y={y + textOffset}
        fontSize={fontSize}
        fontWeight={p1Win || p1Act ? 700 : 400}
        fill={p1Act ? '#b83324' : p1Win ? '#191714' : '#787166'}
        style={{ pointerEvents: 'none' }}
      >
        {truncName(node.p1, maxChars)}
      </text>
      <text
        x={x + boxW - 5}
        y={y + textOffset}
        textAnchor="end"
        fontSize={fontSize - 1}
        fontFamily="var(--font-mono)"
        fontWeight={p1Win ? 700 : 400}
        fill={p1Win ? (isFinal ? '#b83324' : '#8c6239') : '#9c9282'}
        style={{ pointerEvents: 'none' }}
      >
        {node.isSeries ? node.s1 : p1Win ? (isFinal ? '冠' : '胜') : ''}
      </text>

      <text
        x={x + 6}
        y={y + halfH + textOffset}
        fontSize={fontSize}
        fontWeight={p2Win || p2Act ? 700 : 400}
        fill={p2Act ? '#b83324' : p2Win ? '#191714' : '#787166'}
        style={{ pointerEvents: 'none' }}
      >
        {truncName(node.p2, maxChars)}
      </text>
      <text
        x={x + boxW - 5}
        y={y + halfH + textOffset}
        textAnchor="end"
        fontSize={fontSize - 1}
        fontFamily="var(--font-mono)"
        fontWeight={p2Win ? 700 : 400}
        fill={p2Win ? (isFinal ? '#b83324' : '#8c6239') : '#9c9282'}
        style={{ pointerEvents: 'none' }}
      >
        {node.isSeries ? node.s2 : p2Win ? (isFinal ? '冠' : '胜') : ''}
      </text>
    </g>
  )
}

// Symmetrical Mirrored Knockout Bracket SVG:
// Upper half converges Left -> Center Final <- Right Lower half
// Fits an entire 32-player or 16-player World Championship into ONE single screen!
function MirroredBracketSvg({
  tree,
  activePlayer,
  onSelectPlayer,
  selectedMatch,
  onSelectMatch,
  title,
}) {
  if (!tree || !tree.root) return null
  const { root, roundKeys } = tree
  const depth = roundKeys.length // e.g. 5 for 32强..决赛, 4 for 16强..决赛, 6 for 64强..决赛
  const sideCols = depth - 1 // columns on each side
  const totalCols = sideCols * 2 + 1
  const leavesPerSide = Math.pow(2, Math.max(0, sideCols - 1))

  // Adaptive compact dimensions so 32-player (9 cols) & 16-player (7 cols) fit 1120px width & 1 screen height
  const is64 = depth >= 6
  const is32 = depth === 5
  const boxW = is64 ? 102 : is32 ? 110 : depth === 4 ? 136 : 164
  const boxH = is64 ? 36 : is32 ? 40 : 44
  const colGap = is64 ? 11 : is32 ? 14 : 20
  const rowPitch = is64 ? 42 : is32 ? 48 : 56
  const fontSize = is64 ? 10.5 : is32 ? 11 : 12
  const maxChars = is64 ? 5 : is32 ? 5 : 6
  const padX = 8
  const padTop = 32
  const padBottom = 14

  const totalW = padX * 2 + totalCols * boxW + (totalCols - 1) * colGap
  const totalH = padTop + Math.max(leavesPerSide, 2) * rowPitch + padBottom
  const colX = (c) => padX + c * (boxW + colGap)

  const headerLabels = [
    ...roundKeys.slice(0, sideCols),
    roundKeys[depth - 1],
    ...roundKeys.slice(0, sideCols).reverse(),
  ]

  const nodes = []
  const connectors = []

  // Center Final node
  const finalCol = sideCols
  const finalCy = padTop + (leavesPerSide * rowPitch) / 2
  const finalX = colX(finalCol)
  const finalY = finalCy - boxH / 2
  nodes.push({ node: root, x: finalX, y: finalY, cy: finalCy, isFinal: true })

  function layoutSide(node, side, colIdx, slotStart, slotSpan) {
    if (!node) return null
    const centerSlot = slotStart + slotSpan / 2
    const x = colX(colIdx)
    const cy = padTop + centerSlot * rowPitch
    const y = cy - boxH / 2
    const pos = { node, x, y, cy, isFinal: false }
    nodes.push(pos)

    const nextCol = side === 'left' ? colIdx - 1 : colIdx + 1
    const hasMore = side === 'left' ? colIdx > 0 : colIdx < totalCols - 1
    if (hasMore && node.children && node.children.length > 0) {
      const half = slotSpan / 2
      node.children.forEach((child, idx) => {
        if (!child) return
        const cPos = layoutSide(child, side, nextCol, slotStart + idx * half, half)
        if (cPos) {
          const highlight =
            activePlayer &&
            (child.winner === activePlayer || child.p1 === activePlayer || child.p2 === activePlayer) &&
            (node.p1 === activePlayer || node.p2 === activePlayer)
          if (side === 'left') {
            connectors.push({
              x1: cPos.x + boxW,
              y1: cPos.cy,
              x2: x,
              y2: cy,
              midX: cPos.x + boxW + colGap / 2,
              highlight,
            })
          } else {
            connectors.push({
              x1: cPos.x,
              y1: cPos.cy,
              x2: x + boxW,
              y2: cy,
              midX: x + boxW + colGap / 2,
              highlight,
            })
          }
        }
      })
    }
    return pos
  }

  // Left branch = root.children[0] (upper half)
  if (root.children?.[0]) {
    const lPos = layoutSide(root.children[0], 'left', finalCol - 1, 0, leavesPerSide)
    if (lPos) {
      const hl =
        activePlayer &&
        (root.children[0].winner === activePlayer ||
          root.children[0].p1 === activePlayer ||
          root.children[0].p2 === activePlayer) &&
        (root.p1 === activePlayer || root.p2 === activePlayer)
      connectors.push({
        x1: lPos.x + boxW,
        y1: lPos.cy,
        x2: finalX,
        y2: finalCy,
        midX: lPos.x + boxW + colGap / 2,
        highlight: hl,
      })
    }
  }

  // Right branch = root.children[1] (lower half)
  if (root.children?.[1]) {
    const rPos = layoutSide(root.children[1], 'right', finalCol + 1, 0, leavesPerSide)
    if (rPos) {
      const hl =
        activePlayer &&
        (root.children[1].winner === activePlayer ||
          root.children[1].p1 === activePlayer ||
          root.children[1].p2 === activePlayer) &&
        (root.p1 === activePlayer || root.p2 === activePlayer)
      connectors.push({
        x1: rPos.x,
        y1: rPos.cy,
        x2: finalX + boxW,
        y2: finalCy,
        midX: finalX + boxW + colGap / 2,
        highlight: hl,
      })
    }
  }

  return (
    <div style={{ marginBottom: 20 }}>
      {title && (
        <div
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: 15,
            fontWeight: 700,
            marginBottom: 6,
            color: 'var(--ink)',
          }}
        >
          {title}
        </div>
      )}
      <div className="bracket-scroll">
        <svg
          viewBox={`0 0 ${totalW} ${totalH}`}
          role="img"
          aria-label={title || '对称淘汰赛对阵图'}
          style={{
            display: 'block',
            width: is64 ? totalW : '100%',
            minWidth: is64 ? totalW : Math.min(totalW, 920),
            height: 'auto',
          }}
        >
          {headerLabels.map((lbl, i) => {
            const hx = colX(i)
            const isCenter = i === finalCol
            return (
              <g key={`${lbl}-${i}`}>
                <text
                  x={hx + boxW / 2}
                  y={15}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="700"
                  fill={isCenter ? '#8c6239' : '#5c554b'}
                  fontFamily="var(--font-mono)"
                >
                  {lbl.replace('战', '')}
                </text>
                <line
                  x1={hx}
                  x2={hx + boxW}
                  y1={22}
                  y2={22}
                  stroke={isCenter ? '#8c6239' : '#191714'}
                  strokeWidth={isCenter ? 2 : 1.3}
                />
              </g>
            )
          })}

          {connectors.map((c, idx) => (
            <path
              key={idx}
              d={`M${c.x1},${c.y1} H${c.midX} V${c.y2} H${c.x2}`}
              fill="none"
              stroke={c.highlight ? '#b83324' : '#c6bca8'}
              strokeWidth={c.highlight ? 2.2 : 1.05}
            />
          ))}

          {nodes.map((item, idx) => (
            <MatchBoxSvg
              key={idx}
              node={item.node}
              x={item.x}
              y={item.y}
              boxW={boxW}
              boxH={boxH}
              fontSize={fontSize}
              maxChars={maxChars}
              isFinal={item.isFinal}
              activePlayer={activePlayer}
              selectedMatch={selectedMatch}
              onSelectPlayer={onSelectPlayer}
              onSelectMatch={onSelectMatch}
            />
          ))}

          {/* Champion caption under Final box */}
          {root.winner && (
            <text
              x={finalX + boxW / 2}
              y={finalY + boxH + 16}
              textAnchor="middle"
              fontSize="11"
              fontWeight="700"
              fill="#8c6239"
              fontFamily="var(--font-mono)"
            >
              冠军：{root.winner}
              {root.isSeries ? ` (${root.scoreText})` : ''}
            </text>
          )}
        </svg>
      </div>
    </div>
  )
}

// Standard Left-to-Right Knockout Bracket SVG (used for single-half 64->4 slices or 2-col trees)
function LinearBracketSvg({
  tree,
  activePlayer,
  onSelectPlayer,
  selectedMatch,
  onSelectMatch,
  title,
}) {
  if (!tree || !tree.root) return null
  const { root, roundKeys } = tree
  const numCols = roundKeys.length
  const leafCount = Math.pow(2, numCols - 1)
  const boxW = numCols >= 5 ? 168 : 196
  const boxH = numCols >= 5 ? 38 : 44
  const colGap = 28
  const rowPitch = numCols >= 5 ? 44 : 56
  const padX = 12
  const padTop = 32
  const padBottom = 14

  const totalW = padX * 2 + numCols * boxW + (numCols - 1) * colGap
  const totalH = padTop + leafCount * rowPitch + padBottom

  const nodes = []
  const connectors = []

  function layout(node, colIdx, slotStart, slotSpan) {
    if (!node) return null
    const centerSlot = slotStart + slotSpan / 2
    const x = padX + colIdx * (boxW + colGap)
    const cy = padTop + centerSlot * rowPitch
    const y = cy - boxH / 2
    const positioned = { node, x, y, cy, isFinal: colIdx === numCols - 1 }
    nodes.push(positioned)

    if (colIdx > 0 && node.children && node.children.length > 0) {
      const half = slotSpan / 2
      node.children.forEach((child, idx) => {
        if (!child) return
        const childPos = layout(child, colIdx - 1, slotStart + idx * half, half)
        if (childPos) {
          const highlight =
            activePlayer &&
            (child.winner === activePlayer || child.p1 === activePlayer || child.p2 === activePlayer) &&
            (node.p1 === activePlayer || node.p2 === activePlayer)
          connectors.push({
            x1: childPos.x + boxW,
            y1: childPos.cy,
            x2: x,
            y2: cy,
            midX: childPos.x + boxW + colGap / 2,
            highlight,
          })
        }
      })
    }
    return positioned
  }

  layout(root, numCols - 1, 0, leafCount)

  return (
    <div style={{ marginBottom: 20 }}>
      {title && (
        <div style={{ fontFamily: 'var(--font-display)', fontSize: 15, fontWeight: 700, marginBottom: 6 }}>
          {title}
        </div>
      )}
      <div className="bracket-scroll">
        <svg
          viewBox={`0 0 ${totalW} ${totalH}`}
          role="img"
          aria-label={title || '淘汰赛对阵图'}
          style={{ display: 'block', width: '100%', maxWidth: totalW, minWidth: Math.min(totalW, 760), height: 'auto' }}
        >
          {roundKeys.map((rk, i) => {
            const hx = padX + i * (boxW + colGap)
            return (
              <g key={rk}>
                <text
                  x={hx + boxW / 2}
                  y={15}
                  textAnchor="middle"
                  fontSize="11.5"
                  fontWeight="700"
                  fill="#5c554b"
                  fontFamily="var(--font-mono)"
                >
                  {rk}
                </text>
                <line x1={hx} x2={hx + boxW} y1={22} y2={22} stroke="#191714" strokeWidth="1.4" />
              </g>
            )
          })}

          {connectors.map((c, idx) => (
            <path
              key={idx}
              d={`M${c.x1},${c.y1} H${c.midX} V${c.y2} H${c.x2}`}
              fill="none"
              stroke={c.highlight ? '#b83324' : '#c6bca8'}
              strokeWidth={c.highlight ? 2.2 : 1.05}
            />
          ))}

          {nodes.map((item, idx) => (
            <MatchBoxSvg
              key={idx}
              node={item.node}
              x={item.x}
              y={item.y}
              boxW={boxW}
              boxH={boxH}
              fontSize={11.5}
              maxChars={7}
              isFinal={item.isFinal}
              activePlayer={activePlayer}
              selectedMatch={selectedMatch}
              onSelectPlayer={onSelectPlayer}
              onSelectMatch={onSelectMatch}
            />
          ))}
        </svg>
      </div>
    </div>
  )
}

// Smart router: uses Symmetrical Mirrored SVG for full brackets (>= 3 rounds with 2 branches),
// and Linear SVG for single-half slices or 2-column trees.
function SmartBracketSvg(props) {
  const { tree, forceLinear } = props
  if (!tree || !tree.root) return null
  const canMirror = !forceLinear && tree.roundKeys.length >= 3 && tree.root.children?.length === 2
  return canMirror ? <MirroredBracketSvg {...props} /> : <LinearBracketSvg {...props} />
}

// Three-player revival diagram (CCTV贺岁杯、世界围棋名人争霸战)
function ThreeRevivalSvg({ model, selectedMatch, onSelectMatch }) {
  const { r1, r2, fin } = model
  const cards = [
    { label: '第1轮（胜者直入决赛）', m: r1, x: 20 },
    { label: '第2轮（败者复活赛）', m: r2, x: 340 },
    { label: '决赛', m: fin, x: 660 },
  ]
  return (
    <div className="bracket-scroll" style={{ marginBottom: 20 }}>
      <svg viewBox="0 0 960 148" style={{ display: 'block', width: '100%', maxWidth: 960, height: 'auto' }}>
        <path d="M290,62 H340" stroke="#8c6239" strokeWidth="1.4" fill="none" />
        <path d="M610,62 H660" stroke="#8c6239" strokeWidth="1.4" fill="none" />
        <path d="M155,104 V130 H795 V104" stroke="#c6bca8" strokeWidth="1.2" strokeDasharray="4 3" fill="none" />
        <text x="475" y="124" textAnchor="middle" fontSize="11" fill="#5c554b" fontFamily="var(--font-mono)">
          第1轮胜者直通决赛
        </text>
        {cards.map((c) => {
          if (!c.m) return null
          const [p1, p2] = getMatchPlayers(c.m)
          const p1Win = c.m.winner === p1
          const p2Win = c.m.winner === p2
          const isSel = selectedMatch && selectedMatch.games?.[0]?.id === c.m.id
          return (
            <g
              key={c.label}
              style={{ cursor: 'pointer' }}
              onClick={() =>
                onSelectMatch({
                  stage: c.m.round,
                  p1,
                  p2,
                  s1: p1Win ? 1 : 0,
                  s2: p2Win ? 1 : 0,
                  winner: c.m.winner,
                  games: [c.m],
                  isSeries: false,
                })
              }
            >
              <text x={c.x} y={20} fontSize="11.5" fontWeight="700" fill="#5c554b" fontFamily="var(--font-mono)">
                {c.label}
              </text>
              <rect
                x={c.x}
                y={30}
                width={270}
                height={70}
                fill="#f8f4ec"
                stroke={isSel ? '#191714' : '#c6bca8'}
                strokeWidth={isSel ? 1.8 : 1.1}
              />
              <line x1={c.x} x2={c.x + 270} y1={65} y2={65} stroke="#ddd4c4" strokeWidth="1" />
              <text x={c.x + 12} y={52} fontSize="13.5" fontWeight={p1Win ? 700 : 400} fill={p1Win ? '#191714' : '#787166'}>
                {p1}
              </text>
              <text x={c.x + 258} y={52} textAnchor="end" fontSize="11.5" fontFamily="var(--font-mono)" fill="#8c6239" fontWeight={700}>
                {p1Win ? '胜' : ''}
              </text>
              <text x={c.x + 12} y={87} fontSize="13.5" fontWeight={p2Win ? 700 : 400} fill={p2Win ? '#191714' : '#787166'}>
                {p2}
              </text>
              <text x={c.x + 258} y={87} textAnchor="end" fontSize="11.5" fontFamily="var(--font-mono)" fill="#8c6239" fontWeight={700}>
                {p2Win ? '胜' : ''}
              </text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}

export default function TournamentBracketView({
  matches,
  editions,
  tournamentInfo,
  selectedKey,
  onSelectKey,
  onJumpToPlayer,
}) {
  const [sliceMode, setSliceMode] = useState('r32')
  const [activePlayer, setActivePlayer] = useState('')
  const [selectedMatch, setSelectedMatch] = useState(null)
  const [showInfo, setShowInfo] = useState(false)
  const [stageMode, setStageMode] = useState('main') // main | qual
  const [selectedQualZone, setSelectedQualZone] = useState('')
  const [selectedQualGroupIdx, setSelectedQualGroupIdx] = useState(0) // 0 = all groups, 1..N = single group
  const [qualSupplement, setQualSupplement] = useState(null)
  const [suppCategory, setSuppCategory] = useState('全部')
  const [suppSearch, setSuppSearch] = useState('')
  const [suppSelectedIdx, setSuppSelectedIdx] = useState(0)

  // Lazily load comprehensive qualifying brackets supplement (43 KB gzipped) when entering qual tab
  useEffect(() => {
    if (qualSupplement !== null) return
    let alive = true
    const url = import.meta.env.DEV
      ? '/data/go_qualifiers_supplement_2010_2020.json'
      : new URL('../data/go_qualifiers_supplement_2010_2020.json', import.meta.url).href
    fetch(url)
      .then((r) => (r.ok ? r.json() : {}))
      .then((json) => {
        if (alive) setQualSupplement(json || {})
      })
      .catch(() => {
        if (alive) setQualSupplement({})
      })
    return () => {
      alive = false
    }
  }, [qualSupplement])

  // Index all available main-draw bracket editions grouped by level -> tournament -> editions
  const catalog = useMemo(() => {
    const map = new Map()
    for (const m of matches) {
      if (m.isQual === 1) continue
      if (!LEVEL_TABS.includes(m.level)) continue
      const key = `${m.level}||${m.tournament}||${m.edition}`
      if (!map.has(key)) {
        map.set(key, {
          key,
          level: m.level,
          tournament: m.tournament,
          edition: m.edition,
          year: m.year,
          startYear: extractStartYear(m.year),
          edNum: extractEditionNum(m.edition),
          mainCount: 0,
        })
      }
      map.get(key).mainCount += 1
    }
    return Array.from(map.values()).sort(
      (a, b) => b.startYear - a.startYear || b.edNum - a.edNum || a.tournament.localeCompare(b.tournament, 'zh-CN')
    )
  }, [matches])

  const activeEdition = useMemo(() => {
    if (selectedKey) {
      const found = catalog.find((c) => c.key === selectedKey)
      if (found) return found
    }
    return catalog.find((c) => c.level === '一类世界大赛' && c.mainCount >= 30) || catalog[0] || null
  }, [catalog, selectedKey])

  const activeLevel = activeEdition?.level || '一类世界大赛'
  const activeTournament = activeEdition?.tournament || ''

  const tournamentsInLevel = useMemo(() => {
    const counts = new Map()
    for (const c of catalog) {
      if (c.level !== activeLevel) continue
      counts.set(c.tournament, (counts.get(c.tournament) || 0) + 1)
    }
    return Array.from(counts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'zh-CN'))
  }, [catalog, activeLevel])

  const editionsInTournament = useMemo(() => {
    return catalog
      .filter((c) => c.level === activeLevel && c.tournament === activeTournament)
      .sort((a, b) => b.edNum - a.edNum || b.startYear - a.startYear)
  }, [catalog, activeLevel, activeTournament])

  const currentEdIdx = editionsInTournament.findIndex((e) => e.key === activeEdition?.key)
  // Editions are sorted newest -> oldest, so index + 1 is older (上一届), index - 1 is newer (下一届)
  const prevEdition = currentEdIdx >= 0 && currentEdIdx < editionsInTournament.length - 1 ? editionsInTournament[currentEdIdx + 1] : null
  const nextEdition = currentEdIdx > 0 ? editionsInTournament[currentEdIdx - 1] : null

  const { mainMatches, qualMatches, editionSummary } = useMemo(() => {
    if (!activeEdition) return { mainMatches: [], qualMatches: [], editionSummary: null }
    const main = []
    const qual = []
    for (const m of matches) {
      if (
        m.tournament === activeEdition.tournament &&
        m.edition === activeEdition.edition &&
        m.level === activeEdition.level
      ) {
        if (m.isQual === 1) qual.push(m)
        else main.push(m)
      }
    }
    const edRow = editions.find(
      (e) =>
        (e.tournament === activeEdition.tournament || e.tournament.startsWith(activeEdition.tournament)) &&
        e.edition === activeEdition.edition
    )
    return { mainMatches: main, qualMatches: qual, editionSummary: edRow || null }
  }, [matches, editions, activeEdition])

  const bracketModel = useMemo(() => buildEditionBracketModel(mainMatches), [mainMatches])

  const has64 =
    bracketModel.mode === 'standard_ko' &&
    bracketModel.tree &&
    bracketModel.tree.roundKeys.includes('64强战')

  const displayedTree = useMemo(() => {
    if (bracketModel.mode !== 'standard_ko' || !bracketModel.tree) return null
    if (!has64) return bracketModel.tree
    return sliceBracketTree(bracketModel.tree, sliceMode)
  }, [bracketModel, has64, sliceMode])

  const info = activeEdition ? tournamentInfo?.[activeEdition.tournament] : null
  const editionWildcard = activeEdition && info?.wildcards ? info.wildcards[activeEdition.edition] || '' : ''
  const editionSupp =
    activeEdition && qualSupplement
      ? qualSupplement[`${activeEdition.tournament}||${activeEdition.edition}`] || null
      : null

  // Group qualifying matches by zone (core DB zones + optional comprehensive qualifying supplement)
  const qualZones = useMemo(() => {
    const map = new Map()
    for (const g of qualMatches) {
      const z = g.qualZone || '综合预选'
      if (!map.has(z)) map.set(z, [])
      map.get(z).push(g)
    }
    const list = Array.from(map.entries())
      .map(([zone, games]) => ({ type: 'core', zone, games }))
      .sort((a, b) => b.games.length - a.games.length || a.zone.localeCompare(b.zone, 'zh-CN'))

    if (editionSupp) {
      if (Array.isArray(editionSupp.groups) && editionSupp.groups.length > 0) {
        const matchCnt = editionSupp.groups.reduce((acc, g) => acc + (g.matches?.length || 0), 0)
        list.unshift({
          type: 'supp_groups',
          zone: editionSupp.zoneName || `综合预选赛（${editionSupp.groups.length}组）`,
          groups: editionSupp.groups,
          matchCount: matchCnt,
        })
      } else if (Array.isArray(editionSupp.roster) && editionSupp.roster.length > 0) {
        const pCnt = editionSupp.roster.reduce((acc, r) => acc + (r.players?.length || 0), 0)
        list.push({
          type: 'supp_roster',
          zone: editionSupp.zoneName || '预选出线名单',
          roster: editionSupp.roster,
          playerCount: pCnt,
        })
      }
    }
    return list
  }, [qualMatches, editionSupp])

  const activeQualZoneObj = useMemo(() => {
    if (!qualZones.length) return null
    if (selectedQualZone) {
      const found = qualZones.find((z) => z.zone === selectedQualZone)
      if (found) return found
    }
    return qualZones[0]
  }, [qualZones, selectedQualZone])

  const qualBracketModel = useMemo(() => {
    if (!activeQualZoneObj || activeQualZoneObj.type !== 'core') return { mode: 'empty', games: [] }
    return buildQualifyingZoneModel(activeQualZoneObj.games)
  }, [activeQualZoneObj])

  // Filtered comprehensive supplement groups
  const suppFilteredGroups = useMemo(() => {
    if (!activeQualZoneObj || activeQualZoneObj.type !== 'supp_groups') return []
    const q = suppSearch.trim().toLowerCase()
    return activeQualZoneObj.groups.filter((g) => {
      if (suppCategory !== '全部' && g.category !== suppCategory) return false
      if (!q) return true
      if (g.label.toLowerCase().includes(q) || g.qualifier.toLowerCase().includes(q)) return true
      return g.matches.some((m) => String(m[1]).toLowerCase().includes(q) || String(m[2]).toLowerCase().includes(q))
    })
  }, [activeQualZoneObj, suppCategory, suppSearch])

  const activeSuppGroup = suppFilteredGroups[suppSelectedIdx] || suppFilteredGroups[0] || null
  const activeSuppTree = useMemo(() => {
    if (!activeSuppGroup) return null
    return buildSupplementGroupTree(activeSuppGroup)
  }, [activeSuppGroup])

  const totalQualBadgeCount = useMemo(() => {
    let n = qualMatches.length
    if (editionSupp?.groups) {
      n += editionSupp.groups.reduce((acc, g) => acc + (g.matches?.length || 0), 0)
    }
    return n
  }, [qualMatches, editionSupp])

  const handleSelectEdition = (key) => {
    onSelectKey(key)
    setActivePlayer('')
    setSelectedMatch(null)
    setStageMode('main')
    setSelectedQualZone('')
    setSelectedQualGroupIdx(0)
    setSuppCategory('全部')
    setSuppSearch('')
    setSuppSelectedIdx(0)
  }

  const handleSelectLevel = (lvl) => {
    const first = catalog.find((c) => c.level === lvl)
    if (first) handleSelectEdition(first.key)
  }

  const handleSelectTournament = (tName) => {
    const first = catalog.find((c) => c.level === activeLevel && c.tournament === tName)
    if (first) handleSelectEdition(first.key)
  }

  if (!activeEdition) return null

  return (
    <div>
      {/* 1. Sticky Single-Row Control Bar — always reachable without scrolling back to top */}
      <div className="bracket-sticky-bar">
        <div className="bracket-sticky-controls">
          <select
            className="bracket-select"
            value={activeLevel}
            onChange={(e) => handleSelectLevel(e.target.value)}
            aria-label="选择赛事级别"
          >
            {LEVEL_TABS.map((lvl) => (
              <option key={lvl} value={lvl}>
                {lvl}（{catalog.filter((c) => c.level === lvl).length}届）
              </option>
            ))}
          </select>

          <select
            className="bracket-select bracket-select--strong"
            value={activeTournament}
            onChange={(e) => handleSelectTournament(e.target.value)}
            aria-label="选择赛事"
          >
            {tournamentsInLevel.map((t) => (
              <option key={t.name} value={t.name}>
                {t.name}（{t.count}届）
              </option>
            ))}
          </select>

          <select
            className="bracket-select"
            value={activeEdition.key}
            onChange={(e) => handleSelectEdition(e.target.value)}
            aria-label="选择届次"
          >
            {editionsInTournament.map((ed) => (
              <option key={ed.key} value={ed.key}>
                {ed.edition}（{ed.year}）
              </option>
            ))}
          </select>

          <div className="bracket-stepper">
            <button
              className="tool-copy-btn"
              disabled={!prevEdition}
              onClick={() => prevEdition && handleSelectEdition(prevEdition.key)}
              title={prevEdition ? `切至${prevEdition.edition}（${prevEdition.year}）` : '已是收录最早一届'}
              style={{ opacity: prevEdition ? 1 : 0.35 }}
            >
              <ChevronLeft size={13} /> 上一届
            </button>
            <button
              className="tool-copy-btn"
              disabled={!nextEdition}
              onClick={() => nextEdition && handleSelectEdition(nextEdition.key)}
              title={nextEdition ? `切至${nextEdition.edition}（${nextEdition.year}）` : '已是收录最新一届'}
              style={{ opacity: nextEdition ? 1 : 0.35 }}
            >
              下一届 <ChevronRight size={13} />
            </button>
          </div>
        </div>

        <div className="bracket-sticky-right">
          <div className="tab-group" style={{ gap: '2px 10px' }}>
            <button
              className={`tab-btn ${stageMode === 'main' ? 'active' : ''}`}
              onClick={() => {
                setStageMode('main')
                setSelectedMatch(null)
              }}
              style={{ fontSize: 12.5 }}
            >
              本赛（{mainMatches.length}局）
            </button>
            <button
              className={`tab-btn ${stageMode === 'qual' ? 'active' : ''}`}
              onClick={() => {
                setStageMode('qual')
                setSelectedMatch(null)
              }}
              style={{ fontSize: 12.5 }}
            >
              预选与外卡{totalQualBadgeCount > 0 ? `（${totalQualBadgeCount}局）` : editionSupp?.roster ? '（含出线名单）' : ''}
            </button>
          </div>

          {stageMode === 'main' && has64 && (
            <div className="tab-group" style={{ gap: '2px 8px' }}>
              {[
                { id: 'r32', label: '32强' },
                { id: 'r16', label: '16强' },
                { id: 'upper', label: '上半区' },
                { id: 'lower', label: '下半区' },
                { id: 'full', label: '64强' },
              ].map((m) => (
                <button
                  key={m.id}
                  className={`tab-btn ${sliceMode === m.id ? 'active' : ''}`}
                  onClick={() => setSliceMode(m.id)}
                  style={{ fontSize: 12 }}
                >
                  {m.label}
                </button>
              ))}
            </div>
          )}

          {info && (info.founded || info.rules || info.format || info.prize) && (
            <button
              className="tool-copy-btn"
              onClick={() => setShowInfo((v) => !v)}
              aria-expanded={showInfo}
            >
              赛制简介 {showInfo ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
            </button>
          )}
        </div>
      </div>

      {/* 2. Compact One-Line Headline (zero vertical bloat) */}
      <div className="bracket-compact-head">
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', gap: '4px 14px' }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 20, margin: 0 }}>
            {activeEdition.tournament} {activeEdition.edition}（{activeEdition.year}）
          </h2>
          {editionSummary && (
            <span style={{ fontSize: 13, color: 'var(--muted)' }}>
              冠军 <strong style={{ color: 'var(--ink)' }}>{editionSummary.champion}</strong>
              {editionSummary.score ? `（${editionSummary.score}）` : ''}
              {' · '}亚军 {editionSummary.runnerUp || '—'}
              {editionWildcard ? ` · 外卡：${editionWildcard}` : ''}
            </span>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 12, fontFamily: 'var(--font-mono)', color: 'var(--muted)' }}>
          {activePlayer ? (
            <>
              <span>
                路径高亮：<strong style={{ color: '#b83324' }}>{activePlayer}</strong>
              </span>
              {onJumpToPlayer && (
                <button className="tool-copy-btn" onClick={() => onJumpToPlayer(activePlayer)}>
                  战绩/H2H →
                </button>
              )}
              <button className="tool-copy-btn" onClick={() => setActivePlayer('')}>
                <X size={11} /> 清除
              </button>
            </>
          ) : (
            <span>点击棋手高亮晋级线 · 点击对阵框看单局明细</span>
          )}
        </div>
      </div>

      {/* Collapsible Tournament Factual Meta (collapsed by default so bracket starts immediately!) */}
      {showInfo && info && (
        <div className="bracket-meta-grid">
          {info.founded && (
            <div>
              <span className="bracket-meta-k">创办与沿革</span>
              <span className="bracket-meta-v">{info.founded}</span>
            </div>
          )}
          {info.rules && (
            <div>
              <span className="bracket-meta-k">规则与贴目</span>
              <span className="bracket-meta-v">{info.rules}</span>
            </div>
          )}
          {info.format && (
            <div>
              <span className="bracket-meta-k">赛制说明</span>
              <span className="bracket-meta-v">{info.format}</span>
            </div>
          )}
          {info.prize && (
            <div>
              <span className="bracket-meta-k">奖金规模</span>
              <span className="bracket-meta-v">{info.prize}</span>
            </div>
          )}
          {info.qualRules && (
            <div style={{ gridColumn: '1 / -1' }}>
              <span className="bracket-meta-k">预选机制与名额</span>
              <span className="bracket-meta-v">{info.qualRules}</span>
            </div>
          )}
        </div>
      )}

      {/* 3. Instant Match Inspector — placed RIGHT ABOVE the bracket so clicking any box shows details immediately without scrolling */}
      {selectedMatch && selectedMatch.games?.length > 0 && (
        <div className="bracket-inspector-strip">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 8 }}>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 14.5, fontWeight: 700 }}>
              {selectedMatch.stage}：{selectedMatch.p1} vs {selectedMatch.p2}
              {selectedMatch.isSeries ? `（${selectedMatch.s1}-${selectedMatch.s2}）` : ''}
            </div>
            <button className="tool-copy-btn" onClick={() => setSelectedMatch(null)}>
              <X size={11} /> 收起
            </button>
          </div>
          <div className="table-scroll" style={{ marginBottom: 0 }}>
            <table className="editorial-table" style={{ fontSize: 12.5 }}>
              <thead>
                <tr>
                  <th>轮次</th>
                  <th>日期</th>
                  <th>执黑</th>
                  <th>执白</th>
                  <th>胜方</th>
                  <th>结果</th>
                  <th className="num">贴目</th>
                  <th className="num">手数</th>
                </tr>
              </thead>
              <tbody>
                {selectedMatch.games.map((g) => (
                  <tr key={g.id}>
                    <td>{g.round}</td>
                    <td style={{ fontFamily: 'var(--font-mono)', fontSize: 12 }}>{g.date || '—'}</td>
                    <td>
                      {g.black ? (
                        <>
                          <span className="stone-black" />
                          {g.black}
                        </>
                      ) : (
                        '执色未详'
                      )}
                    </td>
                    <td>
                      {g.white ? (
                        <>
                          <span className="stone-white" />
                          {g.white}
                        </>
                      ) : (
                        '执色未详'
                      )}
                    </td>
                    <td style={{ fontWeight: 700, color: 'var(--accent)' }}>{g.winner || '—'}</td>
                    <td>{formatResult(g.result)}</td>
                    <td className="num">{g.komi || '—'}</td>
                    <td className="num">{g.moves || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 4. Render MAIN DRAW or QUALIFYING View */}
      {stageMode === 'main' ? (
        <>
          {bracketModel.mode === 'standard_ko' && (
            <SmartBracketSvg
              tree={displayedTree}
              forceLinear={has64 && (sliceMode === 'upper' || sliceMode === 'lower')}
              activePlayer={activePlayer}
              onSelectPlayer={setActivePlayer}
              selectedMatch={selectedMatch}
              onSelectMatch={setSelectedMatch}
            />
          )}

          {bracketModel.mode === 'samsung_de' && (
            <div>
              <SmartBracketSvg
                tree={bracketModel.tree}
                activePlayer={activePlayer}
                onSelectPlayer={setActivePlayer}
                selectedMatch={selectedMatch}
                onSelectMatch={setSelectedMatch}
                title="16强单败淘汰至决赛对称对阵图"
              />

              <div className="section-bar" style={{ marginTop: 12, marginBottom: 14 }}>
                <h3>本赛32强双败淘汰小组赛（8组 / 共{bracketModel.deGameCount}局）</h3>
                <span className="section-bar-meta">每组4人双败淘汰，先获2胜晋级16强</span>
              </div>
              <div className="samsung-group-grid">
                {bracketModel.groups.map((grp) => (
                  <div key={grp.label} className="open-item" style={{ paddingTop: 10 }}>
                    <div className="open-item-head" style={{ marginBottom: 6 }}>
                      <span className="open-item-title">{grp.label}</span>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11.5, color: 'var(--accent)', fontWeight: 700 }}>
                        出线：{grp.qualifiers.join('、') || '—'}
                      </span>
                    </div>
                    <table className="editorial-table" style={{ fontSize: 12.5, borderTopWidth: 1, borderBottomWidth: 1 }}>
                      <tbody>
                        {grp.games.map((g) => {
                          const [a, b] = getMatchPlayers(g)
                          const stageShort = g.round.replace('本赛32强双败小组赛·', '')
                          return (
                            <tr
                              key={g.id}
                              style={{ cursor: 'pointer' }}
                              onClick={() =>
                                setSelectedMatch({
                                  stage: g.round,
                                  p1: a,
                                  p2: b,
                                  s1: g.winner === a ? 1 : 0,
                                  s2: g.winner === b ? 1 : 0,
                                  winner: g.winner,
                                  games: [g],
                                  isSeries: false,
                                })
                              }
                            >
                              <td style={{ padding: '5px 6px', fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--muted)', whiteSpace: 'nowrap' }}>
                                {stageShort}
                              </td>
                              <td style={{ padding: '5px 6px' }}>
                                <strong style={{ fontWeight: g.winner === a ? 700 : 400 }}>{a}</strong>
                                {' vs '}
                                <strong style={{ fontWeight: g.winner === b ? 700 : 400 }}>{b}</strong>
                              </td>
                              <td style={{ padding: '5px 6px', textAlign: 'right', fontFamily: 'var(--font-mono)', fontSize: 11.5, whiteSpace: 'nowrap' }}>
                                {g.winner ? `${g.winner}胜` : formatResult(g.result)}
                              </td>
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>
                  </div>
                ))}
              </div>
            </div>
          )}

          {bracketModel.mode === 'tianfu_ab' && (
            <div>
              <SmartBracketSvg
                tree={bracketModel.finalTree}
                forceLinear
                activePlayer={activePlayer}
                onSelectPlayer={setActivePlayer}
                selectedMatch={selectedMatch}
                onSelectMatch={setSelectedMatch}
                title="交叉半决赛与决赛三番棋"
              />
              <SmartBracketSvg
                tree={bracketModel.groupA}
                activePlayer={activePlayer}
                onSelectPlayer={setActivePlayer}
                selectedMatch={selectedMatch}
                onSelectMatch={setSelectedMatch}
                title="A组（16强至小组决赛）"
              />
              <SmartBracketSvg
                tree={bracketModel.groupB}
                activePlayer={activePlayer}
                onSelectPlayer={setActivePlayer}
                selectedMatch={selectedMatch}
                onSelectMatch={setSelectedMatch}
                title="B组（16强至小组决赛）"
              />
            </div>
          )}

          {bracketModel.mode === 'three_revival' && (
            <ThreeRevivalSvg
              model={bracketModel}
              selectedMatch={selectedMatch}
              onSelectMatch={setSelectedMatch}
            />
          )}

          {bracketModel.mode === 'round_robin' && (
            <div className="table-scroll" style={{ marginBottom: 24 }}>
              <table className="editorial-table">
                <thead>
                  <tr>
                    <th>棋手</th>
                    {bracketModel.players.map((p) => (
                      <th key={p} style={{ textAlign: 'center' }}>{p}</th>
                    ))}
                    <th className="num">总战绩</th>
                  </tr>
                </thead>
                <tbody>
                  {bracketModel.players.map((pRow) => (
                    <tr key={pRow}>
                      <td style={{ fontWeight: 700 }}>{pRow}</td>
                      {bracketModel.players.map((pCol) => {
                        if (pRow === pCol) {
                          return (
                            <td key={pCol} style={{ textAlign: 'center', color: 'var(--muted)' }}>
                              —
                            </td>
                          )
                        }
                        const cell = bracketModel.matrix.get(`${pRow}||${pCol}`)
                        return (
                          <td
                            key={pCol}
                            style={{
                              textAlign: 'center',
                              fontWeight: cell?.res === '胜' ? 700 : 400,
                              color: cell?.res === '胜' ? 'var(--accent)' : 'var(--muted)',
                            }}
                          >
                            {cell ? cell.res : '—'}
                          </td>
                        )
                      })}
                      <td className="num" style={{ fontWeight: 700 }}>
                        {bracketModel.wins.get(pRow) || 0}胜{bracketModel.losses.get(pRow) || 0}负
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {bracketModel.mode === 'series_only' && (
            <div className="top-rule-note" style={{ marginTop: 8 }}>
              <h3>{bracketModel.title}逐局明细</h3>
              <p style={{ marginBottom: 14 }}>
                本届核心逐局库仅收录决赛阶段番棋对局，早期淘汰轮次暂未纳入单局明细。
              </p>
              <div className="table-scroll" style={{ marginBottom: 0 }}>
                <table className="editorial-table">
                  <thead>
                    <tr>
                      <th>局次</th>
                      <th>日期</th>
                      <th>执黑</th>
                      <th>执白</th>
                      <th>胜方</th>
                      <th>结果</th>
                      <th className="num">手数</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bracketModel.games.map((g) => (
                      <tr key={g.id}>
                        <td>{g.round}</td>
                        <td style={{ fontFamily: 'var(--font-mono)', fontSize: 12.5 }}>{g.date || '—'}</td>
                        <td style={{ fontWeight: g.winner === g.black ? 700 : 400 }}>{g.black || '—'}</td>
                        <td style={{ fontWeight: g.winner === g.white ? 700 : 400 }}>{g.white || '—'}</td>
                        <td style={{ fontWeight: 700, color: 'var(--accent)' }}>{g.winner || '—'}</td>
                        <td>{formatResult(g.result)}</td>
                        <td className="num">{g.moves || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 5. Main Draw Full Match Table */}
          <div className="section-bar" style={{ marginTop: 12, marginBottom: 12 }}>
            <h3>本届本赛逐局明细（{mainMatches.length}局）</h3>
            <span className="section-bar-meta">按轮次与日期排列</span>
          </div>

          <div className="table-scroll">
            <table className="editorial-table">
              <thead>
                <tr>
                  <th>阶段轮次</th>
                  <th>日期</th>
                  <th>执黑</th>
                  <th>执白</th>
                  <th>胜方</th>
                  <th>结果</th>
                  <th className="num">手数</th>
                </tr>
              </thead>
              <tbody>
                {mainMatches.map((g) => (
                  <tr key={g.id}>
                    <td>{g.round}</td>
                    <td style={{ fontFamily: 'var(--font-mono)', fontSize: 12.5 }}>{g.date || '—'}</td>
                    <td style={{ fontWeight: g.winner && g.winner === g.black ? 700 : 400 }}>{g.black || '—'}</td>
                    <td style={{ fontWeight: g.winner && g.winner === g.white ? 700 : 400 }}>{g.white || '—'}</td>
                    <td style={{ fontWeight: 700, color: 'var(--accent)' }}>{g.winner || '—'}</td>
                    <td>{formatResult(g.result)}</td>
                    <td className="num">{g.moves || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        /* QUALIFYING VIEW: 1) Rules & Wildcards -> 2) Zone Bracket Diagrams -> 3) Detailed Qualifying Match Table */
        <div>
          <div className="bracket-meta-grid" style={{ marginTop: 4, marginBottom: 18 }}>
            <div>
              <span className="bracket-meta-k">预选赛制与名额分配</span>
              <span className="bracket-meta-v">
                {info?.qualRules || '本届赛事由各参赛协会按名额分配或内部选拔产生本赛名单。'}
              </span>
            </div>
            <div>
              <span className="bracket-meta-k">本届外卡情况（{activeEdition.edition}）</span>
              <span className="bracket-meta-v">
                {editionWildcard || '本届未单设公开外卡，或由主办方按常规协会配额直接确定种子名单。'}
              </span>
            </div>
          </div>

          {qualZones.length === 0 ? (() => {
            const participants = Array.from(
              new Set(
                mainMatches.flatMap((g) => getMatchPlayers(g)).filter((p) => p && p !== '?')
              )
            ).sort((a, b) => a.localeCompare(b, 'zh-CN'))
            return (
              <div>
                <div className="section-bar" style={{ marginTop: 4, marginBottom: 12 }}>
                  <h3>本届本赛参赛与受邀全名单（共{participants.length}人）</h3>
                  <span className="section-bar-meta">本届赛事按邀请制或各协会名额直接产生本赛名单，点击棋手可查战绩</span>
                </div>
                <div className="table-scroll">
                  <table className="editorial-table">
                    <thead>
                      <tr>
                        <th>赛事与届次</th>
                        <th>本赛参赛棋手名单</th>
                        <th className="num">人数</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td style={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
                          {activeEdition.tournament} {activeEdition.edition}
                        </td>
                        <td style={{ lineHeight: 1.9 }}>
                          {participants.map((p, idx) => (
                            <span key={p}>
                              {idx > 0 ? '、' : ''}
                              <button className="inline-player-link" onClick={() => onJumpToPlayer && onJumpToPlayer(p)}>
                                {p}
                              </button>
                            </span>
                          ))}
                        </td>
                        <td className="num">{participants.length}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            )
          })() : (
            <>
              {/* Zone selector if multiple qualifying zones exist */}
              <div className="bracket-filter-row" style={{ marginBottom: 16 }}>
                <span className="bracket-filter-label">赛区</span>
                <div className="tab-group" style={{ gap: '4px 14px' }}>
                  {qualZones.map((z) => (
                    <button
                      key={z.zone}
                      className={`tab-btn ${activeQualZoneObj?.zone === z.zone ? 'active' : ''}`}
                      onClick={() => {
                        setSelectedQualZone(z.zone)
                        setSelectedQualGroupIdx(0)
                        setSuppCategory('全部')
                        setSuppSearch('')
                        setSuppSelectedIdx(0)
                        setSelectedMatch(null)
                      }}
                    >
                      {z.zone}
                      {z.type === 'core'
                        ? `（${z.games.length}局）`
                        : z.type === 'supp_groups'
                        ? `（${z.matchCount}局）`
                        : `（${z.playerCount}人）`}
                    </button>
                  ))}
                </div>
              </div>

              {/* A) Comprehensive World Open Qualifying Groups Supplement (421 full group trees!) */}
              {activeQualZoneObj?.type === 'supp_groups' && (() => {
                const cats = ['全部', ...Array.from(new Set(activeQualZoneObj.groups.map((g) => g.category)))]
                return (
                  <div>
                    <div className="toolbar" style={{ paddingTop: 4, marginBottom: 12 }}>
                      <div className="tab-group" style={{ gap: '4px 12px' }}>
                        {cats.map((c) => (
                          <button
                            key={c}
                            className={`tab-btn ${suppCategory === c ? 'active' : ''}`}
                            onClick={() => {
                              setSuppCategory(c)
                              setSuppSelectedIdx(0)
                            }}
                          >
                            {c}
                            {c !== '全部'
                              ? `（${activeQualZoneObj.groups.filter((g) => g.category === c).length}）`
                              : `（${activeQualZoneObj.groups.length}组）`}
                          </button>
                        ))}
                      </div>
                      <div className="search-box" style={{ minWidth: 200 }}>
                        <Search size={14} />
                        <input
                          type="text"
                          value={suppSearch}
                          onChange={(e) => {
                            setSuppSearch(e.target.value)
                            setSuppSelectedIdx(0)
                          }}
                          placeholder="搜棋手定位预选小组…"
                          aria-label="搜索预选小组棋手"
                        />
                      </div>
                    </div>

                    {/* Group switcher strip */}
                    <div className="bracket-filter-row" style={{ marginBottom: 16, borderTop: 'none' }}>
                      <span className="bracket-filter-label">小组</span>
                      <div className="tab-group" style={{ gap: '4px 10px' }}>
                        {suppFilteredGroups.map((grp, idx) => (
                          <button
                            key={`${grp.label}-${idx}`}
                            className={`tab-btn ${activeSuppGroup === grp ? 'active' : ''}`}
                            onClick={() => {
                              setSuppSelectedIdx(idx)
                              setSelectedMatch(null)
                            }}
                            style={{ fontSize: 12.5 }}
                          >
                            {grp.label}·{grp.qualifier}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Interactive SVG Bracket Tree for Selected Qualifying Group */}
                    {activeSuppGroup && activeSuppTree && (
                      <SmartBracketSvg
                        tree={activeSuppTree}
                        forceLinear={activeSuppTree.roundKeys.length <= 3}
                        activePlayer={activePlayer}
                        onSelectPlayer={setActivePlayer}
                        selectedMatch={selectedMatch}
                        onSelectMatch={setSelectedMatch}
                        title={`${activeSuppGroup.label}（${activeSuppGroup.category}）预选对阵图 · 出线棋手：${activeSuppGroup.qualifier}`}
                      />
                    )}

                    {/* Detailed Matches Table for Selected Group AFTER the bracket */}
                    {activeSuppGroup && (
                      <>
                        <div className="section-bar" style={{ marginTop: 12, marginBottom: 12 }}>
                          <h3>{activeSuppGroup.label}逐局明细表（{activeSuppGroup.matches.length}局）</h3>
                          <span className="section-bar-meta">按轮次排列 · 公开战报整理</span>
                        </div>
                        <div className="table-scroll">
                          <table className="editorial-table">
                            <thead>
                              <tr>
                                <th>轮次</th>
                                <th>日期</th>
                                <th>对阵棋手</th>
                                <th>胜方</th>
                              </tr>
                            </thead>
                            <tbody>
                              {activeSuppGroup.matches.map((m, i) => {
                                const [rIdx, p1, p2, win, dt] = m
                                return (
                                  <tr key={i}>
                                    <td>{activeSuppGroup.rounds[rIdx] || `第${rIdx + 1}轮`}</td>
                                    <td style={{ fontFamily: 'var(--font-mono)', fontSize: 12.5 }}>{dt || '—'}</td>
                                    <td>
                                      <strong style={{ fontWeight: win === p1 ? 700 : 400 }}>{p1}</strong>
                                      {' vs '}
                                      <strong style={{ fontWeight: win === p2 ? 700 : 400 }}>{p2}</strong>
                                    </td>
                                    <td style={{ fontWeight: 700, color: 'var(--accent)' }}>{win || '—'}</td>
                                  </tr>
                                )
                              })}
                            </tbody>
                          </table>
                        </div>
                      </>
                    )}

                    {/* All Groups Qualifier Summary Matrix */}
                    <div className="section-bar" style={{ marginTop: 16, marginBottom: 12 }}>
                      <h3>本届综合预选全部分组出线总览（{suppFilteredGroups.length}组）</h3>
                      <span className="section-bar-meta">点击任意组别查看对应对阵树</span>
                    </div>
                    <div className="table-scroll">
                      <table className="editorial-table">
                        <thead>
                          <tr>
                            <th>分组</th>
                            <th>类别</th>
                            <th>出线棋手</th>
                            <th>出线决赛对阵</th>
                            <th className="num">收录局数</th>
                            <th style={{ textAlign: 'right' }}>查看</th>
                          </tr>
                        </thead>
                        <tbody>
                          {suppFilteredGroups.map((grp, idx) => {
                            const maxR = Math.max(...grp.matches.map((m) => m[0]))
                            const fin = grp.matches.find((m) => m[0] === maxR)
                            return (
                              <tr key={`${grp.label}-${idx}`}>
                                <td style={{ fontWeight: 600, whiteSpace: 'nowrap' }}>{grp.label}</td>
                                <td style={{ fontSize: 12.5, color: 'var(--muted)', whiteSpace: 'nowrap' }}>{grp.category}</td>
                                <td style={{ fontWeight: 700, color: 'var(--accent)' }}>
                                  <button className="inline-player-link" onClick={() => onJumpToPlayer && onJumpToPlayer(grp.qualifier)}>
                                    {grp.qualifier}
                                  </button>
                                </td>
                                <td>{fin ? `${fin[1]} vs ${fin[2]}` : '—'}</td>
                                <td className="num">{grp.matches.length}</td>
                                <td style={{ textAlign: 'right' }}>
                                  <button
                                    className="tool-copy-btn"
                                    onClick={() => {
                                      setSuppSelectedIdx(idx)
                                      setSelectedMatch(null)
                                    }}
                                  >
                                    对阵图 ↑
                                  </button>
                                </td>
                              </tr>
                            )
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )
              })()}

              {/* B) Qualifier Roster Supplement (when public reports only preserve final qualifier list) */}
              {activeQualZoneObj?.type === 'supp_roster' && (
                <div>
                  <div className="section-bar" style={{ marginTop: 4, marginBottom: 12 }}>
                    <h3>{activeQualZoneObj.zone}</h3>
                    <span className="section-bar-meta">共{activeQualZoneObj.playerCount}人 · 点击棋手查战绩</span>
                  </div>
                  <div className="table-scroll">
                    <table className="editorial-table">
                      <thead>
                        <tr>
                          <th>分组 / 协会</th>
                          <th>出线与代表棋手名单</th>
                          <th className="num">人数</th>
                        </tr>
                      </thead>
                      <tbody>
                        {activeQualZoneObj.roster.map((row) => (
                          <tr key={row.group}>
                            <td style={{ fontWeight: 700, whiteSpace: 'nowrap' }}>{row.group}</td>
                            <td style={{ lineHeight: 1.8 }}>
                              {row.players.map((p, idx) => (
                                <span key={`${p}-${idx}`}>
                                  {idx > 0 ? '、' : ''}
                                  <button className="inline-player-link" onClick={() => onJumpToPlayer && onJumpToPlayer(p)}>
                                    {p}
                                  </button>
                                </span>
                              ))}
                            </td>
                            <td className="num">{row.players.length}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* C) Core DB Qualifying Zones (with exact dates/colors/moves + DAG/knockout trees) */}
              {activeQualZoneObj?.type === 'core' && (
                <>
                  {qualBracketModel.mode === 'single_tree' && (
                    <SmartBracketSvg
                      tree={qualBracketModel.tree}
                      activePlayer={activePlayer}
                      onSelectPlayer={setActivePlayer}
                      selectedMatch={selectedMatch}
                      onSelectMatch={setSelectedMatch}
                      title={`${activeQualZoneObj.zone}淘汰对阵图（出线：${qualBracketModel.qualifier || '—'}）`}
                    />
                  )}

                  {qualBracketModel.mode === 'multi_groups' && (
                    <div style={{ marginBottom: 20 }}>
                      <div className="bracket-filter-row" style={{ marginBottom: 14, borderTop: 'none' }}>
                        <span className="bracket-filter-label">出线组</span>
                        <div className="tab-group" style={{ gap: '4px 12px' }}>
                          <button
                            className={`tab-btn ${selectedQualGroupIdx === 0 ? 'active' : ''}`}
                            onClick={() => setSelectedQualGroupIdx(0)}
                          >
                            全部出线组（{qualBracketModel.groups.length}组）
                          </button>
                          {qualBracketModel.groups.map((grp) => (
                            <button
                              key={grp.groupIdx}
                              className={`tab-btn ${selectedQualGroupIdx === grp.groupIdx ? 'active' : ''}`}
                              onClick={() => setSelectedQualGroupIdx(grp.groupIdx)}
                            >
                              第{grp.groupIdx}组 · {grp.qualifier}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className={qualBracketModel.maxCols <= 2 && selectedQualGroupIdx === 0 ? 'qual-mini-grid' : ''}>
                        {qualBracketModel.groups
                          .filter((grp) => selectedQualGroupIdx === 0 || grp.groupIdx === selectedQualGroupIdx)
                          .map((grp) => (
                            <SmartBracketSvg
                              key={grp.groupIdx}
                              tree={grp.tree}
                              forceLinear={grp.tree.roundKeys.length <= 3}
                              activePlayer={activePlayer}
                              onSelectPlayer={setActivePlayer}
                              selectedMatch={selectedMatch}
                              onSelectMatch={setSelectedMatch}
                              title={`第${grp.groupIdx}出线组 · 出线棋手：${grp.qualifier}`}
                            />
                          ))}
                      </div>
                    </div>
                  )}

                  {qualBracketModel.mode === 'flat' && (
                    <div style={{ marginBottom: 20 }}>
                      <div
                        style={{
                          fontFamily: 'var(--font-display)',
                          fontSize: 15,
                          fontWeight: 700,
                          marginBottom: 8,
                        }}
                      >
                        {activeQualZoneObj.zone}对阵卡片（共{qualBracketModel.games.length}局，点击查看单局详情）
                      </div>
                      <div className="qual-flat-grid">
                        {qualBracketModel.games.map((g) => {
                          const [a, b] = getMatchPlayers(g)
                          const aWin = g.winner === a
                          const bWin = g.winner === b
                          return (
                            <button
                              key={g.id}
                              className="qual-flat-card"
                              onClick={() =>
                                setSelectedMatch({
                                  stage: g.round,
                                  p1: a,
                                  p2: b,
                                  s1: aWin ? 1 : 0,
                                  s2: bWin ? 1 : 0,
                                  winner: g.winner,
                                  games: [g],
                                  isSeries: false,
                                })
                              }
                            >
                              <div className="qual-flat-meta">
                                <span>{g.round}</span>
                                <span>{g.date || '—'}</span>
                              </div>
                              <div className="qual-flat-row">
                                <span style={{ fontWeight: aWin ? 700 : 400, color: aWin ? 'var(--ink)' : 'var(--muted)' }}>
                                  {a}
                                </span>
                                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--accent)', fontWeight: 700 }}>
                                  {aWin ? '胜' : ''}
                                </span>
                              </div>
                              <div className="qual-flat-row">
                                <span style={{ fontWeight: bWin ? 700 : 400, color: bWin ? 'var(--ink)' : 'var(--muted)' }}>
                                  {b}
                                </span>
                                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--accent)', fontWeight: 700 }}>
                                  {bWin ? '胜' : ''}
                                </span>
                              </div>
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  )}

                  {/* Detailed Qualifying Match Table AFTER the diagram */}
                  <div className="section-bar" style={{ marginTop: 12, marginBottom: 12 }}>
                    <h3>{activeQualZoneObj.zone}逐局明细表（{activeQualZoneObj.games.length}局）</h3>
                    <span className="section-bar-meta">按轮次与日期排列</span>
                  </div>

                  <div className="table-scroll">
                    <table className="editorial-table">
                      <thead>
                        <tr>
                          <th>阶段轮次</th>
                          <th>日期</th>
                          <th>执黑</th>
                          <th>执白</th>
                          <th>胜方</th>
                          <th>结果</th>
                          <th className="num">手数</th>
                        </tr>
                      </thead>
                      <tbody>
                        {activeQualZoneObj.games.map((g) => (
                          <tr key={g.id}>
                            <td>{g.round}</td>
                            <td style={{ fontFamily: 'var(--font-mono)', fontSize: 12.5 }}>{g.date || '—'}</td>
                            <td style={{ fontWeight: g.winner && g.winner === g.black ? 700 : 400 }}>{g.black || '—'}</td>
                            <td style={{ fontWeight: g.winner && g.winner === g.white ? 700 : 400 }}>{g.white || '—'}</td>
                            <td style={{ fontWeight: 700, color: 'var(--accent)' }}>{g.winner || '—'}</td>
                            <td>{formatResult(g.result)}</td>
                            <td className="num">{g.moves || '—'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </>
          )}
        </div>
      )}
    </div>
  )
}
