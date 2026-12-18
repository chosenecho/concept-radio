import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '上方前缀树把三条彩色珠串相同的青金前段合并成一条共用树干，只在末端分叉出不同尾珠；下方布隆过滤器用三根指针同时指向位图格子，左侧三格全亮通过校验，右侧有一格为空，立刻打上红叉判定绝不存在。'
export const beats = [[0, 0], [2, .28], [4, .54], [6, .78]]

function drawArrow(b, x1, y1, x2, y2, color, width = 2.2) {
  const { paint } = b
  paint(`M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`, null, color, width)
  const ang = Math.atan2(y2 - y1, x2 - x1)
  const head = 7.5
  const hx1 = x2 - head * Math.cos(ang - 0.45)
  const hy1 = y2 - head * Math.sin(ang - 0.45)
  const hx2 = x2 - head * Math.cos(ang + 0.45)
  const hy2 = y2 - head * Math.sin(ang + 0.45)
  paint(`M${hx1.toFixed(1)} ${hy1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}L${hx2.toFixed(1)} ${hy2.toFixed(1)}`, null, color, width)
}

function drawCheckBadge(b, x, y, r) {
  const { oval, paint } = b
  oval(x, y, r, r, teal, ink, 2)
  paint(
    `M${(x - r * 0.42).toFixed(1)} ${(y + r * 0.04).toFixed(1)}L${(x - r * 0.08).toFixed(1)} ${(y + r * 0.36).toFixed(1)}L${(x + r * 0.46).toFixed(1)} ${(y - r * 0.34).toFixed(1)}`,
    null,
    paper,
    2.6
  )
}

