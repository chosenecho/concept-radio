import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '左侧朴素递归树里同一颗红金子问题被反复计算了四遍，展开成繁杂庞大的分支树；右侧记忆化在首次算完红金子问题后立刻存入右侧备忘卡槽，之后再遇到同一子问题时直接从卡槽引出虚线复用结果，剪掉了大片重复分支。'
export const beats = [[0, 0], [2, .28], [4, .54], [6, .78]]

function drawSubproblemToken(b, x, y, r, alpha = 1, ctx) {
  const { oval, paint } = b
  ctx.save()
  ctx.globalAlpha = alpha
  oval(x, y, r, r, red, ink, 2.2)
  const d = r * 0.56
  paint(
    `M${x.toFixed(1)} ${(y - d).toFixed(1)}L${(x + d).toFixed(1)} ${y.toFixed(1)}L${x.toFixed(1)} ${(y + d).toFixed(1)}L${(x - d).toFixed(1)} ${y.toFixed(1)}Z`,
    gold,
    ink,
    1.5
  )
  ctx.restore()
}

function drawCheckBadge(b, x, y, r) {
  const { oval, paint } = b
  oval(x, y, r, r, teal, ink, 1.8)
  paint(
    `M${(x - r * 0.44).toFixed(1)} ${(y + r * 0.04).toFixed(1)}L${(x - r * 0.1).toFixed(1)} ${(y + r * 0.36).toFixed(1)}L${(x + r * 0.46).toFixed(1)} ${(y - r * 0.34).toFixed(1)}`,
    null,
    paper,
    2.2
  )
}

