import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '左右两棵完全相同的树状迷宫对照：左树广度优先如水波一圈圈向外扩散，同一层节点同时点亮；右树深度优先如探险红线一口气扎到树底再折返探查下一枝。'
export const beats = [[0, 0], [2, .24], [4, .54], [6, .78]]

function lerp(a, b, t) {
  return a + (b - a) * t
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { paint, box, oval, grad } = b

  // Warm paper backdrop + wooden tabletop
  box(0, 0, 640, 330, 0, grad(0, 0, 0, 330, '#ddeae2', '#f2efe0'))
  box(0, 330, 640, 70, 0, '#eadcc3')
  paint('M0 330H640', null, '#d4c3a4', 2)

  // Two identical framed panels
  const py = 24, pw = 284, ph = 294
  const lx = 24, rx = 332
  box(lx + 4, py + 5, pw, ph, 14, '#8c765822')
  box(lx, py, pw, ph, 14, paper, ink, 2.6)
  box(rx + 4, py + 5, pw, ph, 14, '#8c765822')
  box(rx, py, pw, ph, 14, paper, ink, 2.6)

  // Shared tree topology (7 nodes, 3 clean levels)
  const rel = [
    [0, 76, 0],     // 0: root
    [-62, 160, 1],  // 1: L
    [62, 160, 1],   // 2: R
    [-96, 250, 2],  // 3: LL
    [-28, 250, 2],  // 4: LR
    [28, 250, 2],   // 5: RL
    [96, 250, 2],   // 6: RR
  ]
  const edges = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]]

  // =========================================================================
  // LEFT PANEL: BFS (Concentric Ripple Waves, Simultaneous Layer Lighting)
  // =========================================================================
  const lcx = lx + pw / 2 // 166
  const bfsPos = rel.map(([dx, y, lv]) => [lcx + dx, y, lv])

  const w0 = ease(0.04, 0.16, p) // Root lights up
  const w1 = ease(0.22, 0.42, p) // Wave expands to Lv 1 (both nodes light together)
  const w2 = ease(0.48, 0.72, p) // Wave expands to Lv 2 (all 4 leaves light together)

  // Clipped concentric ripple rings radiating from root
  ctx.save()
  ctx.beginPath()
  ctx.roundRect(lx + 2, py + 2, pw - 4, ph - 4, 12)
  ctx.clip()

  const rRootX = bfsPos[0][0], rRootY = bfsPos[0][1]
  // Horizontal subtle layer bands once reached
  if (w1 > 0.2) {
    ctx.save()
    ctx.globalAlpha = ease(0.26, 0.42, p) * 0.16
    box(lx + 14, 142, pw - 28, 36, 18, teal)
    ctx.restore()
  }
  if (w2 > 0.2) {
    ctx.save()
    ctx.globalAlpha = ease(0.54, 0.72, p) * 0.16
    box(lx + 14, 232, pw - 28, 36, 18, gold)
    ctx.restore()
  }

  // Concentric ripple arcs
  if (w0 > 0.01) {
    ctx.save()
    ctx.globalAlpha = 0.45 * w0
    oval(rRootX, rRootY, 34 * w0, 34 * w0, null, teal, 2.4)
    ctx.restore()
  }
  if (w1 > 0.01) {
    const r1 = lerp(34, 108, w1)
    ctx.save()
    ctx.globalAlpha = 0.52
    oval(rRootX, rRootY, r1, r1, null, teal, 2.6)
    ctx.restore()
  }
  if (w2 > 0.01) {
    const r2 = lerp(108, 202, w2)
    ctx.save()
    ctx.globalAlpha = 0.48
    oval(rRootX, rRootY, r2, r2, null, '#32877c', 2.4)
    ctx.restore()
  }
  ctx.restore()

  // BFS Tree edges
  edges.forEach(([u, v]) => {
    const targetLv = bfsPos[v][2]
    const active = targetLv === 1 ? w1 > 0.55 : w2 > 0.55
    paint(
      `M${bfsPos[u][0]} ${bfsPos[u][1]}L${bfsPos[v][0]} ${bfsPos[v][1]}`,
      null,
      active ? teal : '#c9bca0',
      active ? 3.8 : 2.8
    )
  })

  // BFS Nodes
  bfsPos.forEach(([nx, ny, lv]) => {
    const lit = lv === 0 ? w0 : lv === 1 ? ease(0.32, 0.44, p) : ease(0.60, 0.72, p)
    const fill = lit > 0.35
      ? (lv === 0 ? '#246b62' : lv === 1 ? teal : gold)
      : '#f4ecd8'
    oval(nx, ny, 16, 16, fill, ink, lit > 0.35 ? 2.8 : 2.2)
    if (lit > 0.4) {
      oval(nx - 4, ny - 4, 3.6, 3.6, '#ffffff80')
    }
  })

  // =========================================================================
  // RIGHT PANEL: DFS (Single Explorer Thread Plunging Deep & Backtracking)
  // =========================================================================
  const rcx = rx + pw / 2 // 474
  const dfsPos = rel.map(([dx, y, lv]) => [rcx + dx, y, lv])

  // Base faint tree edges
  edges.forEach(([u, v]) => {
    paint(`M${dfsPos[u][0]} ${dfsPos[u][1]}L${dfsPos[v][0]} ${dfsPos[v][1]}`, null, '#cfc3a9', 2.8)
  })

  // DFS journey segments (complete by p = 0.74, leaving leaf 6 unvisited at p = 0.78 for clear contrast!)
  // [from, to, isBacktrack]
  const segs = [
    [0, 1, false], // 0: dive left
    [1, 3, false], // 1: plunge to bottom LL!
    [3, 1, true],  // 2: backtrack up from LL
    [1, 4, false], // 3: plunge to LR!
    [4, 1, true],  // 4: backtrack up from LR
    [1, 0, true],  // 5: backtrack to root
    [0, 2, false], // 6: dive right branch
    [2, 5, false], // 7: plunge to RL!
  ]
  const totalSegs = segs.length
  const prog = ease(0.06, 0.74, p) * totalSegs
  const visited = new Set([0])

  let headX = dfsPos[0][0]
  let headY = dfsPos[0][1]

  segs.forEach(([u, v, back], idx) => {
    const segT = Math.max(0, Math.min(1, prog - idx))
    if (segT <= 0) return
    if (segT >= 0.85) visited.add(v)

    const [x1, y1] = dfsPos[u]
    const [x2, y2] = dfsPos[v]

    if (!back) {
      // Bold solid red plunge thread
      const ex = lerp(x1, x2, segT)
      const ey = lerp(y1, y2, segT)
      paint(`M${x1} ${y1}L${ex} ${ey}`, null, red, 4.6)
      // Mid-segment downward chevron cue
      if (segT > 0.65) {
        const mx = (x1 + x2) / 2
        const my = (y1 + y2) / 2
        const ang = Math.atan2(y2 - y1, x2 - x1)
        ctx.save()
        ctx.translate(mx, my)
        ctx.rotate(ang)
        paint('M-5 -5L4 0L-5 5', null, paper, 2.4)
        ctx.restore()
      }
      if (prog >= idx && prog <= idx + 1) {
        headX = ex
        headY = ey
      }
    } else {
      // Curved dashed gold backtrack arc offset slightly outward so it never hides the red dive line
      const dx = x2 - x1, dy = y2 - y1
      const len = Math.hypot(dx, dy) || 1
      const nx = (-dy / len) * 20
      const ny = (dx / len) * 20
      const cx = (x1 + x2) / 2 + nx
      const cy = (y1 + y2) / 2 + ny

      ctx.save()
      ctx.setLineDash([5, 4])
      ctx.strokeStyle = gold
      ctx.lineWidth = 3
      ctx.beginPath()
      const steps = 16
      const maxS = Math.max(1, Math.round(steps * segT))
      for (let s = 0; s <= maxS; s++) {
        const t = (s / steps) * (segT / (maxS / steps))
        const mt = 1 - t
        const bx = mt * mt * x1 + 2 * mt * t * cx + t * t * x2
        const by = mt * mt * y1 + 2 * mt * t * cy + t * t * y2
        if (s === 0) ctx.moveTo(bx, by)
        else ctx.lineTo(bx, by)
      }
      ctx.stroke()
      ctx.restore()

      if (prog >= idx && prog <= idx + 1) {
        const mt = 1 - segT
        headX = mt * mt * x1 + 2 * mt * segT * cx + segT * segT * x2
        headY = mt * mt * y1 + 2 * mt * segT * cy + segT * segT * y2
      }
    }
  })

  if (prog >= totalSegs) {
    headX = dfsPos[5][0]
    headY = dfsPos[5][1]
  }

  // DFS Nodes
  dfsPos.forEach(([nx, ny], i) => {
    const isVis = visited.has(i)
    const isCurrent = prog >= totalSegs && i === 5
    const fill = isCurrent ? gold : isVis ? red : '#f4ecd8'
    oval(nx, ny, 16, 16, fill, ink, isVis ? 2.8 : 2.2)
    if (isVis) {
      oval(nx - 4, ny - 4, 3.6, 3.6, '#ffffff77')
    }
  })

  // Animated explorer beacon bead
  oval(headX, headY, 9.5, 9.5, gold, ink, 2.4)
  oval(headX, headY, 3.5, 3.5, paper)

  // Tabletop summary emblems (left: concentric ripple arcs, right: vertical dive & U-turn ribbon)
  const ty = 374
  // Left emblem: 3 concentric ripple arcs
  paint(`M${lcx - 14} ${ty}A14 14 0 0 1 ${lcx + 14} ${ty}`, null, teal, 2.8)
  paint(`M${lcx - 26} ${ty}A26 26 0 0 1 ${lcx + 26} ${ty}`, null, teal, 2.4)
  paint(`M${lcx - 38} ${ty}A38 38 0 0 1 ${lcx + 38} ${ty}`, null, gold, 2.2)
  oval(lcx, ty, 4, 4, ink)

  // Right emblem: deep hairpin dive-and-backtrack ribbon
  paint(
    `M${rcx - 34} ${ty - 22}L${rcx - 20} ${ty + 4}L${rcx - 6} ${ty - 20}L${rcx + 8} ${ty + 4}L${rcx + 22} ${ty - 20}L${rcx + 34} ${ty + 2}`,
    null, red, 3.2
  )
  oval(rcx + 34, ty + 2, 5, 5, gold, ink, 2)
}
