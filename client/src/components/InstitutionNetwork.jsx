import { useMemo } from 'react'
import { useInView } from '../ui-hooks'

const WIDTH = 1000
const HEIGHT = 360
const PAD = 70

function layout(nodes) {
  const positions = new Map()
  const perRow = Math.ceil(nodes.length / 2)
  const usable = WIDTH - PAD * 2
  nodes.forEach((node, index) => {
    const row = index < perRow ? 0 : 1
    const indexInRow = row === 0 ? index : index - perRow
    const countInRow = row === 0 ? perRow : nodes.length - perRow
    const step = countInRow > 1 ? usable / (countInRow - 1) : 0
    const x =
      countInRow > 1
        ? PAD + indexInRow * step
        : WIDTH / 2
    const y = row === 0 ? 110 : HEIGHT - 110
    positions.set(node.slug, { x, y })
  })
  return positions
}

/**
 * Decorative relation graph for the institutions section.
 *
 * Lines exist only between slugs declared in the data (`related[]`) and
 * present in the current list. No relation is ever invented: with no
 * declared relation nothing is rendered at all.
 */
export default function InstitutionNetwork({ items = [] }) {
  const [ref, inView] = useInView({ threshold: 0.2, rootMargin: '0px' })

  const { nodes, edges, positions } = useMemo(() => {
    const valid = (items || []).filter((item) => item?.slug)
    const bySlug = new Map(valid.map((item) => [item.slug, item]))
    const seen = new Set()
    const pairs = []

    valid.forEach((item) => {
      const related = Array.isArray(item.related) ? item.related : []
      related.forEach((slug) => {
        if (!slug || slug === item.slug) return
        if (!bySlug.has(slug)) return
        const key = [item.slug, slug].sort().join('|')
        if (seen.has(key)) return
        seen.add(key)
        pairs.push([item.slug, slug])
      })
    })

    return {
      nodes: valid,
      edges: pairs,
      positions: layout(valid),
    }
  }, [items])

  if (nodes.length < 2 || edges.length === 0) return null

  return (
    <div className="inst-network-wrap" aria-hidden="true" ref={ref}>
      <svg
        className={`inst-network${inView ? ' is-drawn' : ''}`}
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="presentation"
        focusable="false"
      >
        <g className="inst-network-edges">
          {edges.map(([from, to], index) => {
            const a = positions.get(from)
            const b = positions.get(to)
            if (!a || !b) return null
            return (
              <line
                key={`${from}-${to}`}
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                pathLength="1"
                style={{ transitionDelay: `${index * 60}ms` }}
              />
            )
          })}
        </g>
        <g className="inst-network-nodes">
          {nodes.map((node) => {
            const point = positions.get(node.slug)
            if (!point) return null
            return (
              <g key={node.slug}>
                <circle className="halo" cx={point.x} cy={point.y} r={18} />
                <circle className="core" cx={point.x} cy={point.y} r={7} />
              </g>
            )
          })}
        </g>
      </svg>
    </div>
  )
}