function drawScissorsMark(b, x, y, s, alpha, ctx) {
  if (alpha <= 0.02) return
  const { paint } = b
  ctx.save()
  ctx.globalAlpha = alpha
  paint(
    `M${(x - s).toFixed(1)} ${(y - s).toFixed(1)}L${(x + s).toFixed(1)} ${(y + s).toFixed(1)}M${(x + s).toFixed(1)} ${(y - s).toFixed(1)}L${(x - s).toFixed(1)} ${(y + s).toFixed(1)}`,
    null,
    red,
    2.4
  )
  ctx.restore()
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { box, oval, grad, paint } = b

  // Warm editorial backdrop & desk
  box(0, 0, 640, 336, 0, grad(0, 0, 0, 336, '#ddeae2', '#f2efe0'))
  box(0, 336, 640, 64, 0, '#eadcc3')
  paint('M0 336H640', null, '#d4c3a4', 2)

  // Two side-by-side panels
  box(24, 22, 280, 298, 16, paper, '#cbbca0', 2.4)
  box(336, 22, 280, 298, 16, paper, '#cbbca0', 2.4)

  // ================= LEFT PANEL: NAIVE RECURSION TREE (4 DUPLICATES) =================
  const lNodes = [
    { x: 164, y: 58, r: 13, type: 'root', t: 0.0 },
    { x: 106, y: 112, r: 12, type: 'norm', t: 0.06 },
    { x: 226, y: 112, r: 13, type: 'dup', t: 0.14 },  // Dup #1
    { x: 66, y: 172, r: 13, type: 'dup', t: 0.22 },   // Dup #2
    { x: 142, y: 172, r: 11, type: 'norm', t: 0.20 },
    { x: 196, y: 172, r: 10, type: 'sub', t: 0.28 },
    { x: 258, y: 172, r: 10, type: 'sub', t: 0.30 },
    { x: 48, y: 230, r: 9, type: 'sub', t: 0.34 },
    { x: 84, y: 230, r: 9, type: 'sub', t: 0.36 },
    { x: 120, y: 230, r: 12, type: 'dup', t: 0.40 },  // Dup #3
    { x: 164, y: 230, r: 9, type: 'leaf', t: 0.42 },
    { x: 196, y: 230, r: 12, type: 'dup', t: 0.46 },  // Dup #4
    { x: 234, y: 230, r: 8, type: 'leaf', t: 0.44 },
    { x: 274, y: 230, r: 8, type: 'leaf', t: 0.44 },
    // Tiny redundant bottom leaves under Dup #3 & Dup #4
    { x: 104, y: 282, r: 7, type: 'sub', t: 0.50 },
    { x: 136, y: 282, r: 7, type: 'sub', t: 0.52 },
    { x: 180, y: 282, r: 7, type: 'sub', t: 0.54 },
    { x: 212, y: 282, r: 7, type: 'sub', t: 0.56 },
    { x: 40, y: 282, r: 6.5, type: 'leaf', t: 0.48 },
    { x: 64, y: 282, r: 6.5, type: 'leaf', t: 0.48 },
  ]
  const lEdges = [
    [0, 1], [0, 2],
    [1, 3], [1, 4],
    [2, 5], [2, 6],
    [3, 7], [3, 8],
    [4, 9], [4, 10],
    [5, 11], [5, 12],
    [6, 13],
    [9, 14], [9, 15],
    [11, 16], [11, 17],
    [7, 18], [7, 19],
  ]

  // Highlight soft red rings around the 4 duplicate computations
  const dupPulse = ease(0.45, 0.72, p)
  lEdges.forEach(([a, c]) => {
    const na = lNodes[a], nc = lNodes[c]
    const vis = ease(nc.t - 0.04, nc.t + 0.08, p)
    if (vis <= 0.01) return
    const isRedBranch = na.type === 'dup' || nc.type === 'dup'
    ctx.save()
    ctx.globalAlpha = vis
    paint(
      `M${na.x} ${na.y}L${nc.x} ${nc.y}`,
      null,
      isRedBranch ? '#b86852' : '#7a948e',
      isRedBranch ? 2.2 : 1.8
    )
    ctx.restore()
  })

  lNodes.forEach((n) => {
    const vis = ease(n.t, n.t + 0.1, p)
    if (vis <= 0.01) return
    if (n.type === 'dup') {
      if (dupPulse > 0.05) {
        oval(n.x, n.y, n.r + 5 * dupPulse, n.r + 5 * dupPulse, '#c04b2b26')
      }
      drawSubproblemToken(b, n.x, n.y, n.r, vis, ctx)
    } else {
      ctx.save()
      ctx.globalAlpha = vis
      const fill = n.type === 'root' ? ink : n.type === 'norm' ? '#588b82' : '#d6ccb4'
      oval(n.x, n.y, n.r, n.r, fill, ink, n.r > 10 ? 2.2 : 1.6)
      ctx.restore()
    }
  })

  // ================= RIGHT PANEL: MEMOIZED TREE + MEMO CARD SLOT =================
  const memoX = 524, memoY = 104, memoW = 74, memoH = 148
  const slotCx = memoX + memoW / 2
  const slotCy = memoY + 42

  // Memo card slot cabinet
  box(memoX, memoY, memoW, memoH, 12, '#f2e8d2', ink, 2.4)
  // Top header bar of memo cabinet
  box(memoX + 12, memoY + 10, memoW - 24, 7, 3.5, teal)
  // 3 recessed card slots inside cabinet
  box(memoX + 10, memoY + 25, memoW - 20, 34, 8, paper, '#b9aa8e', 1.8)
  box(memoX + 10, memoY + 67, memoW - 20, 34, 8, '#ebe1ca', '#cbbca0', 1.6)
  box(memoX + 10, memoY + 109, memoW - 20, 28, 7, '#ebe1ca', '#cbbca0', 1.6)

  // Right tree nodes
  const rRoot = { x: 428, y: 58, r: 13 }
  const rL1 = { x: 382, y: 114, r: 12 }
  const rReuse1 = { x: 478, y: 114, r: 13 } // Reuses memo!
  const rFirst = { x: 368, y: 178, r: 13 }  // Computed ONCE!
  const rMid = { x: 424, y: 178, r: 11 }
  const rSub1 = { x: 352, y: 234, r: 9 }
  const rSub2 = { x: 384, y: 234, r: 9 }
  const rReuse2 = { x: 416, y: 238, r: 12 } // Reuses memo!
  const rLeaf = { x: 454, y: 238, r: 8.5 }

  // Pruned ghost branches under rReuse1 & rReuse2
  const pruneU = ease(0.50, 0.72, p)
  if (pruneU > 0.02) {
    ctx.save()
    ctx.globalAlpha = 0.28 * (1 - pruneU * 0.35)
    ctx.setLineDash([4, 4])
    paint(`M${rReuse1.x} ${rReuse1.y}L456 168M${rReuse1.x} ${rReuse1.y}L500 168`, null, '#7f8c88', 1.8)
    paint(`M${rReuse2.x} ${rReuse2.y}L402 284M${rReuse2.x} ${rReuse2.y}L430 284`, null, '#7f8c88', 1.8)
    ctx.setLineDash([])
    oval(456, 168, 7, 7, '#dcd5c3', '#8c9692', 1.4)
    oval(500, 168, 7, 7, '#dcd5c3', '#8c9692', 1.4)
    oval(402, 284, 6.5, 6.5, '#dcd5c3', '#8c9692', 1.4)
    oval(430, 284, 6.5, 6.5, '#dcd5c3', '#8c9692', 1.4)
    ctx.restore()
    drawScissorsMark(b, 478, 148, 5.5, pruneU, ctx)
    drawScissorsMark(b, 416, 266, 5, pruneU, ctx)
  }

  // Active right tree edges
  const rEdges = [
    [rRoot, rL1, 0.06],
    [rRoot, rReuse1, 0.44],
    [rL1, rFirst, 0.14],
    [rL1, rMid, 0.18],
    [rFirst, rSub1, 0.22],
    [rFirst, rSub2, 0.24],
    [rMid, rReuse2, 0.50],
    [rMid, rLeaf, 0.48],
  ]
  rEdges.forEach(([a, c, t0]) => {
    const vis = ease(t0, t0 + 0.1, p)
    if (vis <= 0.01) return
    ctx.save()
    ctx.globalAlpha = vis
    paint(`M${a.x} ${a.y}L${c.x} ${c.y}`, null, '#4c756f', 2.2)
    ctx.restore()
  })

  // Store arc: from rFirst (368, 178) into Memo Slot (561, 146)
  const storeU = ease(0.28, 0.44, p)
  const stored = ease(0.40, 0.48, p)
  if (storeU > 0.01) {
    ctx.save()
    ctx.strokeStyle = gold
    ctx.lineWidth = 2.6
    ctx.setLineDash([5, 4])
    ctx.beginPath()
    ctx.moveTo(rFirst.x + 12, rFirst.y - 4)
    ctx.quadraticCurveTo(458, 196, memoX - 4, slotCy + 6)
    ctx.stroke()
    ctx.setLineDash([])
    ctx.restore()

    // Traveling token into slot
    if (storeU < 0.98) {
      const u = storeU
      const mx = (1 - u) * (1 - u) * (rFirst.x + 12) + 2 * (1 - u) * u * 458 + u * u * slotCx
      const my = (1 - u) * (1 - u) * (rFirst.y - 4) + 2 * (1 - u) * u * 196 + u * u * slotCy
      drawSubproblemToken(b, mx, my, 10, 1, ctx)
    }
  }

  // Locked token inside memo slot
  if (stored > 0.01) {
    box(memoX + 10, memoY + 25, memoW - 20, 34, 8, '#e3f2ee', teal, 2.2)
    drawSubproblemToken(b, slotCx - 10, slotCy, 10, stored, ctx)
    drawCheckBadge(b, slotCx + 12, slotCy, 8)
  }

  // Reuse dashed arcs from Memo Slot -> rReuse1 and rReuse2
  const reuse1U = ease(0.48, 0.62, p)
  const reuse2U = ease(0.56, 0.72, p)

  if (reuse1U > 0.01) {
    ctx.save()
    ctx.globalAlpha = reuse1U
    ctx.strokeStyle = teal
    ctx.lineWidth = 2.6
    ctx.setLineDash([6, 4])
    ctx.beginPath()
    ctx.moveTo(memoX, slotCy - 6)
    ctx.quadraticCurveTo(504, 114, rReuse1.x + 15, rReuse1.y)
    ctx.stroke()
    ctx.setLineDash([])
    ctx.restore()
  }

  if (reuse2U > 0.01) {
    ctx.save()
    ctx.globalAlpha = reuse2U
    ctx.strokeStyle = teal
    ctx.lineWidth = 2.6
    ctx.setLineDash([6, 4])
    ctx.beginPath()
    ctx.moveTo(memoX, slotCy + 10)
    ctx.quadraticCurveTo(498, 224, rReuse2.x + 14, rReuse2.y)
    ctx.stroke()
    ctx.setLineDash([])
    ctx.restore()
  }

  // Draw right tree nodes
  oval(rRoot.x, rRoot.y, rRoot.r, rRoot.r, ink, ink, 2.2)
  oval(rL1.x, rL1.y, rL1.r, rL1.r, '#588b82', ink, 2.2)
  oval(rMid.x, rMid.y, rMid.r, rMid.r, '#588b82', ink, 2)
  oval(rSub1.x, rSub1.y, rSub1.r, rSub1.r, '#d6ccb4', ink, 1.6)
  oval(rSub2.x, rSub2.y, rSub2.r, rSub2.r, '#d6ccb4', ink, 1.6)
  oval(rLeaf.x, rLeaf.y, rLeaf.r, rLeaf.r, '#d6ccb4', ink, 1.6)

  // First computed subproblem
  drawSubproblemToken(b, rFirst.x, rFirst.y, rFirst.r, ease(0.14, 0.24, p), ctx)

  // Reused subproblems (teal ring shows instant cache hit!)
  if (reuse1U > 0.05) {
    oval(rReuse1.x, rReuse1.y, rReuse1.r + 5, rReuse1.r + 5, '#32877c26', teal, 2)
    drawSubproblemToken(b, rReuse1.x, rReuse1.y, rReuse1.r - 1, reuse1U, ctx)
    if (reuse1U > 0.7) drawCheckBadge(b, rReuse1.x + 11, rReuse1.y - 10, 6.5)
  } else {
    oval(rReuse1.x, rReuse1.y, rReuse1.r, rReuse1.r, '#efe7d4', '#b5a78d', 1.8)
  }

  if (reuse2U > 0.05) {
    oval(rReuse2.x, rReuse2.y, rReuse2.r + 5, rReuse2.r + 5, '#32877c26', teal, 2)
    drawSubproblemToken(b, rReuse2.x, rReuse2.y, rReuse2.r - 1, reuse2U, ctx)
    if (reuse2U > 0.7) drawCheckBadge(b, rReuse2.x + 10, rReuse2.y - 9, 6.5)
  } else {
    oval(rReuse2.x, rReuse2.y, rReuse2.r, rReuse2.r, '#efe7d4', '#b5a78d', 1.8)
  }

  // ================= DESK WORKLOAD COMPARISON BARS =================
  const leftWork = ease(0.10, 0.62, p)
  const rightWork = ease(0.14, 0.44, p)

  // Left: 4 heavy red work blocks (full bar)
  box(52, 356, 224, 22, 11, '#dfd3bc', ink, 2)
  const lw = Math.max(18, 218 * (0.15 + 0.85 * leftWork))
  box(55, 359, lw, 16, 8, red)
  // 4 segment notches showing 4 repeated computations
  for (let i = 1; i <= 3; i++) {
    const nx = 55 + i * 54.5
    if (nx < 55 + lw - 4) paint(`M${nx} 360V374`, null, paper, 2)
  }

  // Right: compact 1-block teal bar (huge savings!)
  box(364, 356, 224, 22, 11, '#dfd3bc', ink, 2)
  const rw = Math.max(18, 66 * rightWork)
  box(367, 359, rw, 16, 8, teal)
  if (reuse2U > 0.2) {
    ctx.save()
    ctx.globalAlpha = reuse2U
    drawCheckBadge(b, 574, 367, 9)
    ctx.restore()
  }
}
