import { useState } from 'react'

// Publication-grade SVG charts calibrated for full-width HTML editorial layout (.wrap = 1124px):
// - Morandi low-saturation academic palette (sci-figure-studio tokens)
// - 0px square geometry, zero drop shadows, zero tinted boxes
// - Crisp L-shaped axes (#2C3E50) with outward tick marks and tabular numerals
// - Full-width 960px coordinate system so text stays ~12–14px on desktop with zero wasted whitespace

export const MORANDI = {
  slateBlue: '#4A6FA5',
  sageTeal: '#5B8E7D',
  terracotta: '#C06C54',
  ochreSand: '#C69C53',
  deepPlum: '#7D5A7B',
  neutralGrey: '#7F8C8D',
  charcoal: '#2C3E50',
  grid: '#DCE1DF',
}

function niceTicks(maxVal, targetCount = 5) {
  if (maxVal <= 0) return [0, 1]
  const rawStep = maxVal / targetCount
  const mag = Math.pow(10, Math.floor(Math.log10(rawStep)))
  const norm = rawStep / mag
  let step
  if (norm <= 1) step = 1 * mag
  else if (norm <= 2) step = 2 * mag
  else if (norm <= 5) step = 5 * mag
  else step = 10 * mag
  const ticks = []
  for (let v = 0; v <= maxVal + step * 0.001; v += step) {
    ticks.push(Number(v.toFixed(6)))
  }
  if (ticks[ticks.length - 1] < maxVal) {
    ticks.push(Number((ticks[ticks.length - 1] + step).toFixed(6)))
  }
  return ticks
}

export function stripLeadingFlags(text) {
  return String(text || '')
    .replace(/^[\u{1F1E6}-\u{1F1FF}\u{1F3F4}\u{E0061}-\u{E007F}\s]+/gu, '')
    .trim()
}