function drawCrossBadge(b, x, y, r) {
  const { oval, paint } = b
  oval(x, y, r, r, red, ink, 2)
  const s = r * 0.42
  paint(
    `M${(x - s).toFixed(1)} ${(y - s).toFixed(1)}L${(x + s).toFixed(1)} ${(y + s).toFixed(1)}M${(x + s).toFixed(1)} ${(y - s).toFixed(1)}L${(x - s).toFixed(1)} ${(y + s).toFixed(1)}`,
    null,
    paper,
    2.6
  )
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { box, oval, grad, paint } = b

  // Warm editorial backdrop & desk
  box(0, 0, 640, 336, 0, grad(0, 0, 0, 336, '#ddeae2', '#f2efe0'))
  box(0, 336, 640, 64, 0, '#eadcc3')
  paint('M0 336H640', null, '#d4c3a4', 2)

  // Ground shadow under lower card
  oval(320, 366, 268, 10, '#8c76582a')

  // Top card: Trie (Shared Prefix Tree)
  box(30, 18, 580, 144, 16, paper, '#cbbca0', 2.4)
  // Bottom card: Bloom Filter (Multi-hash Bit Array)
  box(30, 174, 580, 184, 16, paper, '#cbbca0', 2.4)

  // ================= TOP CARD: TRIE PREFIX TREE =================
  const trieMerge = ease(0.08, 0.36, p)
  const trieFork = ease(0.28, 0.44, p)

  // Left side: 3 separate sequences sharing [teal, gold] prefix
  const seqY = [52, 90, 128]
  const tailColors = [red, ink, '#57a69b']
  seqY.forEach((sy, idx) => {
    box(52, sy - 14, 174, 28, 14, '#f3ecda', '#d4c6ab', 1.6)
    paint(`M76 ${sy}H204`, null, '#94a39e', 2.2)
    oval(76, sy, 10, 10, teal, ink, 2)
    oval(140, sy, 10, 10, gold, ink, 2)
    oval(204, sy, 10, 10, tailColors[idx], ink, 2)
  })

  // Shared-prefix highlight box on the left showing common [teal, gold]
  if (trieMerge > 0.05) {
    ctx.save()
    ctx.globalAlpha = trieMerge * 0.85
    box(58, 34, 102, 112, 12, '#32877c14', teal, 2)
    ctx.restore()
  }

  // Bridge arrow from 3 sequences -> Trie
  drawArrow(b, 240, 90, 284, 90, ink, 2.8)

  // Right side: Merged Horizontal Trie
  const rootX = 314, rootY = 90
  const n1X = 392, n2X = 470, endX = 556
  const endYs = [46, 90, 134]

  // Shared trunk enclosure pill
  if (trieMerge > 0.05) {
    ctx.save()
    ctx.globalAlpha = trieMerge
    box(366, 66, 130, 48, 24, '#32877c1c', teal, 2.2)
    ctx.restore()
  }

  // Trunk edges: root -> teal -> gold
  const trunkEnd1 = rootX + (n1X - rootX) * Math.min(1, trieMerge * 1.6)
  paint(`M${rootX} ${rootY}L${trunkEnd1.toFixed(1)} ${rootY}`, null, ink, 4.2)
  if (trieMerge > 0.35) {
    const u2 = Math.min(1, (trieMerge - 0.35) / 0.65)
    const trunkEnd2 = n1X + (n2X - n1X) * u2
    paint(`M${n1X} ${rootY}L${trunkEnd2.toFixed(1)} ${rootY}`, null, ink, 4.2)
  }

  // 3 forked tail branches from gold node (470, 90)
  if (trieFork > 0.02) {
    endYs.forEach((ey, idx) => {
      const ex = n2X + (endX - n2X) * trieFork
      const cy = rootY + (ey - rootY) * trieFork
      paint(`M${n2X} ${rootY}Q${(n2X + 36).toFixed(1)} ${cy.toFixed(1)} ${ex.toFixed(1)} ${cy.toFixed(1)}`, null, '#4c756f', 2.8)
      if (trieFork > 0.65) {
        oval(ex, cy, 12, 12, tailColors[idx], ink, 2.4)
        oval(ex, cy, 4.5, 4.5, paper)
      }
    })
  }

  // Trunk nodes
  oval(rootX, rootY, 11, 11, paper, ink, 2.6)
  if (trieMerge > 0.25) {
    oval(n1X, rootY, 14, 14, teal, ink, 2.6)
    oval(n1X - 3.5, rootY - 3.5, 3.2, 2.6, '#ffffff80')
  }
  if (trieMerge > 0.7) {
    oval(n2X, rootY, 14, 14, gold, ink, 2.6)
    oval(n2X - 3.5, rootY - 3.5, 3.2, 2.6, '#ffffff80')
  }

  // ================= BOTTOM CARD: BLOOM FILTER =================
  const bitCount = 10
  const cellW = 44, cellH = 36, cellGap = 8
  const startX = 64, bitY = 294
  const litSet = new Set([1, 3, 5, 7, 8])

  const cellCenterX = (i) => startX + i * (cellW + cellGap) + cellW / 2

  const q1U = ease(0.36, 0.56, p)
  const q2U = ease(0.54, 0.74, p)
  const q1Targets = [1, 3, 5] // All 3 lit -> Pass
  const q2Targets = [5, 7, 9] // Index 9 is EMPTY -> Definitely Absent!

  // Left query token (all 3 hit)
  const q1X = 192, q1Y = 208
  box(q1X - 24, q1Y - 15, 48, 30, 10, '#e2f2ee', teal, 2.4)
  oval(q1X, q1Y, 7.5, 7.5, teal, ink, 1.8)

  // Right query token (misses cell 9)
  const q2X = 456, q2Y = 208
  box(q2X - 24, q2Y - 15, 48, 30, 10, '#fcede8', red, 2.4)
  paint(`M${q2X} ${q2Y - 8}L${q2X + 8} ${q2Y}L${q2X} ${q2Y + 8}L${q2X - 8} ${q2Y}Z`, red, ink, 1.8)

  // Draw 3 hash pointers for Left Query
  if (q1U > 0.02) {
    q1Targets.forEach((idx) => {
      const tx = cellCenterX(idx)
      const cx = q1X + (tx - q1X) * q1U
      const cy = (q1Y + 16) + (bitY - 6 - (q1Y + 16)) * q1U
      drawArrow(b, q1X, q1Y + 16, cx, cy, teal, 2.2)
    })
  }

  // Draw 3 hash pointers for Right Query
  if (q2U > 0.02) {
    q2Targets.forEach((idx) => {
      const tx = cellCenterX(idx)
      const isMiss = idx === 9
      const cx = q2X + (tx - q2X) * q2U
      const cy = (q2Y + 16) + (bitY - 6 - (q2Y + 16)) * q2U
      drawArrow(b, q2X, q2Y + 16, cx, cy, isMiss ? red : gold, isMiss ? 2.8 : 2.2)
    })
  }

  // Draw 10-cell Bit Array
  for (let i = 0; i < bitCount; i++) {
    const cx = startX + i * (cellW + cellGap)
    const isLit = litSet.has(i)
    const hitByQ1 = q1U > 0.78 && q1Targets.includes(i)
    const missByQ2 = q2U > 0.78 && i === 9

    const fill = isLit ? teal : (missByQ2 ? '#fcede8' : '#f3ecda')
    const stroke = missByQ2 ? red : (hitByQ1 ? gold : ink)
    const sw = missByQ2 || hitByQ1 ? 2.8 : 2
    box(cx, bitY, cellW, cellH, 8, fill, stroke, sw)

    if (isLit) {
      oval(cx + cellW / 2, bitY + cellH / 2, 7.5, 7.5, paper)
    } else if (missByQ2) {
      // Bold red X inside the empty bit cell
      const mx = cx + cellW / 2, my = bitY + cellH / 2
      paint(`M${mx - 7} ${my - 7}L${mx + 7} ${my + 7}M${mx + 7} ${my - 7}L${mx - 7} ${my + 7}`, null, red, 3)
    } else {
      // Subtle empty ring for 0-bit
      oval(cx + cellW / 2, bitY + cellH / 2, 5, 5, null, '#bfb39b', 1.8)
    }
  }

  // Result badges beside tokens
  if (q1U > 0.8) {
    ctx.save()
    ctx.globalAlpha = ease(0.50, 0.58, p)
    drawCheckBadge(b, q1X - 48, q1Y, 13)
    ctx.restore()
  }
  if (q2U > 0.8) {
    ctx.save()
    ctx.globalAlpha = ease(0.68, 0.76, p)
    drawCrossBadge(b, q2X + 48, q2Y, 14)
    ctx.restore()
  }
}
