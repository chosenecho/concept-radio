import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '左侧是一张带有交错前置依赖箭头的有向无环图，每个节点上方小红点代表未解开的依赖数；随着入度归零的节点依次摘出并滑向右方，它们排成一条笔直向下的线性施工流水线，右侧所有依赖弧线全部顺向朝下，绝无逆行。'
export const beats = [[0, 0], [2, .26], [4, .52], [6, .78]]

function drawDirectedArrow(b, x1, y1, x2, y2, r1, r2, color, width = 2.2) {
  const { paint } = b
  const dx = x2 - x1, dy = y2 - y1
  const dist = Math.hypot(dx, dy) || 1
  const ux = dx / dist, uy = dy / dist
  const sx = x1 + ux * r1, sy = y1 + uy * r1
  const ex = x2 - ux * r2, ey = y2 - uy * r2
  paint(`M${sx.toFixed(1)} ${sy.toFixed(1)}L${ex.toFixed(1)} ${ey.toFixed(1)}`, null, color, width)
  const ang = Math.atan2(uy, ux)
  const head = 7.5
  const hx1 = ex - head * Math.cos(ang - 0.45)
  const hy1 = ey - head * Math.sin(ang - 0.45)
  const hx2 = ex - head * Math.cos(ang + 0.45)
  const hy2 = ey - head * Math.sin(ang + 0.45)
  paint(`M${hx1.toFixed(1)} ${hy1.toFixed(1)}L${ex.toFixed(1)} ${ey.toFixed(1)}L${hx2.toFixed(1)} ${hy2.toFixed(1)}`, null, color, width)
}

