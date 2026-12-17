import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '左侧均匀网络中每个节点连线数相近，打断其中一个节点后其余节点依然互相连通；右侧无标度网络由中央超级枢纽连着大片节点，打断边缘节点无碍，一旦击中中央枢纽，整张网络瞬间断成孤立碎片。'
export const beats = [[0, 0], [2, .28], [4, .54], [6, .78]]

function drawStrikeX(ctx, b, x, y, r, alpha) {
  if (alpha <= 0.01) return
  const { paint, oval } = b
  ctx.save()
  ctx.globalAlpha = alpha
  oval(x, y, r + 5, r + 5, '#fdf2ee', red, 2.4)
  const s = r * 0.62
  paint(`M${(x - s).toFixed(1)} ${(y - s).toFixed(1)}L${(x + s).toFixed(1)} ${(y + s).toFixed(1)}M${(x + s).toFixed(1)} ${(y - s).toFixed(1)}L${(x - s).toFixed(1)} ${(y + s).toFixed(1)}`, null, red, 3)
  ctx.restore()
}

function drawConnectivityBar(ctx, b, x, y, w, ratio, color) {
  const { box } = b
  box(x, y, w, 16, 8, '#dfd3bc', ink, 2)
  const fillW = Math.max(12, (w - 4) * ratio)
  box(x + 2, y + 2, fillW, 12, 6, color)
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { box, oval, grad, paint } = b

  // Backdrop & bottom status strip
  box(0, 0, 640, 336, 0, grad(0, 0, 0, 336, '#ddeae2', '#f2efe0'))
  box(0, 336, 640, 64, 0, '#eadcc3')
  paint('M0 336H640', null, '#d4c3a4', 2)

  // Two clean warm-paper framing panels side-by-side
  box(26, 26, 276, 294, 16, paper, '#cbbca0', 2.4)
  box(338, 26, 276, 294, 16, paper, '#cbbca0', 2.4)

  // ================= LEFT PANEL: UNIFORM / MESH NETWORK =================
  const leftNodes = [
    [96, 84], [164, 72], [232, 86],
    [76, 152], [148, 148], [214, 150], [262, 164],
    [96, 224], [168, 232], [236, 224],
    [164, 286],
  ]
  const leftEdges = [
    [0, 1], [1, 2], [0, 3], [0, 4], [1, 4], [1, 5], [2, 5], [2, 6],
    [3, 4], [4, 5], [5, 6], [3, 7], [4, 7], [4, 8], [5, 8], [5, 9],
    [6, 9], [7, 8], [8, 9], [7, 10], [8, 10], [9, 10],
  ]
  const leftHitIdx = 4 // Central-ish uniform node
  const leftHit = ease(0.14, 0.26, p)

  // Draw left edges
  leftEdges.forEach(([i, j], eIdx) => {
    const [x1, y1] = leftNodes[i]
    const [x2, y2] = leftNodes[j]
    const broken = (i === leftHitIdx || j === leftHitIdx) && leftHit > 0.05
    if (broken) {
      ctx.save()
      ctx.strokeStyle = red
      ctx.globalAlpha = 0.35
      ctx.lineWidth = 2
      ctx.setLineDash([4, 5])
      ctx.beginPath()
      ctx.moveTo(x1, y1)
      ctx.lineTo(x2, y2)
      ctx.stroke()
      ctx.restore()
    } else {
      paint(`M${x1} ${y1}L${x2} ${y2}`, null, '#4c756f', 2.4)
      // Deterministic signal pulse along intact edges
      if (eIdx % 3 === 0) {
        const u = (p * 1.8 + eIdx * 0.19) % 1
        oval(x1 + (x2 - x1) * u, y1 + (y2 - y1) * u, 3.2, 3.2, gold)
      }
    }
  })

  // Draw left uniform nodes (all equal size r = 10)
  leftNodes.forEach(([nx, ny], idx) => {
    if (idx === leftHitIdx && leftHit > 0.05) {
      drawStrikeX(ctx, b, nx, ny, 10, leftHit)
    } else {
      oval(nx, ny, 10.5, 10.5, teal, ink, 2.2)
      oval(nx - 3, ny - 3, 2.8, 2.2, '#a7e0d8')
    }
  })

  // Left connectivity bar stays almost full (~91%) despite the struck node!
  const leftConn = 1 - 0.09 * leftHit
  drawConnectivityBar(ctx, b, 68, 360, 192, leftConn, teal)

  // ================= RIGHT PANEL: SCALE-FREE HUB NETWORK =================
  const hubX = 474, hubY = 174
  // 1 giant central hub (idx 0), 1 medium sub-hub (idx 1), 10 peripheral leaves (idx 2..11)
  const rightBase = [
    { x: hubX, y: hubY, r: 22, role: 'hub' },
    { x: 552, y: 112, r: 12.5, role: 'sub' },
    { x: 388, y: 98, r: 8, role: 'leaf' },
    { x: 438, y: 74, r: 8, role: 'leaf' },
    { x: 498, y: 74, r: 8, role: 'leaf' },
    { x: 376, y: 168, r: 8, role: 'leaf' },
    { x: 392, y: 244, r: 8, role: 'leaf' }, // Peripheral strike target (idx 6)
    { x: 446, y: 274, r: 8, role: 'leaf' },
    { x: 512, y: 274, r: 8, role: 'leaf' },
    { x: 564, y: 236, r: 8, role: 'leaf' },
    { x: 582, y: 168, r: 8, role: 'leaf' },
    { x: 584, y: 78, r: 7.5, role: 'leaf' },
  ]
  const rightEdges = [
    [0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6], [0, 7], [0, 8], [0, 9], [0, 10],
    [1, 4], [1, 10], [1, 11],
  ]

  const leafHitIdx = 6
  const leafHit = ease(0.34, 0.46, p)
  const hubHit = ease(0.54, 0.72, p)
  const scatter = ease(0.58, 0.76, p)

  // Compute live positions: when central hub shatters, disconnected leaves drift slightly outward!
  const rightNodes = rightBase.map((n, idx) => {
    if (idx === 0) return { ...n }
    const dx = n.x - hubX
    const dy = n.y - hubY
    const dist = Math.hypot(dx, dy) || 1
    // Sub-hub and its 2 leaves stay weakly grouped; other hub-only leaves drift outward
    const drift = idx === 1 || idx === 11 ? 5 * scatter : 13 * scatter
    return {
      ...n,
      x: n.x + (dx / dist) * drift,
      y: n.y + (dy / dist) * drift,
    }
  })

  // Draw right edges
  rightEdges.forEach(([i, j], eIdx) => {
    const a = rightNodes[i]
    const c = rightNodes[j]
    const hitByLeaf = (i === leafHitIdx || j === leafHitIdx) && leafHit > 0.05
    const hitByHub = (i === 0 || j === 0) && hubHit > 0.05

    if (hitByHub) {
      // Snapped broken spoke stubs with wide gap in the middle!
      const mx1 = a.x + (c.x - a.x) * (0.32 - 0.12 * scatter)
      const my1 = a.y + (c.y - a.y) * (0.32 - 0.12 * scatter)
      const mx2 = a.x + (c.x - a.x) * (0.68 + 0.12 * scatter)
      const my2 = a.y + (c.y - a.y) * (0.68 + 0.12 * scatter)
      ctx.save()
      ctx.strokeStyle = red
      ctx.globalAlpha = 0.45 * (1 - scatter * 0.35)
      ctx.lineWidth = 2.2
      ctx.setLineDash([4, 4])
      ctx.beginPath()
      ctx.moveTo(a.x, a.y)
      ctx.lineTo(mx1, my1)
      ctx.moveTo(mx2, my2)
      ctx.lineTo(c.x, c.y)
      ctx.stroke()
      ctx.restore()
    } else if (hitByLeaf) {
      ctx.save()
      ctx.strokeStyle = red
      ctx.globalAlpha = 0.38
      ctx.lineWidth = 2
      ctx.setLineDash([4, 4])
      ctx.beginPath()
      ctx.moveTo(a.x, a.y)
      ctx.lineTo(c.x, c.y)
      ctx.stroke()
      ctx.restore()
    } else {
      const intactColor = hubHit > 0.3 ? '#8ca19d' : '#4c756f'
      paint(`M${a.x.toFixed(1)} ${a.y.toFixed(1)}L${c.x.toFixed(1)} ${c.y.toFixed(1)}`, null, intactColor, i === 0 ? 2.8 : 2.2)
      if (hubHit < 0.2 && eIdx % 2 === 0) {
        const u = (p * 1.9 + eIdx * 0.13) % 1
        oval(a.x + (c.x - a.x) * u, a.y + (c.y - a.y) * u, 3.2, 3.2, gold)
      }
    }
  })

  // Draw right nodes
  rightNodes.forEach((n, idx) => {
    if (idx === 0) {
      if (hubHit > 0.05) {
        // Shattered central hub
        oval(n.x, n.y, n.r + 6 * hubHit, n.r + 6 * hubHit, '#c04b2b1f')
        drawStrikeX(ctx, b, n.x, n.y, n.r, hubHit)
      } else {
        // Glowing super-hub
        oval(n.x, n.y, n.r + 6, n.r + 6, '#efae3944')
        oval(n.x, n.y, n.r, n.r, gold, ink, 3)
        oval(n.x, n.y, n.r * 0.45, n.r * 0.45, paper, ink, 1.8)
      }
    } else if (idx === leafHitIdx && leafHit > 0.05) {
      drawStrikeX(ctx, b, n.x, n.y, n.r, leafHit)
    } else {
      // Isolated leaves dim to muted gray once central hub collapses
      const isSubCluster = idx === 1 || idx === 4 || idx === 10 || idx === 11
      const dim = hubHit > 0.25 && !isSubCluster
      const fill = dim ? '#b5b8b1' : (idx === 1 ? '#e2a33a' : teal)
      const stroke = dim ? '#76827f' : ink
      oval(n.x, n.y, n.r, n.r, fill, stroke, 2)
      if (!dim) oval(n.x - n.r * 0.28, n.y - n.r * 0.28, n.r * 0.26, n.r * 0.2, '#ffffff88')
    }
  })

  // Right connectivity bar: stays ~92% after peripheral hit, then crashes to ~18% when hub is hit!
  const rightConn = 1 - 0.08 * leafHit - 0.74 * hubHit
  drawConnectivityBar(ctx, b, 380, 360, 192, rightConn, hubHit > 0.35 ? red : teal)
}
