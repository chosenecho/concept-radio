import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '起初分散的八个独立圆点通过连线逐步合并成青红两大组，并各自选出顶部的金色皇冠代表点；随后原本弯折的长链经过路径压缩，全部子节点一步直连顶部代表点，只需一跳就能立刻判断两节点是否同组。'
export const beats = [[0, 0], [2, .28], [4, .54], [6, .78]]

function drawCrown(b, cx, bottomY, s = 1) {
  const { paint } = b
  const w = 15 * s, h = 11 * s
  paint(
    `M${(cx - w).toFixed(1)} ${bottomY.toFixed(1)}L${(cx - w * 1.15).toFixed(1)} ${(bottomY - h).toFixed(1)}L${(cx - w * 0.45).toFixed(1)} ${(bottomY - h * 0.42).toFixed(1)}L${cx.toFixed(1)} ${(bottomY - h * 1.25).toFixed(1)}L${(cx + w * 0.45).toFixed(1)} ${(bottomY - h * 0.42).toFixed(1)}L${(cx + w * 1.15).toFixed(1)} ${(bottomY - h).toFixed(1)}L${(cx + w).toFixed(1)} ${bottomY.toFixed(1)}Z`,
    gold,
    ink,
    1.8
  )
}

function drawCheckBadge(b, x, y, r) {
  const { oval, paint } = b
  oval(x, y, r, r, teal, ink, 2)
  paint(
    `M${(x - r * 0.42).toFixed(1)} ${(y + r * 0.04).toFixed(1)}L${(x - r * 0.08).toFixed(1)} ${(y + r * 0.36).toFixed(1)}L${(x + r * 0.46).toFixed(1)} ${(y - r * 0.34).toFixed(1)}`,
    null,
    paper,
    2.4
  )
}