function drawTaskNode(b, x, y, r, style, alpha, ctx) {
  const { oval, paint } = b
  ctx.save()
  ctx.globalAlpha = alpha
  oval(x, y, r, r, style.fill, ink, 2.4)
  if (style.mark === 'dot') {
    oval(x, y, r * 0.36, r * 0.36, paper)
  } else if (style.mark === 'ring') {
    oval(x, y, r * 0.52, r * 0.52, null, paper, 2.2)
  } else if (style.mark === 'diamond') {
    const d = r * 0.48
    paint(`M${x} ${y - d}L${x + d} ${y}L${x} ${y + d}L${x - d} ${y}Z`, paper)
  } else if (style.mark === 'bar') {
    paint(`M${x - r * 0.45} ${y}H${x + r * 0.45}`, null, paper, 2.8)
  } else if (style.mark === 'cross') {
    const d = r * 0.4
    paint(`M${x - d} ${y}H${x + d}M${x} ${y - d}V${y + d}`, null, paper, 2.6)
  } else {
    oval(x, y, r * 0.45, r * 0.45, gold, ink, 1.5)
  }
  ctx.restore()
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { box, oval, grad, paint } = b

  // Warm editorial backdrop & desk
  box(0, 0, 640, 336, 0, grad(0, 0, 0, 336, '#ddeae2', '#f2efe0'))
  box(0, 336, 640, 64, 0, '#eadcc3')
  paint('M0 336H640', null, '#d4c3a4', 2)

  // Left panel: Intertwined DAG; Right panel: Forward-only Linear Pipeline
  box(24, 24, 276, 296, 16, paper, '#cbbca0', 2.4)
  box(336, 24, 280, 296, 16, paper, '#cbbca0', 2.4)

  // Bridge chevron between panels
  paint('M309 162L322 172L309 182', null, ink, 3)

  // 6 Task nodes in topological order 0..5
  const nodes = [
    { lx: 76, ly: 96, ry: 60, fill: teal, mark: 'dot', startP: 0.04, endP: 0.16 },
    { lx: 76, ly: 234, ry: 105, fill: gold, mark: 'dot', startP: 0.14, endP: 0.26 },
    { lx: 162, ly: 90, ry: 150, fill: '#4e9b90', mark: 'ring', startP: 0.26, endP: 0.38 },
    { lx: 162, ly: 204, ry: 195, fill: red, mark: 'diamond', startP: 0.38, endP: 0.50 },
    { lx: 248, ly: 124, ry: 240, fill: '#d98f26', mark: 'bar', startP: 0.50, endP: 0.62 },
    { lx: 248, ly: 246, ry: 285, fill: ink, mark: 'star', startP: 0.62, endP: 0.74 },
  ]
  const edges = [
    [0, 2], [0, 3], [1, 3], [2, 4], [3, 4], [3, 5], [4, 5],
  ]
  const railX = 408

  // ================= RIGHT PANEL: VERTICAL CONVEYOR RAIL & FORWARD-ONLY ARCS =================
  // Main vertical pipeline rail
  paint('M408 54V292', null, '#d6cbb4', 6)

  // Empty slot sockets on right rail
  nodes.forEach((n, i) => {
    oval(railX, n.ry, 15, 15, '#f2ead7', '#c7baa0', 2)
    if (i < nodes.length - 1) {
      // Crisp downward step arrow between consecutive slots
      const ay = (n.ry + nodes[i + 1].ry) / 2
      paint(`M${railX - 4} ${ay - 2}L${railX} ${ay + 4}L${railX + 4} ${ay - 2}`, null, teal, 2.2)
    }
  })

  // Forward-only dependency arcs on the right side of the rail (strictly downward!)
  edges.forEach(([a, c], idx) => {
    const arriveU = ease(nodes[c].endP - 0.04, nodes[c].endP + 0.04, p)
    if (arriveU <= 0.01) return
    const y1 = nodes[a].ry
    const y2 = nodes[c].ry
    const span = y2 - y1
    const bulge = 42 + span * 0.52 + (idx % 2) * 14
    const ctrlX = Math.min(596, railX + bulge)
    ctx.save()
    ctx.globalAlpha = arriveU * 0.88
    paint(
      `M${railX + 16} ${y1}Q${ctrlX.toFixed(1)} ${((y1 + y2) / 2).toFixed(1)} ${railX + 18} ${y2}`,
      null,
      teal,
      2.2
    )
    // Downward-entering arrowhead pointing strictly into the later slot
    paint(
      `M${railX + 25} ${y2 - 5}L${railX + 17} ${y2}L${railX + 24} ${y2 + 5}`,
      null,
      teal,
      2.2
    )
    ctx.restore()
  })

  // ================= LEFT PANEL: DAG EDGES & IN-DEGREE LOCKS =================
  edges.forEach(([a, c]) => {
    const released = ease(nodes[a].startP, nodes[a].startP + 0.08, p)
    const na = nodes[a], nc = nodes[c]
    if (released > 0.5) {
      ctx.save()
      ctx.globalAlpha = 0.25
      ctx.setLineDash([4, 5])
      paint(`M${na.lx} ${na.ly}L${nc.lx} ${nc.ly}`, null, '#7e8f8b', 1.8)
      ctx.setLineDash([])
      ctx.restore()
    } else {
      drawDirectedArrow(b, na.lx, na.ly, nc.lx, nc.ly, 16, 17, '#587872', 2.2)
    }
  })

  // Draw left ghosts, active sliding nodes, and remaining in-degree red lock pips
  nodes.forEach((n, idx) => {
    const moveU = ease(n.startP, n.endP, p)

    // Ghost ring left behind in the DAG once picked
    if (moveU > 0.05) {
      ctx.save()
      ctx.globalAlpha = 0.35
      ctx.setLineDash([4, 4])
      oval(n.lx, n.ly, 14, 14, null, '#8c9994', 1.8)
      ctx.setLineDash([])
      ctx.restore()
    }

    // Remaining in-degree count (how many prerequisites haven't been extracted yet)
    if (moveU < 0.05) {
      let inDeg = 0
      edges.forEach(([a, c]) => {
        if (c === idx && ease(nodes[a].startP, nodes[a].startP + 0.08, p) < 0.5) inDeg++
      })
      if (inDeg === 0) {
        // Unlocked zero-in-degree golden halo!
        oval(n.lx, n.ly, 21, 21, '#efae3933', gold, 2)
      } else {
        // Red lock pips above node representing blocking prerequisites
        for (let k = 0; k < inDeg; k++) {
          const px = n.lx + (k - (inDeg - 1) / 2) * 11
          oval(px, n.ly - 22, 4, 4, red, ink, 1.2)
        }
      }
    }

    // Current position (smooth arc slide from left DAG -> right pipeline slot)
    const cx = n.lx + (railX - n.lx) * moveU
    const cy = n.ly + (n.ry - n.ly) * moveU - Math.sin(moveU * Math.PI) * 18
    drawTaskNode(b, cx, cy, 14, n, 1, ctx)
  })

  // ================= DESK: LINEAR COMPLETION TRACK =================
  box(116, 356, 408, 22, 11, '#dfd3bc', ink, 2)
  nodes.forEach((n, i) => {
    const doneU = ease(n.endP - 0.04, n.endP + 0.02, p)
    const px = 148 + i * 68
    if (i < nodes.length - 1) {
      paint(`M${px + 14} 367H${px + 54}`, null, doneU > 0.5 ? teal : '#b7aa92', 2.4)
      paint(`M${px + 48} 363L${px + 54} 367L${px + 48} 371`, null, doneU > 0.5 ? teal : '#b7aa92', 2.2)
    }
    oval(px, 367, 8.5, 8.5, doneU > 0.5 ? n.fill : '#f2ead7', ink, 1.8)
  })
}
