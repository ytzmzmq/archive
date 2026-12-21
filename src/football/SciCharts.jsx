// Publication-grade SVG charts following local sci-figure-studio design tokens:
// - Morandi low-saturation academic palette (#4A6FA5, #5B8E7D, #C06C54, #C69C53, #7D5A7B, #7F8C8D)
// - 0px square geometry, zero drop shadows, zero tinted boxes
// - Crisp L-shaped axes (#2C3E50) with outward tick marks and tabular numerals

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

function niceTicks(maxVal, targetCount = 4) {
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

export function SciHorizontalBarChart({
  data,
  xLabel = '人数',
  maxValue,
  tickValues,
  color = MORANDI.slateBlue,
  colorFn,
  valueFormatter = (d) => `${d.value}`,
  labelWidth = 96,
  rightPad = 56,
  rowHeight = 25,
  barHeight = 14,
  width = 520,
  ariaLabel,
}) {
  const computedMax = maxValue ?? Math.max(...data.map((d) => d.value), 1)
  const ticks = tickValues ?? niceTicks(computedMax, 4)
  const domainMax = Math.max(computedMax, ticks[ticks.length - 1])

  const pad = { top: 10, right: rightPad, bottom: 38, left: labelWidth }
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
      {/* Subtle vertical reference grid */}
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
            strokeWidth="0.75"
            strokeDasharray="2 3"
          />
        ))}

      {/* Bars */}
      {data.map((d, i) => {
        const cy = pad.top + i * rowHeight + rowHeight / 2
        const barW = Math.max(0, (d.value / domainMax) * innerW)
        const fill = colorFn ? colorFn(d, i) : d.color || color
        return (
          <g key={d.label}>
            <text
              x={pad.left - 9}
              y={cy + 4}
              textAnchor="end"
              fontSize="11.5"
              fill={MORANDI.charcoal}
              fontFamily="var(--font-sans)"
            >
              {d.label}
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
              x={pad.left + barW + 6}
              y={cy + 3.8}
              fontSize="11"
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
        strokeWidth="1"
      />
      <line
        x1={pad.left}
        y1={pad.top + innerH}
        x2={pad.left + innerW}
        y2={pad.top + innerH}
        stroke={MORANDI.charcoal}
        strokeWidth="1"
      />

      {/* Outward X ticks */}
      {ticks.map((t) => (
        <g key={`tick-${t}`}>
          <line
            x1={xOf(t)}
            y1={pad.top + innerH}
            x2={xOf(t)}
            y2={pad.top + innerH + 4}
            stroke={MORANDI.charcoal}
            strokeWidth="0.9"
          />
          <text
            x={xOf(t)}
            y={pad.top + innerH + 17}
            textAnchor="middle"
            fontSize="10.5"
            fill="var(--muted)"
            fontFamily="var(--font-mono)"
          >
            {t}
          </text>
        </g>
      ))}

      {/* X-axis title */}
      <text
        x={pad.left + innerW / 2}
        y={H - 4}
        textAnchor="middle"
        fontSize="11"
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
  labelWidth = 96,
  rightPad = 42,
  rowHeight = 32,
  barHeight = 16,
  width = 520,
  ariaLabel,
}) {
  const maxTotal = Math.max(
    ...data.map((d) => series.reduce((acc, s) => acc + (d[s.key] || 0), 0)),
    1
  )
  const ticks = niceTicks(maxTotal, 4)
  const domainMax = Math.max(maxTotal, ticks[ticks.length - 1])

  const legendH = 26
  const pad = { top: legendH + 6, right: rightPad, bottom: 38, left: labelWidth }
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
      {/* Inline top legend (square swatches, zero rounded badges) */}
      <g transform={`translate(${pad.left}, 12)`}>
        {series.map((s, idx) => {
          const offsetX = idx * 102
          return (
            <g key={s.key} transform={`translate(${offsetX}, 0)`}>
              <rect x="0" y="-7" width="9" height="9" rx="0" fill={s.color} />
              <text
                x="14"
                y="1"
                fontSize="11"
                fill={MORANDI.charcoal}
                fontFamily="var(--font-sans)"
              >
                {s.label}
              </text>
            </g>
          )
        })}
      </g>

      {/* Subtle vertical reference grid */}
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
            strokeWidth="0.75"
            strokeDasharray="2 3"
          />
        ))}

      {/* Stacked bars */}
      {data.map((d, i) => {
        const cy = pad.top + i * rowHeight + rowHeight / 2
        let acc = 0
        const total = series.reduce((sum, s) => sum + (d[s.key] || 0), 0)
        return (
          <g key={d.label}>
            <text
              x={pad.left - 9}
              y={cy + 4}
              textAnchor="end"
              fontSize="11.5"
              fill={MORANDI.charcoal}
              fontFamily="var(--font-sans)"
            >
              {d.label}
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
              x={xOf(total) + 6}
              y={cy + 3.8}
              fontSize="11"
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
        strokeWidth="1"
      />
      <line
        x1={pad.left}
        y1={pad.top + innerH}
        x2={pad.left + innerW}
        y2={pad.top + innerH}
        stroke={MORANDI.charcoal}
        strokeWidth="1"
      />

      {/* Outward X ticks */}
      {ticks.map((t) => (
        <g key={`tick-${t}`}>
          <line
            x1={xOf(t)}
            y1={pad.top + innerH}
            x2={xOf(t)}
            y2={pad.top + innerH + 4}
            stroke={MORANDI.charcoal}
            strokeWidth="0.9"
          />
          <text
            x={xOf(t)}
            y={pad.top + innerH + 17}
            textAnchor="middle"
            fontSize="10.5"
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
        fontSize="11"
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
  width = 520,
  height = 280,
  ariaLabel,
}) {
  const maxVal = Math.max(...bins.map((b) => b.value), 1)
  const ticks = niceTicks(maxVal, 4)
  const domainMax = Math.max(maxVal, ticks[ticks.length - 1])

  const pad = { top: 22, right: 18, bottom: xLabel ? 52 : 34, left: 46 }
  const innerW = width - pad.left - pad.right
  const innerH = height - pad.top - pad.bottom
  const yOf = (v) => pad.top + innerH - (v / domainMax) * innerH
  const slotW = innerW / bins.length
  const barW = Math.min(54, slotW * 0.62)

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      style={{ width: '100%', height: 'auto', display: 'block' }}
      role="img"
      aria-label={ariaLabel || yLabel}
    >
      {/* Subtle horizontal reference grid */}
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
            strokeWidth="0.75"
            strokeDasharray="2 3"
          />
        ))}

      {/* Vertical bars */}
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
              y={topY - 6}
              textAnchor="middle"
              fontSize="11"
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
              y2={pad.top + innerH + 4}
              stroke={MORANDI.charcoal}
              strokeWidth="0.9"
            />
            <text
              x={cx}
              y={pad.top + innerH + 17}
              textAnchor="middle"
              fontSize="10.5"
              fill={MORANDI.charcoal}
              fontFamily="var(--font-sans)"
            >
              {b.label}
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
        strokeWidth="1"
      />
      <line
        x1={pad.left}
        y1={pad.top + innerH}
        x2={pad.left + innerW}
        y2={pad.top + innerH}
        stroke={MORANDI.charcoal}
        strokeWidth="1"
      />

      {/* Outward Y ticks */}
      {ticks.map((t) => (
        <g key={`ytick-${t}`}>
          <line
            x1={pad.left - 4}
            y1={yOf(t)}
            x2={pad.left}
            y2={yOf(t)}
            stroke={MORANDI.charcoal}
            strokeWidth="0.9"
          />
          <text
            x={pad.left - 8}
            y={yOf(t) + 3.5}
            textAnchor="end"
            fontSize="10.5"
            fill="var(--muted)"
            fontFamily="var(--font-mono)"
          >
            {t}
          </text>
        </g>
      ))}

      {/* Y-axis label */}
      <text
        x={14}
        y={pad.top + innerH / 2}
        textAnchor="middle"
        fontSize="11"
        fill="var(--muted)"
        fontFamily="var(--font-sans)"
        transform={`rotate(-90, 14, ${pad.top + innerH / 2})`}
      >
        {yLabel}
      </text>

      {/* X-axis label */}
      {xLabel && (
        <text
          x={pad.left + innerW / 2}
          y={height - 6}
          textAnchor="middle"
          fontSize="11"
          fill="var(--muted)"
          fontFamily="var(--font-sans)"
        >
          {xLabel}
        </text>
      )}
    </svg>
  )
}