function drawCrossBadge(b, x, y, r) {
  const { oval, paint } = b
  oval(x, y, r, r, red, ink, 2)
  const s = r * 0.4
  paint(
    `M${(x - s).toFixed(1)} ${(y - s).toFixed(1)}L${(x + s).toFixed(1)} ${(y + s).toFixed(1)}M${(x + s).toFixed(1)} ${(y - s).toFixed(1)}L${(x - s).toFixed(1)} ${(y + s).toFixed(1)}`,
    null,
    paper,
    2.4
  )
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { box, oval, grad, paint } = b

  // Warm editorial backdrop & desk
  box(0, 0, 640, 336, 0, grad(0, 0, 0, 336, '#ddeae2', '#f2efe0'))
  box(0, 336, 640, 64, 0, '#eadcc3')
  paint('M0 336H640', null, '#d4c3a4', 2)

  // Single unified warm-paper stage card
  box(28, 22, 584, 298, 16, paper, '#cbbca0', 2.4)

  // Phase timings:
  // 1) Union pairwise into two 4-node chains (p: 0.12..0.44)
  // 2) Path compression: snap all lower nodes directly to top Gold Rep (p: 0.48..0.70)
  // 3) Instant 1-hop same-group check pulse (p: 0.64..0.78)
  const u1 = ease(0.10, 0.24, p)
  const u2 = ease(0.22, 0.34, p)
  const u3 = ease(0.32, 0.44, p)
  const repU = ease(0.36, 0.48, p)
  const compU = ease(0.48, 0.70, p)
  const checkU = ease(0.64, 0.76, p)

  // Node positions: start (scattered/chain) -> compressed (flat 1-hop fan under top rep)
  const leftNodes = [
    { sx: 186, sy: 88, cx: 186, cy: 90, rep: true },    // 0: Left Gold Rep
    { sx: 142, sy: 148, cx: 100, cy: 222, rep: false }, // 1
    { sx: 112, sy: 210, cx: 186, cy: 234, rep: false }, // 2
    { sx: 234, sy: 256, cx: 272, cy: 222, rep: false }, // 3
  ]
  const rightNodes = [
    { sx: 454, sy: 88, cx: 454, cy: 90, rep: true },    // 4: Right Gold Rep
    { sx: 498, sy: 148, cx: 368, cy: 222, rep: false }, // 5
    { sx: 528, sy: 210, cx: 454, cy: 234, rep: false }, // 6
    { sx: 406, sy: 256, cx: 540, cy: 222, rep: false }, // 7
  ]

  const pos = (n) => ({
    x: n.sx + (n.cx - n.sx) * compU,
    y: n.sy + (n.cy - n.sy) * compU,
  })

  // Group halo enclosures appear once clusters form
  if (u3 > 0.05) {
    ctx.save()
    ctx.globalAlpha = u3
    box(52, 46, 268, 252, 22, '#32877c14', teal, 2.2)
    box(320, 46, 268, 252, 22, '#c04b2b12', red, 2.2)
    ctx.restore()
  }

  // Helper to render one cluster (left teal or right red)
  const drawCluster = (group, color) => {
    const pts = group.map(pos)
    const root = pts[0]

    // Old chain links: 1->0, 2->1, 3->2 (fade into faint dashed ghosts during compression!)
    const chainLinks = [
      [1, 0, u1],
      [2, 1, u2],
      [3, 2, u3],
    ]
    chainLinks.forEach(([a, c, appear]) => {
      if (appear <= 0.02) return
      const pa = pts[a], pc = pts[c]
      const isDirectAlready = c === 0
      if (!isDirectAlready && compU > 0.05) {
        // Old multi-hop chain edge fades out as dashed ghost
        ctx.save()
        ctx.globalAlpha = appear * Math.max(0.18, 1 - compU * 0.85)
        ctx.setLineDash([5, 5])
        paint(`M${pa.x.toFixed(1)} ${pa.y.toFixed(1)}L${pc.x.toFixed(1)} ${pc.y.toFixed(1)}`, null, '#8f9b97', 2)
        ctx.setLineDash([])
        ctx.restore()
      } else {
        ctx.save()
        ctx.globalAlpha = appear
        paint(`M${pa.x.toFixed(1)} ${pa.y.toFixed(1)}L${pc.x.toFixed(1)} ${pc.y.toFixed(1)}`, null, color, 2.8)
        ctx.restore()
      }
    })

    // Compressed direct 1-hop spokes: 2->0 and 3->0 snap straight to Gold Rep!
    if (compU > 0.02) {
      ;[2, 3].forEach((idx) => {
        const pa = pts[idx]
        ctx.save()
        ctx.globalAlpha = compU
        paint(`M${pa.x.toFixed(1)} ${pa.y.toFixed(1)}L${root.x.toFixed(1)} ${root.y.toFixed(1)}`, null, color, 3)
        ctx.restore()
      })
    }

    // Query pulse dots shooting up from leaves 1 & 3 straight to root in 1 hop
    if (checkU > 0.05) {
      const q = ease(0.64, 0.74, p)
      ;[1, 3].forEach((idx) => {
        const pa = pts[idx]
        const qx = pa.x + (root.x - pa.x) * q
        const qy = pa.y + (root.y - pa.y) * q
        oval(qx, qy, 5, 5, gold, ink, 1.4)
      })
    }

    // Draw nodes
    pts.forEach((pt, idx) => {
      const isRep = idx === 0
      if (isRep && repU > 0.05) {
        oval(pt.x, pt.y, 24, 24, '#efae3933')
        oval(pt.x, pt.y, 17, 17, gold, ink, 2.8)
        oval(pt.x, pt.y, 7, 7, color, ink, 1.6)
        ctx.save()
        ctx.globalAlpha = repU
        drawCrown(b, pt.x, pt.y - 18, 0.95)
        ctx.restore()
      } else {
        const merged = idx === 0 ? u1 : idx === 1 ? u1 : idx === 2 ? u2 : u3
        const fill = merged > 0.4 ? color : '#d9cfba'
        oval(pt.x, pt.y, 13.5, 13.5, fill, ink, 2.4)
        oval(pt.x - 3.5, pt.y - 3.5, 3, 2.4, '#ffffff70')
      }
    })
  }

  drawCluster(leftNodes, teal)
  drawCluster(rightNodes, red)

  // ================= DESK: 1-HOP SAME-GROUP VS DIFFERENT-GROUP CHECK =================
  if (checkU > 0.05) {
    ctx.save()
    ctx.globalAlpha = checkU
    // Left badge: same gold rep -> teal check
    box(76, 350, 212, 34, 17, paper, ink, 2.2)
    oval(110, 367, 9, 9, teal, ink, 1.8)
    paint('M121 367H144', null, teal, 2.4)
    oval(156, 367, 11, 11, gold, ink, 2)
    paint('M169 367H192', null, teal, 2.4)
    oval(204, 367, 9, 9, teal, ink, 1.8)
    drawCheckBadge(b, 256, 367, 11)

    // Right badge: different gold reps -> red cross
    box(352, 350, 212, 34, 17, paper, ink, 2.2)
    oval(386, 367, 10, 10, gold, ink, 2)
    oval(386, 367, 4, 4, teal)
    paint('M404 367H462', null, red, 2.2)
    oval(480, 367, 10, 10, gold, ink, 2)
    oval(480, 367, 4, 4, red)
    drawCrossBadge(b, 532, 367, 11)
    ctx.restore()
  }
}