export function SciChartSwitcher({ tabs }) {
  const [activeId, setActiveId] = useState(tabs[0]?.id)
  const current = tabs.find((t) => t.id === activeId) || tabs[0]

  return (
    <div style={{ marginBottom: 32 }}>
      <div
        className="toolbar"
        style={{ padding: '0 0 12px', marginBottom: 18, borderBottom: '1px solid var(--hairline)' }}
      >
        <div className="tab-group" style={{ gap: '4px 22px' }}>
          {tabs.map((t) => (
            <button
              key={t.id}
              className={`tab-btn ${current.id === t.id ? 'active' : ''}`}
              onClick={() => setActiveId(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>
        {current.meta && <span className="section-bar-meta">{current.meta}</span>}
      </div>
      {current.render()}
    </div>
  )
}

export function SciHorizontalBarChart({
  data,
  xLabel = '人数',
  maxValue,
  tickValues,
  color = MORANDI.slateBlue,
  colorFn,
  valueFormatter = (d) => `${d.value}`,
  labelWidth = 112,
  rightPad = 76,
  rowHeight = 32,
  barHeight = 16,
  width = 960,
  ariaLabel,
}) {
  const computedMax = maxValue ?? Math.max(...data.map((d) => d.value), 1)
  const ticks = tickValues ?? niceTicks(computedMax, 5)
  const domainMax = Math.max(computedMax, ticks[ticks.length - 1])

  const pad = { top: 8, right: rightPad, bottom: 44, left: labelWidth }
  const innerW = width - pad.left - pad.right
  const innerH = data.length * rowHeight
  const H = pad.top + innerH + pad.bottom
  const xOf = (v) => pad.left + (v / domainMax) * innerW

  return (
    <svg
      viewBox={`0 0 ${width} ${H}`}
      style={{ width: '100%', height: 'auto', display: 'block' }}
      role="img"
      aria-label={ariaLabel || xLabel}
    >
      {ticks
        .filter((t) => t > 0)
        .map((t) => (
          <line
            key={`grid-${t}`}
            x1={xOf(t)}
            y1={pad.top}
            x2={xOf(t)}
            y2={pad.top + innerH}
            stroke={MORANDI.grid}
            strokeWidth="0.8"
            strokeDasharray="2 3"
          />
        ))}

      {data.map((d, i) => {
        const cy = pad.top + i * rowHeight + rowHeight / 2
        const barW = Math.max(0, (d.value / domainMax) * innerW)
        const fill = colorFn ? colorFn(d, i) : d.color || color
        return (
          <g key={d.label}>
            <text
              x={pad.left - 12}
              y={cy + 4.5}
              textAnchor="end"
              fontSize="12.5"
              fill={MORANDI.charcoal}
              fontFamily="var(--font-sans)"
            >
              {stripLeadingFlags(d.label)}
            </text>
            <rect
              x={pad.left}
              y={cy - barHeight / 2}
              width={barW}
              height={barHeight}
              rx="0"
              fill={fill}
            />
            <text
              x={pad.left + barW + 8}
              y={cy + 4.2}
              fontSize="12"
              fontWeight="600"
              fill={MORANDI.charcoal}
              fontFamily="var(--font-mono)"
            >
              {valueFormatter(d)}
            </text>
          </g>
        )
      })}

      {/* L-shaped axes */}
      <line
        x1={pad.left}
        y1={pad.top}
        x2={pad.left}
        y2={pad.top + innerH}
        stroke={MORANDI.charcoal}
        strokeWidth="1.1"
      />
      <line
        x1={pad.left}
        y1={pad.top + innerH}
        x2={pad.left + innerW}
        y2={pad.top + innerH}
        stroke={MORANDI.charcoal}
        strokeWidth="1.1"
      />

      {ticks.map((t) => (
        <g key={`tick-${t}`}>
          <line
            x1={xOf(t)}
            y1={pad.top + innerH}
            x2={xOf(t)}
            y2={pad.top + innerH + 5}
            stroke={MORANDI.charcoal}
            strokeWidth="1"
          />
          <text
            x={xOf(t)}
            y={pad.top + innerH + 19}
            textAnchor="middle"
            fontSize="11.5"
            fill="var(--muted)"
            fontFamily="var(--font-mono)"
          >
            {t}
          </text>
        </g>
      ))}

      <text
        x={pad.left + innerW / 2}
        y={H - 4}
        textAnchor="middle"
        fontSize="12"
        fill="var(--muted)"
        fontFamily="var(--font-sans)"
      >
        {xLabel}
      </text>
    </svg>
  )
}

export function SciStackedBarChart({
  data,
  series,
  xLabel = '人数',
  labelWidth = 104,
  rightPad = 48,
  rowHeight = 40,
  barHeight = 18,
  width = 960,
  ariaLabel,
}) {
  const maxTotal = Math.max(
    ...data.map((d) => series.reduce((acc, s) => acc + (d[s.key] || 0), 0)),
    1
  )
  const ticks = niceTicks(maxTotal, 5)
  const domainMax = Math.max(maxTotal, ticks[ticks.length - 1])

  const legendH = 28
  const pad = { top: legendH + 8, right: rightPad, bottom: 44, left: labelWidth }
  const innerW = width - pad.left - pad.right
  const innerH = data.length * rowHeight
  const H = pad.top + innerH + pad.bottom
  const xOf = (v) => pad.left + (v / domainMax) * innerW

  return (
    <svg
      viewBox={`0 0 ${width} ${H}`}
      style={{ width: '100%', height: 'auto', display: 'block' }}
      role="img"
      aria-label={ariaLabel || xLabel}
    >
      <g transform={`translate(${pad.left}, 14)`}>
        {series.map((s, idx) => (
          <g key={s.key} transform={`translate(${idx * 116}, 0)`}>
            <rect x="0" y="-8" width="10" height="10" rx="0" fill={s.color} />
            <text
              x="16"
              y="1"
              fontSize="12"
              fill={MORANDI.charcoal}
              fontFamily="var(--font-sans)"
            >
              {s.label}
            </text>
          </g>
        ))}
      </g>

      {ticks
        .filter((t) => t > 0)
        .map((t) => (
          <line
            key={`grid-${t}`}
            x1={xOf(t)}
            y1={pad.top}
            x2={xOf(t)}
            y2={pad.top + innerH}
            stroke={MORANDI.grid}
            strokeWidth="0.8"
            strokeDasharray="2 3"
          />
        ))}

      {data.map((d, i) => {
        const cy = pad.top + i * rowHeight + rowHeight / 2
        let acc = 0
        const total = series.reduce((sum, s) => sum + (d[s.key] || 0), 0)
        return (
          <g key={d.label}>
            <text
              x={pad.left - 12}
              y={cy + 4.5}
              textAnchor="end"
              fontSize="12.5"
              fill={MORANDI.charcoal}
              fontFamily="var(--font-sans)"
            >
              {stripLeadingFlags(d.label)}
            </text>
            {series.map((s) => {
              const val = d[s.key] || 0
              if (val <= 0) return null
              const x0 = xOf(acc)
              const w = (val / domainMax) * innerW
              acc += val
              return (
                <rect
                  key={s.key}
                  x={x0}
                  y={cy - barHeight / 2}
                  width={w}
                  height={barHeight}
                  rx="0"
                  fill={s.color}
                />
              )
            })}
            <text
              x={xOf(total) + 8}
              y={cy + 4.2}
              fontSize="12"
              fontWeight="600"
              fill={MORANDI.charcoal}
              fontFamily="var(--font-mono)"
            >
              {total}
            </text>
          </g>
        )
      })}

      {/* L-shaped axes */}
      <line
        x1={pad.left}
        y1={pad.top}
        x2={pad.left}
        y2={pad.top + innerH}
        stroke={MORANDI.charcoal}
        strokeWidth="1.1"
      />
      <line
        x1={pad.left}
        y1={pad.top + innerH}
        x2={pad.left + innerW}
        y2={pad.top + innerH}
        stroke={MORANDI.charcoal}
        strokeWidth="1.1"
      />

      {ticks.map((t) => (
        <g key={`tick-${t}`}>
          <line
            x1={xOf(t)}
            y1={pad.top + innerH}
            x2={xOf(t)}
            y2={pad.top + innerH + 5}
            stroke={MORANDI.charcoal}
            strokeWidth="1"
          />
          <text
            x={xOf(t)}
            y={pad.top + innerH + 19}
            textAnchor="middle"
            fontSize="11.5"
            fill="var(--muted)"
            fontFamily="var(--font-mono)"
          >
            {t}
          </text>
        </g>
      ))}

      <text
        x={pad.left + innerW / 2}
        y={H - 4}
        textAnchor="middle"
        fontSize="12"
        fill="var(--muted)"
        fontFamily="var(--font-sans)"
      >
        {xLabel}
      </text>
    </svg>
  )
}

export function SciVerticalHistogram({
  bins,
  yLabel = '人数',
  xLabel = '',
  color = MORANDI.sageTeal,
  width = 960,
  height = 290,
  labelFontSize = 12,
  ariaLabel,
}) {
  const maxVal = Math.max(...bins.map((b) => b.value), 1)
  const ticks = niceTicks(maxVal, 4)
  const domainMax = Math.max(maxVal, ticks[ticks.length - 1])

  const pad = { top: 24, right: 24, bottom: xLabel ? 56 : 36, left: 54 }
  const innerW = width - pad.left - pad.right
  const innerH = height - pad.top - pad.bottom
  const yOf = (v) => pad.top + innerH - (v / domainMax) * innerH
  const slotW = innerW / bins.length
  const barW = Math.min(76, slotW * 0.48)

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      style={{ width: '100%', height: 'auto', display: 'block' }}
      role="img"
      aria-label={ariaLabel || yLabel}
    >
      {ticks
        .filter((t) => t > 0)
        .map((t) => (
          <line
            key={`grid-${t}`}
            x1={pad.left}
            y1={yOf(t)}
            x2={pad.left + innerW}
            y2={yOf(t)}
            stroke={MORANDI.grid}
            strokeWidth="0.8"
            strokeDasharray="2 3"
          />
        ))}

      {bins.map((b, i) => {
        const cx = pad.left + i * slotW + slotW / 2
        const topY = yOf(b.value)
        const h = pad.top + innerH - topY
        return (
          <g key={b.label}>
            <rect
              x={cx - barW / 2}
              y={topY}
              width={barW}
              height={Math.max(0, h)}
              rx="0"
              fill={b.color || color}
            />
            <text
              x={cx}
              y={topY - 7}
              textAnchor="middle"
              fontSize="12"
              fontWeight="600"
              fill={MORANDI.charcoal}
              fontFamily="var(--font-mono)"
            >
              {b.value}
            </text>
            <line
              x1={cx}
              y1={pad.top + innerH}
              x2={cx}
              y2={pad.top + innerH + 5}
              stroke={MORANDI.charcoal}
              strokeWidth="1"
            />
            <text
              x={cx}
              y={pad.top + innerH + 20}
              textAnchor="middle"
              fontSize={labelFontSize}
              fill={MORANDI.charcoal}
              fontFamily={labelFontSize <= 10.5 ? 'var(--font-mono)' : 'var(--font-sans)'}
            >
              {stripLeadingFlags(b.label)}
            </text>
          </g>
        )
      })}

      {/* L-shaped axes */}
      <line
        x1={pad.left}
        y1={pad.top}
        x2={pad.left}
        y2={pad.top + innerH}
        stroke={MORANDI.charcoal}
        strokeWidth="1.1"
      />
      <line
        x1={pad.left}
        y1={pad.top + innerH}
        x2={pad.left + innerW}
        y2={pad.top + innerH}
        stroke={MORANDI.charcoal}
        strokeWidth="1.1"
      />

      {ticks.map((t) => (
        <g key={`ytick-${t}`}>
          <line
            x1={pad.left - 5}
            y1={yOf(t)}
            x2={pad.left}
            y2={yOf(t)}
            stroke={MORANDI.charcoal}
            strokeWidth="1"
          />
          <text
            x={pad.left - 10}
            y={yOf(t) + 4}
            textAnchor="end"
            fontSize="11.5"
            fill="var(--muted)"
            fontFamily="var(--font-mono)"
          >
            {t}
          </text>
        </g>
      ))}

      <text
        x={16}
        y={pad.top + innerH / 2}
        textAnchor="middle"
        fontSize="12"
        fill="var(--muted)"
        fontFamily="var(--font-sans)"
        transform={`rotate(-90, 16, ${pad.top + innerH / 2})`}
      >
        {yLabel}
      </text>

      {xLabel && (
        <text
          x={pad.left + innerW / 2}
          y={height - 6}
          textAnchor="middle"
          fontSize="12"
          fill="var(--muted)"
          fontFamily="var(--font-sans)"
        >
          {xLabel}
        </text>
      )}
    </svg>
  )
}

export function SciBarLineChart({
  points,
  yLabel = '人数',
  xLabel = '',
  barColor = MORANDI.slateBlue,
  lineColor = MORANDI.charcoal,
  width = 960,
  height = 295,
  labelFontSize = 10.5,
  ariaLabel,
}) {
  const maxVal = Math.max(...points.map((p) => p.value), 1)
  const ticks = niceTicks(maxVal, 4)
  const domainMax = Math.max(maxVal, ticks[ticks.length - 1])

  const pad = { top: 28, right: 24, bottom: xLabel ? 56 : 36, left: 54 }
  const innerW = width - pad.left - pad.right
  const innerH = height - pad.top - pad.bottom
  const yOf = (v) => pad.top + innerH - (v / domainMax) * innerH
  const slotW = innerW / points.length
  const barW = Math.min(46, slotW * 0.46)

  const coords = points.map((p, i) => ({
    ...p,
    cx: pad.left + i * slotW + slotW / 2,
    cy: yOf(p.value),
  }))

  const polylinePoints = coords.map((c) => `${c.cx.toFixed(1)},${c.cy.toFixed(1)}`).join(' ')

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      style={{ width: '100%', height: 'auto', display: 'block' }}
      role="img"
      aria-label={ariaLabel || yLabel}
    >
      {ticks
        .filter((t) => t > 0)
        .map((t) => (
          <line
            key={`grid-${t}`}
            x1={pad.left}
            y1={yOf(t)}
            x2={pad.left + innerW}
            y2={yOf(t)}
            stroke={MORANDI.grid}
            strokeWidth="0.8"
            strokeDasharray="2 3"
          />
        ))}

      {/* Muted histogram bars */}
      {coords.map((c) => {
        const h = pad.top + innerH - c.cy
        return (
          <rect
            key={`bar-${c.label}`}
            x={c.cx - barW / 2}
            y={c.cy}
            width={barW}
            height={Math.max(0, h)}
            rx="0"
            fill={c.barColor || barColor}
            fillOpacity="0.28"
          />
        )
      })}

      {/* Trend polyline */}
      <polyline
        fill="none"
        stroke={lineColor}
        strokeWidth="2"
        strokeLinejoin="miter"
        points={polylinePoints}
      />

      {/* Data nodes + value labels + x ticks */}
      {coords.map((c) => (
        <g key={`pt-${c.label}`}>
          <circle
            cx={c.cx}
            cy={c.cy}
            r="4.2"
            fill={c.nodeFill || '#FFFFFF'}
            stroke={c.nodeStroke || lineColor}
            strokeWidth="2"
          />
          <text
            x={c.cx}
            y={c.cy - 10}
            textAnchor="middle"
            fontSize="11.5"
            fontWeight="600"
            fill={c.nodeStroke || MORANDI.charcoal}
            fontFamily="var(--font-mono)"
          >
            {c.value}
          </text>
          <line
            x1={c.cx}
            y1={pad.top + innerH}
            x2={c.cx}
            y2={pad.top + innerH + 5}
            stroke={MORANDI.charcoal}
            strokeWidth="1"
          />
          <text
            x={c.cx}
            y={pad.top + innerH + 20}
            textAnchor="middle"
            fontSize={labelFontSize}
            fill={MORANDI.charcoal}
            fontFamily={labelFontSize <= 10.5 ? 'var(--font-mono)' : 'var(--font-sans)'}
          >
            {stripLeadingFlags(c.label)}
          </text>
        </g>
      ))}

      {/* L-shaped axes */}
      <line
        x1={pad.left}
        y1={pad.top}
        x2={pad.left}
        y2={pad.top + innerH}
        stroke={MORANDI.charcoal}
        strokeWidth="1.1"
      />
      <line
        x1={pad.left}
        y1={pad.top + innerH}
        x2={pad.left + innerW}
        y2={pad.top + innerH}
        stroke={MORANDI.charcoal}
        strokeWidth="1.1"
      />

      {ticks.map((t) => (
        <g key={`ytick-${t}`}>
          <line
            x1={pad.left - 5}
            y1={yOf(t)}
            x2={pad.left}
            y2={yOf(t)}
            stroke={MORANDI.charcoal}
            strokeWidth="1"
          />
          <text
            x={pad.left - 10}
            y={yOf(t) + 4}
            textAnchor="end"
            fontSize="11.5"
            fill="var(--muted)"
            fontFamily="var(--font-mono)"
          >
            {t}
          </text>
        </g>
      ))}

      <text
        x={16}
        y={pad.top + innerH / 2}
        textAnchor="middle"
        fontSize="12"
        fill="var(--muted)"
        fontFamily="var(--font-sans)"
        transform={`rotate(-90, 16, ${pad.top + innerH / 2})`}
      >
        {yLabel}
      </text>

      {xLabel && (
        <text
          x={pad.left + innerW / 2}
          y={height - 6}
          textAnchor="middle"
          fontSize="12"
          fill="var(--muted)"
          fontFamily="var(--font-sans)"
        >
          {xLabel}
        </text>
      )}
    </svg>
  )
}
