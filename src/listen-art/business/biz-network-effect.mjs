import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '左侧网络板上的用户节点从两个增加到四个再增加到七个时，节点之间两两相连的金色线条数爆发式猛增；右侧价值柱形图按对应阶段呈陡峭曲线向上飙升。'
export const beats = [[0, 0], [2, .26], [4, .54], [6, .78]]

function drawUserNode(ctx, b, x, y, r, scale, isFresh, freshGlow) {
  if (scale <= 0.01) return
  const { oval, paint } = b
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(scale, scale)

  if (isFresh && freshGlow > 0.02) {
    ctx.save()
    ctx.globalAlpha = freshGlow * 0.55
    oval(0, 0, r + 7, r + 7, '#efae3944', gold, 2)
    ctx.restore()
  }

  // Node outer disc
  oval(0, 0, r, r, teal, ink, 2.4)
  // Friendly user silhouette inside
  oval(0, -r * 0.24, r * 0.28, r * 0.28, paper)
  paint(
    `M${-r * 0.48} ${r * 0.44}Q0 ${r * 0.04} ${r * 0.48} ${r * 0.44}Q0 ${r * 0.68} ${-r * 0.48} ${r * 0.44}Z`,
    paper
  )
  ctx.restore()
}

function drawStar(ctx, b, cx, cy, rOuter, rInner, fill, stroke) {
  const pts = []
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5
    const r = i % 2 === 0 ? rOuter : rInner
    pts.push(`${i === 0 ? 'M' : 'L'}${(cx + Math.cos(a) * r).toFixed(1)} ${(cy + Math.sin(a) * r).toFixed(1)}`)
  }
  b.paint(pts.join('') + 'Z', fill, stroke, 2)
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { paint, box, oval, grad } = b

  // Warm editorial backdrop + desk surface
  box(0, 0, 640, 326, 0, grad(0, 0, 0, 326, '#ddeae2', '#f2efe0'))
  box(0, 326, 640, 74, 0, '#eadcc3')
  paint('M0 326H640', null, '#d4c3a4', 2)

  // Ground shadows
  oval(204, 330, 152, 9, '#8c765830')
  oval(500, 330, 96, 9, '#8c765830')

  // Left card: Network Graph Board (x: 34..374, y: 34..316)
  box(34, 34, 340, 282, 16, paper, ink, 3)
  // Right card: Explosive Value Meter (x: 394..606, y: 34..316)
  box(394, 34, 212, 282, 16, paper, ink, 3)

  // Subtle decorative header color strips (zero text)
  box(52, 50, 44, 7, 3.5, teal)
  box(102, 50, 24, 7, 3.5, gold)
  box(412, 50, 44, 7, 3.5, gold)
  box(462, 50, 24, 7, 3.5, red)

  // --- LEFT: 7 NODE POSITIONS ON A CLEAN RING ---
  const cx = 204, cy = 182, ringR = 92
  // Ordered so 2 nodes sit balanced left/right, 4 form a diamond/square, 7 fill a crisp heptagon
  const angles = [
    Math.PI,                 // 0: left
    0,                       // 1: right
    -Math.PI / 2,            // 2: top
    Math.PI / 2,             // 3: bottom
    -Math.PI * 0.22,         // 4: upper-right
    Math.PI * 0.74,          // 5: lower-left
    -Math.PI * 0.78,         // 6: upper-left
  ]
  const nodes = angles.map((a) => ({
    x: cx + Math.cos(a) * ringR,
    y: cy + Math.sin(a) * ringR,
  }))

  // Subtle guide ring inside the network board
  oval(cx, cy, ringR, ringR, null, '#d9ccb2', 1.8)

  // Activation progress for each node
  const nodeU = [
    1,                        // node 0: present from start
    1,                        // node 1: present from start
    ease(.15, .25, p),        // node 2: stage 2 (4 nodes)
    ease(.23, .33, p),        // node 3: stage 2 (4 nodes)
    ease(.44, .53, p),        // node 4: stage 3 (7 nodes)
    ease(.51, .60, p),        // node 5: stage 3 (7 nodes)
    ease(.58, .67, p),        // node 6: stage 3 (7 nodes)
  ]

  // Draw all pairwise golden connections
  // Total links: 2 nodes -> 1, 4 nodes -> 6, 7 nodes -> 21
  for (let i = 0; i < 7; i++) {
    for (let j = i + 1; j < 7; j++) {
      const linkU = Math.min(nodeU[i], nodeU[j])
      if (linkU <= 0.02) continue
      const a = nodes[i], c = nodes[j]
      const x2 = a.x + (c.x - a.x) * linkU
      const y2 = a.y + (c.y - a.y) * linkU
      ctx.save()
      ctx.globalAlpha = 0.25 + 0.75 * linkU
      // Soft golden glow under the web once dense
      paint(`M${a.x.toFixed(1)} ${a.y.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`, null, '#efae3966', 5.2)
      paint(`M${a.x.toFixed(1)} ${a.y.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`, null, '#d89218', 2.4)
      ctx.restore()
    }
  }

  // Draw the user nodes on top of the links
  nodes.forEach((pt, idx) => {
    const u = nodeU[idx]
    const freshGlow = idx >= 4 ? ease(.44, .70, p) : (idx >= 2 ? ease(.15, .36, p) * (1 - ease(.44, .56, p)) : 0)
    drawUserNode(ctx, b, pt.x, pt.y, 17, u, idx >= 2, freshGlow)
  })

  // Desk node-count pips under the left card (7 slots showing active users)
  for (let i = 0; i < 7; i++) {
    const px = 114 + i * 30
    const u = nodeU[i]
    oval(px, 358, 7.5, 7.5, u > 0.5 ? teal : '#dfd3bc', ink, 2)
  }

  // --- RIGHT: ACCELERATING VALUE BARS (1 -> 6 -> 21 proportional jump) ---
  const baseY = 274
  // Subtle horizontal reference grid lines
  for (let g = 1; g <= 4; g++) {
    const gy = baseY - g * 46
    ctx.save()
    ctx.setLineDash([4, 4])
    paint(`M414 ${gy}H588`, null, '#dcd0b8', 1.4)
    ctx.restore()
  }
  // Baseline
  paint(`M412 ${baseY}H590`, null, ink, 2.6)

  const barSpecs = [
    { x: 428, hMax: 20, u: 1, dots: 2, fill: '#8cbdb6' },
    { x: 484, hMax: 72, u: ease(.20, .38, p), dots: 4, fill: teal },
    { x: 540, hMax: 194, u: ease(.48, .72, p), dots: 7, fill: grad(540, baseY - 194, 540, baseY, gold, '#d98a1e') },
  ]

  const barW = 34
  const barTops = []

  barSpecs.forEach((bar) => {
    const h = bar.hMax * bar.u
    const bx = bar.x
    const by = baseY - h
    barTops.push({ x: bx + barW / 2, y: by, u: bar.u })

    if (h > 1) {
      box(bx, by, barW, h, 6, bar.fill, ink, 2.4)
      // Highlight strip on bar left
      if (h > 10) {
        box(bx + 5, by + 5, 5, Math.max(4, h - 10), 2.5, '#ffffff48')
      }
    }

    // Mini dot-cluster icon beneath each bar (2, 4, 7 tiny dots)
    const dcx = bx + barW / 2
    const dcy = 294
    const dotLayouts = {
      2: [[-5, 0], [5, 0]],
      4: [[-5, -4], [5, -4], [-5, 4], [5, 4]],
      7: [[0, -7], [-8, -2], [8, -2], [-5, 6], [5, 6], [0, 1], [0, -7]],
    }
    const pts = bar.dots === 7
      ? [[0, -6], [-8, -3], [8, -3], [-8, 4], [8, 4], [0, 7], [0, 0]]
      : dotLayouts[bar.dots]
    pts.forEach(([dx, dy]) => {
      oval(dcx + dx, dcy + dy, 2.4, 2.4, bar.u > 0.2 ? teal : '#c9bca3')
    })
  })

  // Exponential acceleration curve connecting the tops of the 3 bars
  const curveU = ease(.54, .74, p)
  if (curveU > 0.02) {
    ctx.save()
    ctx.globalAlpha = curveU
    const t0 = barTops[0], t1 = barTops[1], t2 = barTops[2]
    paint(
      `M${t0.x} ${t0.y - 6}Q${t1.x + 8} ${t1.y + 4} ${t2.x - 2} ${t2.y - 8}`,
      null, red, 3.2
    )
    // Upward arrowhead at peak
    paint(
      `M${t2.x - 12} ${t2.y - 4}L${t2.x - 1} ${t2.y - 10}L${t2.x + 1} ${t2.y + 3}`,
      null, red, 3.2
    )
    ctx.restore()
  }

  // Golden star burst crowning the 3rd value bar
  const starU = ease(.64, .76, p)
  if (starU > 0.02) {
    ctx.save()
    ctx.globalAlpha = starU
    drawStar(ctx, b, 557, baseY - 194 - 16, 13 * starU, 6 * starU, gold, ink)
    ctx.restore()
  }

  // Desk summary pill under right card: rising golden chevron badge
  const badgeU = ease(.62, .76, p)
  if (badgeU > 0.02) {
    ctx.save()
    ctx.globalAlpha = badgeU
    oval(500, 358, 17, 17, '#fff6df', '#c88d1c', 2.8)
    paint('M492 362L500 352L508 362M492 356L500 346L508 356', null, red, 2.8)
    ctx.restore()
  }
}
