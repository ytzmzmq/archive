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

const LEVEL_TABS = [
  '一类世界大赛',
  '世界团体与对抗',
  '世界女子大赛',
  '二类世界赛',
  '中国国内职业大赛',
  '中国女子职业大赛',
]

const COUNTRY_META = {
  CHN: { label: '中国', color: '#C06C54' },
  KOR: { label: '韩国', color: '#4A6FA5' },
  JPN: { label: '日本', color: '#5B8E7D' },
  TPE: { label: '中华台北', color: '#C69C53' },
}

// Editorial Country-vs-Country Team Match Scoreboard (Fuyin Cup, Guoshoushanmai Team, Ryusei)
function TeamCountryScoreboard({ summary, onJumpToPlayer }) {
  if (!summary) return null
  const { podium, finalScore, formatNote, rounds, historyTable } = summary

  return (
    <div style={{ marginBottom: 22 }}>
      {/* Final Podium & Score Strip (clean 1px hairlines, zero tinted boxes) */}
      {(podium || finalScore) && (
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'baseline',
            justifyContent: 'space-between',
            gap: '6px 18px',
            padding: '10px 0',
            borderTop: '1.5px solid var(--ink)',
            borderBottom: '1px solid var(--line)',
            marginBottom: 14,
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 16px', fontSize: 13.5 }}>
            {podium?.champion && (
              <span>
                <span style={{ color: 'var(--muted)', marginRight: 5 }}>冠军</span>
                <strong style={{ color: 'var(--accent)' }}>{podium.champion}</strong>
              </span>
            )}
            {podium?.runnerUp && (
              <span>
                <span style={{ color: 'var(--muted)', marginRight: 5 }}>亚军</span>
                <strong>{podium.runnerUp}</strong>
              </span>
            )}
            {podium?.third && (
              <span>
                <span style={{ color: 'var(--muted)', marginRight: 5 }}>季军</span>
                <span>{podium.third}</span>
              </span>
            )}
            {podium?.fourth && (
              <span>
                <span style={{ color: 'var(--muted)', marginRight: 5 }}>殿军</span>
                <span>{podium.fourth}</span>
              </span>
            )}
          </div>
          {finalScore && (
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 12.5, color: 'var(--ink)', fontWeight: 600 }}>
              {finalScore}
            </div>
          )}
        </div>
      )}

      {formatNote && (
        <p style={{ fontSize: 13, color: 'var(--muted)', margin: '0 0 14px', lineHeight: 1.65 }}>
          {formatNote}
        </p>
      )}

      {/* Round-by-Round Country-vs-Country Ties */}
      {Array.isArray(rounds) && rounds.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {rounds.map((rd, rIdx) => (
            <div key={`${rd.stage}-${rIdx}`}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'baseline',
                  marginBottom: 8,
                  paddingBottom: 4,
                  borderBottom: '1px solid var(--line)',
                }}
              >
                <span style={{ fontFamily: 'var(--font-display)', fontSize: 14, fontWeight: 700 }}>
                  {rd.stage}
                </span>
                {rd.date && (
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11.5, color: 'var(--muted)' }}>
                    {rd.date}
                  </span>
                )}
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: rd.ties.length === 1 ? '1fr' : 'repeat(auto-fit, minmax(300px, 1fr))',
                  gap: 12,
                }}
              >
                {rd.ties.map((tie, tIdx) => {
                  const mA = COUNTRY_META[tie.a] || { label: tie.a, color: '#7F8C8D' }
                  const mB = COUNTRY_META[tie.b] || { label: tie.b, color: '#7F8C8D' }
                  const aWin = tie.sa > tie.sb
                  const bWin = tie.sb > tie.sa
                  return (
                    <div
                      key={tIdx}
                      style={{
                        border: '1px solid var(--line)',
                        padding: '10px 12px',
                        background: 'var(--bg)',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: 8,
                          paddingBottom: tie.boards?.length ? 8 : 0,
                          borderBottom: tie.boards?.length ? '1px solid var(--line)' : 'none',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14 }}>
                          {tie.label && (
                            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--accent)', fontWeight: 700 }}>
                              {tie.label}
                            </span>
                          )}
                          <span style={{ fontWeight: aWin ? 700 : 500, color: aWin ? 'var(--ink)' : 'var(--muted)' }}>
                            <span style={{ display: 'inline-block', width: 7, height: 7, background: mA.color, marginRight: 5, verticalAlign: 'middle' }} />
                            {mA.label}
                          </span>
                          <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: 15, color: 'var(--ink)', padding: '0 4px' }}>
                            {tie.sa}–{tie.sb}
                          </span>
                          <span style={{ fontWeight: bWin ? 700 : 500, color: bWin ? 'var(--ink)' : 'var(--muted)' }}>
                            <span style={{ display: 'inline-block', width: 7, height: 7, background: mB.color, marginRight: 5, verticalAlign: 'middle' }} />
                            {mB.label}
                          </span>
                        </div>
                        {tie.note && (
                          <span style={{ fontSize: 11.5, color: 'var(--muted)' }}>{tie.note}</span>
                        )}
                      </div>

                      {tie.boards && tie.boards.length > 0 && (
                        <div style={{ marginTop: 6, display: 'flex', flexDirection: 'column', gap: 3, fontSize: 12.5 }}>
                          {tie.boards.map(([pA, pB, winSide], bIdx) => (
                            <div
                              key={bIdx}
                              style={{
                                display: 'grid',
                                gridTemplateColumns: '1fr auto 1fr',
                                alignItems: 'center',
                                gap: 8,
                              }}
                            >
                              <span style={{ textAlign: 'right', fontWeight: winSide === 'a' ? 700 : 400, color: winSide === 'a' ? 'var(--ink)' : 'var(--muted)' }}>
                                <button className="inline-player-link" style={{ fontWeight: winSide === 'a' ? 700 : 400 }} onClick={() => onJumpToPlayer && onJumpToPlayer(pA)}>
                                  {pA}
                                </button>
                              </span>
                              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--accent)', fontWeight: 700 }}>
                                {winSide === 'a' ? '胜' : '负'}
                              </span>
                              <span style={{ textAlign: 'left', fontWeight: winSide === 'b' ? 700 : 400, color: winSide === 'b' ? 'var(--ink)' : 'var(--muted)' }}>
                                <button className="inline-player-link" style={{ fontWeight: winSide === 'b' ? 700 : 400 }} onClick={() => onJumpToPlayer && onJumpToPlayer(pB)}>
                                  {pB}
                                </button>
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Multi-Edition History Table (e.g. Ryusei Cup 1-5) */}
      {Array.isArray(historyTable) && historyTable.length > 0 && (
        <div className="table-scroll" style={{ marginTop: 8 }}>
          <table className="editorial-table">
            <thead>
              <tr>
                <th>届次</th>
                <th>日期</th>
                <th>地点</th>
                <th>冠军</th>
                <th>亚军</th>
                <th>季军</th>
                <th>结果</th>
              </tr>
            </thead>
            <tbody>
              {historyTable.map((row) => (
                <tr key={row.ed}>
                  <td style={{ fontWeight: 600 }}>{row.ed}</td>
                  <td style={{ fontFamily: 'var(--font-mono)', fontSize: 12.5 }}>{row.date}</td>
                  <td style={{ fontSize: 12.5, color: 'var(--muted)' }}>{row.venue}</td>
                  <td style={{ fontWeight: 700, color: 'var(--accent)' }}>{row.champ}</td>
                  <td>{row.runnerUp}</td>
                  <td style={{ color: 'var(--muted)' }}>{row.third}</td>
                  <td>{row.result}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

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

// Wide 960px SVG: Nongshim Cup 3-Country Remaining Players Curve + Gauntlet Streak Chain
function NongshimGauntletSvg({ ns, onJumpToPlayer, onSelectGame }) {
  const games = ns?.games || []
  const decided = games.filter((g) => !g.isVoid)
  const N = decided.length
  if (!N) return null

  // Compute remaining players (5 -> 0) after each decided game
  const rem = { CHN: [5], KOR: [5], JPN: [5] }
  let cur = { CHN: 5, KOR: 5, JPN: 5 }
  for (const g of decided) {
    const next = { ...cur }
    if (g.loserCountry && next[g.loserCountry] > 0) {
      next[g.loserCountry] -= 1
    }
    rem.CHN.push(next.CHN)
    rem.KOR.push(next.KOR)
    rem.JPN.push(next.JPN)
    cur = next
  }

  // Group streaks (>= 2 wins) for bracket annotation
  const streakRuns = []
  let i = 0
  while (i < N) {
    let j = i
    while (j + 1 < N && decided[j + 1].winner === decided[i].winner) j += 1
    if (j > i) {
      streakRuns.push({
        start: i,
        end: j,
        len: j - i + 1,
        player: decided[i].winner,
        country: decided[i].winnerCountry,
      })
    }
    i = j + 1
  }

  const W = 960
  const H = 292
  const padL = 56
  const padR = 28
  const chartTop = 36
  const chartBot = 166
  const innerW = W - padL - padR
  const xStep = innerW / N
  const xOf = (idx) => padL + idx * xStep
  const yOf = (val, country) => {
    const base = chartBot - (val / 5) * (chartBot - chartTop)
    const jitter = country === 'CHN' ? -2 : country === 'JPN' ? 2 : 0
    return base + jitter
  }

  const buildStepPath = (arr, country) => {
    let d = `M ${xOf(0).toFixed(1)} ${yOf(arr[0], country).toFixed(1)}`
    for (let k = 1; k < arr.length; k++) {
      const xk = xOf(k).toFixed(1)
      const yPrev = yOf(arr[k - 1], country).toFixed(1)
      const yCur = yOf(arr[k], country).toFixed(1)
      d += ` L ${xk} ${yPrev} L ${xk} ${yCur}`
    }
    return d
  }

  const stripY = 204
  const cellW = Math.min(54, Math.max(40, innerW / N - 4))

  return (
    <div style={{ marginBottom: 20 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'baseline', gap: 10, marginBottom: 8 }}>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: 15, fontWeight: 700 }}>
          三国擂台赛剩余人数演变与守擂连胜图（{ns.years} · 共{games.length}局）
        </div>
        <div style={{ display: 'flex', gap: 16, fontSize: 12, fontFamily: 'var(--font-mono)' }}>
          {(['CHN', 'KOR', 'JPN']).map((c) => (
            <span key={c} style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <span style={{ width: 14, height: 2.5, background: COUNTRY_META[c].color, display: 'inline-block' }} />
              {COUNTRY_META[c].label} {ns.records[c].w}胜{ns.records[c].l}负
            </span>
          ))}
        </div>
      </div>

      <svg
        viewBox={`0 0 ${W} ${H}`}
        style={{ width: '100%', height: 'auto', display: 'block' }}
        role="img"
        aria-label={`农心辛拉面杯${ns.edition}三国剩余人数演变与连胜图`}
      >
        {/* Y gridlines 0..5 */}
        {[0, 1, 2, 3, 4, 5].map((v) => {
          const y = chartBot - (v / 5) * (chartBot - chartTop)
          return (
            <g key={v}>
              <line x1={padL} x2={W - padR} y1={y} y2={y} stroke="#ddd4c4" strokeDasharray={v === 0 ? undefined : '3 3'} strokeWidth={v === 0 ? 1.2 : 0.9} />
              <text x={padL - 10} y={y + 4} textAnchor="end" fontSize="11" fontFamily="var(--font-mono)" fill="#5c554b">
                {v}人
              </text>
            </g>
          )
        })}

        {/* L-axis */}
        <line x1={padL} x2={padL} y1={chartTop - 6} y2={chartBot} stroke="#2C3E50" strokeWidth="1.2" />

        {/* X game labels */}
        {decided.map((g, idx) => {
          const x = xOf(idx + 1)
          return (
            <text key={g.gameNo} x={x} y={chartBot + 15} textAnchor="middle" fontSize="10.5" fontFamily="var(--font-mono)" fill="#787166">
              {g.label.replace('第', '').replace('局', '')}
            </text>
          )
        })}
        <text x={padL} y={chartBot + 15} textAnchor="middle" fontSize="10.5" fontFamily="var(--font-mono)" fill="#787166">
          开赛
        </text>

        {/* Step curves */}
        {(['JPN', 'KOR', 'CHN']).map((c) => (
          <path
            key={c}
            d={buildStepPath(rem[c], c)}
            fill="none"
            stroke={COUNTRY_META[c].color}
            strokeWidth={ns.championCountry === c ? 2.6 : 1.9}
            strokeLinejoin="miter"
            opacity={ns.championCountry === c ? 1 : 0.85}
          />
        ))}

        {/* End dots & labels */}
        {(['CHN', 'KOR', 'JPN']).map((c) => {
          const lastVal = rem[c][rem[c].length - 1]
          const y = yOf(lastVal, c)
          return (
            <circle key={c} cx={xOf(N)} cy={y} r={ns.championCountry === c ? 4 : 3} fill={COUNTRY_META[c].color} />
          )
        })}

        {/* Gauntlet Strip: Each decided game block */}
        <text x={padL - 10} y={stripY + 20} textAnchor="end" fontSize="10.5" fontFamily="var(--font-mono)" fill="#5c554b">
          胜方
        </text>
        {decided.map((g, idx) => {
          const cx = padL + (idx + 0.5) * xStep
          const bx = cx - cellW / 2
          const col = COUNTRY_META[g.winnerCountry]?.color || '#7F8C8D'
          const isCloser = idx === N - 1
          return (
            <g key={g.gameNo} style={{ cursor: 'pointer' }} onClick={() => onSelectGame && onSelectGame(g)}>
              <rect
                x={bx}
                y={stripY}
                width={cellW}
                height={34}
                fill="#faf6ee"
                stroke={isCloser ? '#b83324' : col}
                strokeWidth={isCloser ? 1.8 : 1.2}
              />
              <rect x={bx} y={stripY} width={cellW} height={4} fill={col} />
              <text
                x={cx}
                y={stripY + 18}
                textAnchor="middle"
                fontSize="11"
                fontWeight={isCloser || g.streak >= 3 ? 700 : 500}
                fill="#191714"
              >
                {truncName(g.winner, 4)}
              </text>
              <text
                x={cx}
                y={stripY + 30}
                textAnchor="middle"
                fontSize="9.5"
                fontFamily="var(--font-mono)"
                fill={g.streak >= 3 ? '#b83324' : '#787166'}
                fontWeight={g.streak >= 3 ? 700 : 400}
              >
                {isCloser ? '终结' : `${g.streak}胜`}
              </text>
            </g>
          )
        })}

        {/* Multi-win streak brackets underneath */}
        {streakRuns
          .filter((r) => r.len >= 3)
          .map((r) => {
            const x1 = padL + (r.start + 0.15) * xStep
            const x2 = padL + (r.end + 0.85) * xStep
            const xm = (x1 + x2) / 2
            const y0 = stripY + 42
            const col = COUNTRY_META[r.country]?.color || '#8c6239'
            return (
              <g key={`${r.start}-${r.player}`} style={{ cursor: 'pointer' }} onClick={() => onJumpToPlayer && onJumpToPlayer(r.player)}>
                <path
                  d={`M ${x1} ${y0} L ${x1} ${y0 + 7} L ${x2} ${y0 + 7} L ${x2} ${y0}`}
                  fill="none"
                  stroke={col}
                  strokeWidth="1.3"
                />
                <text x={xm} y={y0 + 21} textAnchor="middle" fontSize="11" fontWeight="700" fill={col}>
                  {r.player} {r.len}连胜
                </text>
              </g>
            )
          })}
      </svg>

      {ns.note && (
        <div style={{ fontSize: 12.5, color: 'var(--muted)', marginTop: 4 }}>
          备注：{ns.note}
        </div>
      )}
    </div>
  )
}

// Wide 960px SVG: Super-Match / Human-AI Series Score Progression
function SuperMatchSeriesSvg({ title, p1, p2, games, onSelectGame }) {
  if (!games?.length) return null
  const N = games.length
  const s1Arr = [0]
  const s2Arr = [0]
  let c1 = 0
  let c2 = 0
  for (const g of games) {
    if (g.winner === p1) c1 += 1
    else if (g.winner === p2) c2 += 1
    s1Arr.push(c1)
    s2Arr.push(c2)
  }
  const maxScore = Math.max(c1, c2, 3)

  const W = 960
  const H = 228
  const padL = 56
  const padR = 32
  const chartTop = 32
  const chartBot = 148
  const innerW = W - padL - padR
  const xStep = innerW / N
  const xOf = (idx) => padL + idx * xStep
  const yOf = (val, offset = 0) => chartBot - (val / maxScore) * (chartBot - chartTop) + offset

  const stepPath = (arr, offset) => {
    let d = `M ${xOf(0).toFixed(1)} ${yOf(arr[0], offset).toFixed(1)}`
    for (let k = 1; k < arr.length; k++) {
      d += ` L ${xOf(k).toFixed(1)} ${yOf(arr[k - 1], offset).toFixed(1)} L ${xOf(k).toFixed(1)} ${yOf(arr[k], offset).toFixed(1)}`
    }
    return d
  }

  const cardW = Math.min(92, Math.max(60, innerW / N - 8))

  return (
    <div style={{ marginBottom: 20 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'baseline', gap: 10, marginBottom: 8 }}>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: 15, fontWeight: 700 }}>
          {title}比分进程图（最终 {p1} {c1}–{c2} {p2}）
        </div>
        <div style={{ display: 'flex', gap: 16, fontSize: 12, fontFamily: 'var(--font-mono)' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <span style={{ width: 14, height: 2.5, background: '#4A6FA5', display: 'inline-block' }} />
            {p1}（{c1}胜）
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <span style={{ width: 14, height: 2.5, background: '#C06C54', display: 'inline-block' }} />
            {p2}（{c2}胜）
          </span>
        </div>
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto', display: 'block' }} role="img" aria-label={`${title}比分进程图`}>
        {Array.from({ length: maxScore + 1 }, (_, v) => v).map((v) => {
          const y = yOf(v)
          return (
            <g key={v}>
              <line x1={padL} x2={W - padR} y1={y} y2={y} stroke="#ddd4c4" strokeDasharray={v === 0 ? undefined : '3 3'} strokeWidth={v === 0 ? 1.2 : 0.9} />
              <text x={padL - 10} y={y + 4} textAnchor="end" fontSize="11" fontFamily="var(--font-mono)" fill="#5c554b">
                {v}胜
              </text>
            </g>
          )
        })}
        <line x1={padL} x2={padL} y1={chartTop - 4} y2={chartBot} stroke="#2C3E50" strokeWidth="1.2" />

        <path d={stepPath(s2Arr, 1.5)} fill="none" stroke="#C06C54" strokeWidth="2.1" />
        <path d={stepPath(s1Arr, -1.5)} fill="none" stroke="#4A6FA5" strokeWidth="2.5" />

        {games.map((g, idx) => {
          const cx = padL + (idx + 0.5) * xStep
          const bx = cx - cardW / 2
          const p1Won = g.winner === p1
          const col = p1Won ? '#4A6FA5' : '#C06C54'
          return (
            <g key={g.gameNo || idx} style={{ cursor: 'pointer' }} onClick={() => onSelectGame && onSelectGame(g)}>
              <rect x={bx} y={168} width={cardW} height={44} fill="#faf6ee" stroke={col} strokeWidth="1.3" />
              <rect x={bx} y={168} width={cardW} height={4} fill={col} />
              <text x={cx} y={185} textAnchor="middle" fontSize="10" fontFamily="var(--font-mono)" fill="#787166">
                {g.label || `第${idx + 1}局`}
              </text>
              <text x={cx} y={201} textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#191714">
                {truncName(g.winner, 6)}胜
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
  teamArchive,
  chinaArchive,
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
  const [teamRoundFilter, setTeamRoundFilter] = useState('全部')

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
      const displayLvl = m.level === '人机大战' ? '世界团体与对抗' : m.level
      if (!LEVEL_TABS.includes(displayLvl)) continue
      const key = `${displayLvl}||${m.tournament}||${m.edition}`
      if (!map.has(key)) {
        map.set(key, {
          key,
          level: displayLvl,
          rawLevel: m.level,
          tournament: m.tournament,
          edition: m.edition,
          year: m.year,
          startYear: extractStartYear(m.year),
          edNum: extractEditionNum(m.edition),
          mainCount: 0,
          kind: m.level === '人机大战' ? 'core_series' : 'core',
        })
      }
      map.get(key).mainCount += 1
    }
    for (const ns of teamArchive?.nongshim || []) {
      const key = `世界团体与对抗||农心辛拉面杯||${ns.edition}`
      map.set(key, {
        key,
        level: '世界团体与对抗',
        rawLevel: '世界团体与对抗',
        tournament: '农心辛拉面杯',
        edition: ns.edition,
        year: ns.years,
        startYear: ns.year,
        edNum: ns.editionNum,
        mainCount: ns.games.length,
        kind: 'nongshim',
        nongshimData: ns,
      })
    }
    for (const sm of teamArchive?.superMatches || []) {
      const key = `世界团体与对抗||${sm.tournament}||${sm.edition}`
      map.set(key, {
        key,
        level: '世界团体与对抗',
        rawLevel: '世界团体与对抗',
        tournament: sm.tournament,
        edition: sm.edition,
        year: String(sm.year),
        startYear: sm.year,
        edNum: sm.year,
        mainCount: sm.games.length,
        kind: 'super_match',
        superMatchData: sm,
      })
    }
    for (const cn of chinaArchive?.editions || []) {
      const key = `${cn.level}||${cn.tournament}||${cn.edition}`
      map.set(key, {
        key,
        level: cn.level,
        rawLevel: cn.level,
        tournament: cn.tournament,
        edition: cn.edition,
        year: cn.year,
        startYear: extractStartYear(cn.year),
        edNum: cn.edNum || extractEditionNum(cn.edition),
        mainCount: cn.matches.length + (cn.challenge ? 1 : 0),
        kind: 'china_ko',
        chinaData: cn,
      })
    }
    return Array.from(map.values()).sort(
      (a, b) => b.startYear - a.startYear || b.edNum - a.edNum || a.tournament.localeCompare(b.tournament, 'zh-CN')
    )
  }, [matches, teamArchive, chinaArchive])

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
    if (activeEdition.kind === 'nongshim' || activeEdition.kind === 'super_match') {
      return { mainMatches: [], qualMatches: [], editionSummary: null }
    }
    if (activeEdition.kind === 'china_ko' && activeEdition.chinaData) {
      const cn = activeEdition.chinaData
      const converted = cn.matches.map((m, idx) => {
        const [round, date, p1, s1, p2, s2, winner] = m
        const loser = winner === p1 ? p2 : winner === p2 ? p1 : ''
        const resStr =
          p2 === '轮空' || p1 === '轮空'
            ? '轮空'
            : s1 && s2 && /\d/.test(s1 + s2)
            ? `${s1}–${s2}`
            : winner
            ? `${winner}胜`
            : ''
        return {
          id: `cn-${cn.tournament}-${cn.edition}-${idx}`,
          tournament: cn.tournament,
          level: cn.level,
          edition: cn.edition,
          year: cn.year,
          isQual: 0,
          format: '单败淘汰',
          round,
          date,
          black: p1 === '轮空' ? '' : p1,
          white: p2 === '轮空' ? '' : p2,
          colorStatus: '未详',
          komi: '',
          moves: '',
          winner,
          loser: loser === '轮空' ? '' : loser,
          result: resStr,
        }
      })
      const edSum = {
        champion: cn.champion,
        runnerUp: cn.runnerUp,
        score: cn.score,
      }
      return { mainMatches: converted, qualMatches: [], editionSummary: edSum }
    }
    const main = []
    const qual = []
    for (const m of matches) {
      if (
        m.tournament === activeEdition.tournament &&
        m.edition === activeEdition.edition &&
        m.level === activeEdition.rawLevel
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

  const info = activeEdition
    ? tournamentInfo?.[activeEdition.tournament] || chinaArchive?.tournamentInfo?.[activeEdition.tournament] || null
    : null
  const teamSummary = activeEdition
    ? teamArchive?.teamSummaries?.[`${activeEdition.tournament}||${activeEdition.edition}`] || null
    : null
  const editionWildcard =
    activeEdition?.chinaData?.wildcard ||
    (activeEdition && info?.wildcards ? info.wildcards[activeEdition.edition] || '' : '')
  const editionSupp =
    activeEdition && qualSupplement
      ? qualSupplement[`${activeEdition.tournament}||${activeEdition.edition}`] || null
      : null

  // Group qualifying matches by zone (core DB zones + optional comprehensive qualifying supplement)
  const qualZones = useMemo(() => {
    const map = new Map()
    for (const g of qualMatches) {
      let z = g.qualZone || '综合预选'
      if (z === '台湾预选') z = '中华台北区预选赛'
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
          zone: editionSupp.zoneName || '综合预选赛',
          groups: editionSupp.groups,
          matchCount: matchCnt,
          roster: Array.isArray(editionSupp.roster) ? editionSupp.roster : [],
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
    if (activeEdition?.chinaData?.qualRoster?.length > 0) {
      const pCnt = activeEdition.chinaData.qualRoster.reduce((acc, r) => acc + (r.players?.length || 0), 0)
      list.push({
        type: 'supp_roster',
        zone: '种子与预选出线名单',
        roster: activeEdition.chinaData.qualRoster,
        playerCount: pCnt,
      })
    }
    return list
  }, [qualMatches, editionSupp, activeEdition])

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
    setTeamRoundFilter('全部')
  }

  const handleSelectLevel = (lvl) => {
    if (lvl === '世界团体与对抗') {
      const nsFirst = catalog.find((c) => c.level === lvl && c.tournament === '农心辛拉面杯')
      if (nsFirst) {
        handleSelectEdition(nsFirst.key)
        return
      }
    }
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
              {activeEdition.kind === 'nongshim' ? '擂台赛程' : activeEdition.kind === 'super_match' ? '番棋对局' : '本赛'}（{activeEdition.mainCount}局）
            </button>
            {activeEdition.kind !== 'super_match' && (activeEdition.kind !== 'nongshim' || Boolean(editionSupp)) && (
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
            )}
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
          {activeEdition.kind === 'nongshim' && activeEdition.nongshimData && (
            <span style={{ fontSize: 13, color: 'var(--muted)' }}>
              冠军 <strong style={{ color: 'var(--ink)' }}>{activeEdition.nongshimData.championCountryCn}队</strong>
              （终结者：{activeEdition.nongshimData.closer}）
              {activeEdition.nongshimData.maxStreak >= 3 && activeEdition.nongshimData.maxStreakPlayers?.length > 0
                ? ` · 最高${activeEdition.nongshimData.maxStreak}连胜（${activeEdition.nongshimData.maxStreakPlayers.join('、')}）`
                : ''}
              {editionWildcard ? ` · 韩国外卡：${editionWildcard}` : ''}
            </span>
          )}
          {activeEdition.kind === 'super_match' && activeEdition.superMatchData && (
            <span style={{ fontSize: 13, color: 'var(--muted)' }}>
              最终比分 <strong style={{ color: 'var(--ink)' }}>{activeEdition.superMatchData.winner} {activeEdition.superMatchData.score}</strong>
              {' · '}{activeEdition.superMatchData.format}
            </span>
          )}
          {editionSummary ? (
            <span style={{ fontSize: 13, color: 'var(--muted)' }}>
              冠军 <strong style={{ color: 'var(--ink)' }}>{editionSummary.champion}</strong>
              {editionSummary.score ? `（${editionSummary.score}）` : ''}
              {' · '}亚军 {editionSummary.runnerUp || '—'}
              {editionWildcard ? ` · 外卡：${editionWildcard}` : ''}
            </span>
          ) : teamSummary?.podium ? (
            <span style={{ fontSize: 13, color: 'var(--muted)' }}>
              冠军 <strong style={{ color: 'var(--ink)' }}>{teamSummary.podium.champion}</strong>
              {teamSummary.podium.runnerUp ? ` · 亚军 ${teamSummary.podium.runnerUp}` : ''}
              {teamSummary.podium.third ? ` · 季军 ${teamSummary.podium.third}` : ''}
              {teamSummary.finalScore ? ` · ${teamSummary.finalScore}` : ''}
            </span>
          ) : null}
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
        activeEdition.kind === 'nongshim' && activeEdition.nongshimData ? (
          <div>
            <NongshimGauntletSvg
              ns={activeEdition.nongshimData}
              onJumpToPlayer={onJumpToPlayer}
              onSelectGame={(g) =>
                setSelectedMatch({
                  stage: `农心杯 ${activeEdition.edition} · ${g.label}`,
                  p1: g.winner,
                  p2: g.loser,
                  s1: 1,
                  s2: 0,
                  winner: g.winner,
                  isSeries: false,
                  games: [
                    {
                      id: `ns-${activeEdition.edition}-${g.gameNo}`,
                      round: g.label,
                      date: g.date,
                      black: '',
                      white: '',
                      winner: g.isVoid ? '无胜负' : g.winner,
                      result: g.result,
                      komi: '6目半',
                      moves: '',
                    },
                  ],
                })
              }
            />

            <div className="section-bar" style={{ marginTop: 12, marginBottom: 12 }}>
              <h3>本届擂台赛逐局明细（{activeEdition.nongshimData.games.length}局）</h3>
              <span className="section-bar-meta">点击棋手姓名可查战绩与交手记录</span>
            </div>
            <div className="table-scroll">
              <table className="editorial-table">
                <thead>
                  <tr>
                    <th>局次</th>
                    <th>日期</th>
                    <th>赛地</th>
                    <th>胜方</th>
                    <th>负方</th>
                    <th className="num">连胜</th>
                    <th>胜负结果</th>
                  </tr>
                </thead>
                <tbody>
                  {activeEdition.nongshimData.games.map((g) => (
                    <tr key={g.gameNo}>
                      <td style={{ whiteSpace: 'nowrap', fontWeight: 600 }}>{g.label}</td>
                      <td style={{ fontFamily: 'var(--font-mono)', fontSize: 12.5, whiteSpace: 'nowrap' }}>{g.date || '—'}</td>
                      <td style={{ fontSize: 12.5, color: 'var(--muted)' }}>{g.venue || '—'}</td>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        <span style={{ color: COUNTRY_META[g.winnerCountry]?.color || 'var(--muted)', fontFamily: 'var(--font-mono)', fontSize: 11, marginRight: 5 }}>
                          {COUNTRY_META[g.winnerCountry]?.label || g.winnerCountry}
                        </span>
                        <button
                          className="inline-player-link"
                          style={{ fontWeight: g.isVoid ? 400 : 700 }}
                          onClick={() => onJumpToPlayer && onJumpToPlayer(g.winner)}
                        >
                          {g.winner}
                        </button>
                      </td>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        <span style={{ color: COUNTRY_META[g.loserCountry]?.color || 'var(--muted)', fontFamily: 'var(--font-mono)', fontSize: 11, marginRight: 5 }}>
                          {COUNTRY_META[g.loserCountry]?.label || g.loserCountry}
                        </span>
                        <button
                          className="inline-player-link"
                          onClick={() => onJumpToPlayer && onJumpToPlayer(g.loser)}
                        >
                          {g.loser}
                        </button>
                      </td>
                      <td className="num" style={{ fontWeight: g.streak >= 3 ? 700 : 400, color: g.streak >= 3 ? '#b83324' : 'var(--muted)' }}>
                        {g.isVoid ? '重赛' : g.streak >= 2 ? `${g.streak}连胜` : '1胜'}
                      </td>
                      <td style={{ whiteSpace: 'nowrap' }}>{g.result}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : activeEdition.kind === 'super_match' && activeEdition.superMatchData ? (
          <div>
            <SuperMatchSeriesSvg
              title={`${activeEdition.superMatchData.tournament}（${activeEdition.superMatchData.year}）`}
              p1={activeEdition.superMatchData.p1}
              p2={activeEdition.superMatchData.p2}
              games={activeEdition.superMatchData.games}
              onSelectGame={(g) =>
                setSelectedMatch({
                  stage: `${activeEdition.tournament} · ${g.label}`,
                  p1: g.winner,
                  p2: g.loser,
                  s1: 1,
                  s2: 0,
                  winner: g.winner,
                  isSeries: false,
                  games: [
                    {
                      id: `sm-${activeEdition.tournament}-${g.gameNo}`,
                      round: g.label,
                      date: g.date,
                      black: '',
                      white: '',
                      winner: g.winner,
                      result: g.result,
                      komi: '',
                      moves: '',
                    },
                  ],
                })
              }
            />

            <div className="section-bar" style={{ marginTop: 12, marginBottom: 12 }}>
              <h3>番棋逐局明细（{activeEdition.superMatchData.games.length}局）</h3>
              <span className="section-bar-meta">{activeEdition.superMatchData.format}</span>
            </div>
            <div className="table-scroll">
              <table className="editorial-table">
                <thead>
                  <tr>
                    <th>局次</th>
                    <th>日期</th>
                    <th>赛地</th>
                    <th>胜方</th>
                    <th>负方</th>
                    <th>胜负结果</th>
                  </tr>
                </thead>
                <tbody>
                  {activeEdition.superMatchData.games.map((g) => (
                    <tr key={g.gameNo}>
                      <td style={{ fontWeight: 600, whiteSpace: 'nowrap' }}>{g.label}</td>
                      <td style={{ fontFamily: 'var(--font-mono)', fontSize: 12.5, whiteSpace: 'nowrap' }}>{g.date}</td>
                      <td style={{ fontSize: 12.5, color: 'var(--muted)' }}>{g.venue || '—'}</td>
                      <td style={{ fontWeight: 700, color: 'var(--accent)', whiteSpace: 'nowrap' }}>
                        <button className="inline-player-link" style={{ fontWeight: 700 }} onClick={() => onJumpToPlayer && onJumpToPlayer(g.winner)}>
                          {g.winner}
                        </button>
                      </td>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        <button className="inline-player-link" onClick={() => onJumpToPlayer && onJumpToPlayer(g.loser)}>
                          {g.loser}
                        </button>
                      </td>
                      <td style={{ whiteSpace: 'nowrap' }}>{g.result}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
        <>
          {activeEdition.kind === 'core_series' && mainMatches.length > 0 && (() => {
            const firstPlayers = getMatchPlayers(mainMatches[0])
            const pA = mainMatches[0].winner || firstPlayers[0] || '胜方'
            const pB = firstPlayers.find((x) => x !== pA) || mainMatches[0].loser || '对手'
            const ordered = [...mainMatches].sort((a, b) => String(a.date || '').localeCompare(String(b.date || '')))
            return (
              <SuperMatchSeriesSvg
                title={`${activeEdition.tournament}（${activeEdition.year}）`}
                p1={pA}
                p2={pB}
                games={ordered.map((g, idx) => ({ ...g, gameNo: idx + 1, label: g.round || `第${idx + 1}局` }))}
                onSelectGame={(g) => {
                  const [a, b] = getMatchPlayers(g)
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
                }}
              />
            )
          })()}

          {activeEdition.level === '世界团体与对抗' && teamSummary && (
            <TeamCountryScoreboard summary={teamSummary} onJumpToPlayer={onJumpToPlayer} />
          )}

          {activeEdition.level === '世界团体与对抗' && activeEdition.kind === 'core' && mainMatches.length > 0 && (() => {
            const rounds = ['全部', ...Array.from(new Set(mainMatches.map((g) => g.round || '未分轮次')))]
            const shown = teamRoundFilter === '全部' ? mainMatches : mainMatches.filter((g) => (g.round || '未分轮次') === teamRoundFilter)
            return (
              <div style={{ marginBottom: 20 }}>
                <div className="bracket-filter-row" style={{ marginBottom: 14, borderTop: 'none' }}>
                  <span className="bracket-filter-label">轮次</span>
                  <div className="tab-group" style={{ gap: '4px 12px' }}>
                    {rounds.map((r) => (
                      <button
                        key={r}
                        className={`tab-btn ${teamRoundFilter === r ? 'active' : ''}`}
                        onClick={() => setTeamRoundFilter(r)}
                      >
                        {r}
                        {r !== '全部' ? `（${mainMatches.filter((g) => (g.round || '未分轮次') === r).length}）` : `（${mainMatches.length}局）`}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="qual-flat-grid">
                  {shown.map((g) => {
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
                          <span style={{ fontWeight: aWin ? 700 : 400, color: aWin ? 'var(--ink)' : 'var(--muted)' }}>{a}</span>
                          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--accent)', fontWeight: 700 }}>{aWin ? '胜' : ''}</span>
                        </div>
                        <div className="qual-flat-row">
                          <span style={{ fontWeight: bWin ? 700 : 400, color: bWin ? 'var(--ink)' : 'var(--muted)' }}>{b}</span>
                          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--accent)', fontWeight: 700 }}>{bWin ? '胜' : ''}</span>
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>
            )
          })()}

          {activeEdition.kind === 'china_ko' && activeEdition.chinaData?.challenge && (() => {
            const ch = activeEdition.chinaData.challenge
            return (
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  alignItems: 'baseline',
                  gap: '6px 16px',
                  padding: '10px 0',
                  marginBottom: 14,
                  borderTop: '1.5px solid var(--ink)',
                  borderBottom: '1px solid var(--line)',
                }}
              >
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 15, fontWeight: 700 }}>
                  {ch.label || '头衔挑战赛'}：
                  <button className="inline-player-link" style={{ fontWeight: ch.winner === ch.p1 ? 700 : 400 }} onClick={() => onJumpToPlayer && onJumpToPlayer(ch.p1)}>
                    {ch.p1}
                  </button>
                  <span style={{ fontFamily: 'var(--font-mono)', margin: '0 8px', color: 'var(--accent)' }}>
                    {ch.s1 && ch.s2 ? `${ch.s1}–${ch.s2}` : 'vs'}
                  </span>
                  <button className="inline-player-link" style={{ fontWeight: ch.winner === ch.p2 ? 700 : 400 }} onClick={() => onJumpToPlayer && onJumpToPlayer(ch.p2)}>
                    {ch.p2}
                  </button>
                  {ch.winner && (
                    <span style={{ marginLeft: 10, fontSize: 13, fontWeight: 600, color: 'var(--accent)' }}>
                      （{ch.winner}夺冠）
                    </span>
                  )}
                </div>
                {ch.date && (
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--muted)' }}>
                    {ch.date}
                  </span>
                )}
              </div>
            )
          })()}

          {activeEdition.level !== '世界团体与对抗' && activeEdition.tournament !== '中国围棋龙星战' && bracketModel.mode === 'standard_ko' && (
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

          {activeEdition.level !== '世界团体与对抗' && bracketModel.mode === 'series_only' && (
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
        )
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
                const rawCats = Array.from(new Set(activeQualZoneObj.groups.map((g) => g.category).filter(Boolean)))
                const hasMultiCats = rawCats.length > 1
                const hasMultiGroups = activeQualZoneObj.groups.length > 1
                const cats = hasMultiCats ? ['全部', ...rawCats] : []
                return (
                  <div>
                    {(hasMultiCats || hasMultiGroups) && (
                      <div className="toolbar" style={{ paddingTop: 4, marginBottom: 12 }}>
                        {hasMultiCats ? (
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
                        ) : (
                          <span className="section-bar-meta">共{activeQualZoneObj.groups.length}组</span>
                        )}
                        {hasMultiGroups && (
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
                        )}
                      </div>
                    )}

                    {/* Group switcher strip (only when 2+ groups exist) */}
                    {hasMultiGroups && (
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
                    )}

                    {/* Interactive SVG Bracket Tree for Selected Qualifying Group */}
                    {activeSuppGroup && activeSuppTree && (
                      <SmartBracketSvg
                        tree={activeSuppTree}
                        forceLinear={activeSuppTree.roundKeys.length <= 3}
                        activePlayer={activePlayer}
                        onSelectPlayer={setActivePlayer}
                        selectedMatch={selectedMatch}
                        onSelectMatch={setSelectedMatch}
                        title={`${activeSuppGroup.label}${activeSuppGroup.category && activeSuppGroup.category !== activeSuppGroup.label ? `（${activeSuppGroup.category}）` : ''}预选对阵图 · 出线：${activeSuppGroup.qualifier}`}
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

                    {/* All Groups Qualifier Summary Matrix (only when 2+ groups exist) */}
                    {hasMultiGroups && (
                      <>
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
                      </>
                    )}

                    {/* Optional seed/qualifier roster attached alongside group trees */}
                    {activeQualZoneObj.roster?.length > 0 && (
                      <>
                        <div className="section-bar" style={{ marginTop: 16, marginBottom: 12 }}>
                          <h3>各国种子与出线全名单</h3>
                          <span className="section-bar-meta">点击棋手查战绩</span>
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
                                        <button className="inline-player-link" onClick={() => onJumpToPlayer && onJumpToPlayer(p.replace(/[（(].*$/, ''))}>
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
                      </>
                    )}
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
