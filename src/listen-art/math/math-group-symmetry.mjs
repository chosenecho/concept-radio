import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '正三角形木块嵌在完全契合的木质凹槽中，顶部嵌有金色起点圆钉。每次顺时针旋转一百二十度，木块都严丝合缝落回原凹槽并点亮右侧一格对称圆点；连续旋转三次后，三格全部亮满且金色圆钉恰好回到正上方起点。'
export const beats = [[0, 0], [2, .26], [4, .52], [6, .78]]

function triVertices(cx, cy, r, angle) {
  const pts = []
  for (let k = 0; k < 3; k++) {
    const a = -Math.PI / 2 + angle + (k * Math.PI * 2) / 3
    pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r])
  }
  return pts
}

function drawRoundedTriangle(ctx, pts, radius, fill, stroke, width = 3) {
  ctx.save()
  ctx.beginPath()
  for (let i = 0; i < 3; i++) {
    const prev = pts[(i + 2) % 3]
    const curr = pts[i]
    const next = pts[(i + 1) % 3]
    const v1x = prev[0] - curr[0]
    const v1y = prev[1] - curr[1]
    const v2x = next[0] - curr[0]
    const v2y = next[1] - curr[1]
    const l1 = Math.hypot(v1x, v1y) || 1
    const l2 = Math.hypot(v2x, v2y) || 1
    const p1x = curr[0] + (v1x / l1) * radius
    const p1y = curr[1] + (v1y / l1) * radius
    const p2x = curr[0] + (v2x / l2) * radius
    const p2y = curr[1] + (v2y / l2) * radius
    if (i === 0) ctx.moveTo(p1x, p1y)
    else ctx.lineTo(p1x, p1y)
    ctx.quadraticCurveTo(curr[0], curr[1], p2x, p2y)
  }
  ctx.closePath()
  if (fill) { ctx.fillStyle = fill; ctx.fill() }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.lineJoin = 'round'; ctx.stroke() }
  ctx.restore()
}

function drawCurvedArrow(ctx, cx, cy, r, a0, a1, color, width = 2.6) {
  ctx.save()
  ctx.strokeStyle = color
  ctx.fillStyle = color
  ctx.lineWidth = width
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.arc(cx, cy, r, a0, a1)
  ctx.stroke()

  // Arrowhead at a1 pointing clockwise (tangent = a1 + PI/2)
  const tx = cx + Math.cos(a1) * r
  const ty = cy + Math.sin(a1) * r
  const tang = a1 + Math.PI / 2
  const head = 8
  ctx.beginPath()
  ctx.moveTo(tx, ty)
  ctx.lineTo(tx - head * Math.cos(tang - 0.5), ty - head * Math.sin(tang - 0.5))
  ctx.lineTo(tx - head * Math.cos(tang + 0.5), ty - head * Math.sin(tang + 0.5))
  ctx.closePath()
  ctx.fill()
  ctx.restore()
}

function drawMiniTriNode(ctx, b, cx, cy, stepIdx, lit, isHome) {
  const { oval } = b
  const bg = lit ? (isHome ? '#fdf4dc' : '#e6f5f2') : '#efe8d8'
  const border = lit ? (isHome ? gold : teal) : '#bfb49c'
  oval(cx, cy, 24, 24, bg, border, lit ? 3.2 : 2)

  // Miniature equilateral triangle rotated by stepIdx * 120 deg
  const ang = (stepIdx * Math.PI * 2) / 3
  const pts = triVertices(cx, cy + 2, 13, ang)
  drawRoundedTriangle(ctx, pts, 2.5, lit ? '#f7edd5' : '#e4dcc9', lit ? ink : '#8b8577', 1.8)

  // Gold tracking pin on vertex 0 so each group element is unmistakable
  const [gx, gy] = pts[0]
  oval(gx, gy, 4.2, 4.2, lit ? gold : '#b6aa92', lit ? ink : '#8b8577', 1.4)
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { box, oval, grad, paint } = b

  // Backdrop & tabletop
  box(0, 0, 640, 336, 0, grad(0, 0, 0, 336, '#ddeae2', '#f2efe0'))
  box(0, 336, 640, 64, 0, '#eadcc3')
  paint('M0 336H640', null, '#d4c3a4', 2)

  // Left main workbench board & right 3-state symmetry cycle panel
  box(34, 22, 368, 298, 16, paper, '#cbbca0', 2.4)
  box(420, 22, 186, 298, 16, paper, '#cbbca0', 2.4)

  // 3 discrete 120-degree clockwise rotations completing by p = 0.72
  const r1 = ease(0.08, 0.24, p)
  const r2 = ease(0.32, 0.48, p)
  const r3 = ease(0.56, 0.72, p)

  const totalAngle = ((r1 + r2 + r3) * Math.PI * 2) / 3

  // Snap pulse intensity right after each 120-degree seating
  const snap1 = ease(0.22, 0.27, p) * (1 - ease(0.27, 0.34, p))
  const snap2 = ease(0.46, 0.51, p) * (1 - ease(0.51, 0.58, p))
  const snap3 = ease(0.70, 0.76, p)
  const anySnap = Math.max(snap1, snap2, snap3)

  // Subtle lift-and-seat scale during rotation (gives physical wood-block feel)
  const moving = (r1 > 0.02 && r1 < 0.98) || (r2 > 0.02 && r2 < 0.98) || (r3 > 0.02 && r3 < 0.98)
  const moveLift = moving
    ? Math.sin(
        (r1 < 0.98 ? r1 : r2 < 0.98 ? r2 : r3) * Math.PI
      )
    : 0

  // ================= LEFT STAGE: WOODEN RECESS + ROTATING EQUILATERAL BLOCK =================
  const cx = 218
  const cy = 180
  const R = 92

  // Outer dashed circular rotation track + 3 fixed 120-degree notch dots
  ctx.save()
  ctx.setLineDash([6, 5])
  oval(cx, cy, R + 18, R + 18, null, '#c9bda4', 2)
  ctx.restore()

  for (let k = 0; k < 3; k++) {
    const a = -Math.PI / 2 + (k * Math.PI * 2) / 3
    const nx = cx + Math.cos(a) * (R + 18)
    const ny = cy + Math.sin(a) * (R + 18)
    oval(nx, ny, k === 0 ? 6.5 : 4.5, k === 0 ? 6.5 : 4.5, k === 0 ? gold : '#d2c6ae', ink, 1.8)
  }

  // Fixed top origin reference pointer (never moves, proves 3x120 returns to start!)
  paint(`M${cx - 8} 44L${cx + 8} 44L${cx} 58Z`, gold, ink, 2)

  // Fixed recessed triangular wooden socket
  const socketPts = triVertices(cx, cy, R + 4, 0)
  drawRoundedTriangle(ctx, socketPts, 10, '#dfd2b7', '#9e8d70', 2.8)
  // Inner recessed shadow rim
  const innerSocketPts = triVertices(cx, cy, R - 2, 0)
  drawRoundedTriangle(ctx, innerSocketPts, 8, '#d4c4a4', '#b8a686', 1.6)

  // Seating glow ring around socket when block clicks neatly into place
  if (anySnap > 0.02) {
    ctx.save()
    ctx.globalAlpha = anySnap * 0.75
    const glowPts = triVertices(cx, cy, R + 9, 0)
    drawRoundedTriangle(ctx, glowPts, 12, null, snap3 > 0.5 ? gold : teal, 4.5)
    ctx.restore()
  }

  // Drop shadow of wooden block (expands slightly when lifted during rotation)
  const blockPts = triVertices(cx, cy, R * (1 + 0.03 * moveLift), totalAngle)
  const shadowPts = blockPts.map(([x, y]) => [x + 3 + moveLift * 6, y + 4 + moveLift * 8])
  drawRoundedTriangle(ctx, shadowPts, 9, '#6e5c4230', null, 0)

  // Rotating equilateral wooden triangle block
  drawRoundedTriangle(ctx, blockPts, 9, '#f8eed6', ink, 3)

  // Subtle internal symmetry medians on the wooden block
  ctx.save()
  ctx.strokeStyle = '#d3c29d'
  ctx.lineWidth = 1.6
  blockPts.forEach(([vx, vy]) => {
    ctx.beginPath()
    ctx.moveTo(cx, cy)
    ctx.lineTo(cx + (vx - cx) * 0.72, cy + (vy - cy) * 0.72)
    ctx.stroke()
  })
  ctx.restore()

  // 3 distinct vertex pins on the triangle (Vertex 0 = Gold origin marker, Vertex 1 = Teal, Vertex 2 = Red)
  const pinCols = [gold, teal, red]
  blockPts.forEach(([vx, vy], i) => {
    const px = cx + (vx - cx) * 0.76
    const py = cy + (vy - cy) * 0.76
    if (i === 0) {
      // Prominent origin marker pin with double ring
      oval(px, py, 13, 13, gold, ink, 2.4)
      oval(px, py, 5.5, 5.5, paper, ink, 1.8)
    } else {
      oval(px, py, 9.5, 9.5, pinCols[i], ink, 2.2)
      oval(px - 2.5, py - 2.5, 2.4, 2, '#ffffff88')
    }
  })

  // Center pivot rivet
  oval(cx, cy, 8, 8, '#e6d8b9', ink, 2.2)

  // Clockwise curved rotation arrow around center
  drawCurvedArrow(ctx, cx, cy, 32, -Math.PI * 0.78, Math.PI * 0.06, teal, 2.8)

  // ================= RIGHT PANEL: 3-ELEMENT SYMMETRY GROUP CYCLE =================
  const gCx = 513
  const gCy = 176
  const gR = 64
  const stateNodes = [0, 1, 2].map((k) => {
    const a = -Math.PI / 2 + (k * Math.PI * 2) / 3
    return [gCx + Math.cos(a) * gR, gCy + Math.sin(a) * gR]
  })

  const lit1 = r1 >= 0.95
  const lit2 = r2 >= 0.95
  const lit3 = r3 >= 0.95

  // 3 clockwise transition arcs forming the closed group loop
  const arcSpecs = [
    { a0: -Math.PI * 0.34, a1: Math.PI * 0.02, lit: lit1 },
    { a0: Math.PI * 0.32, a1: Math.PI * 0.68, lit: lit2 },
    { a0: Math.PI * 0.98, a1: Math.PI * 1.34, lit: lit3 },
  ]
  arcSpecs.forEach(({ a0, a1, lit }) => {
    drawCurvedArrow(ctx, gCx, gCy, gR, a0, a1, lit ? teal : '#c9bda4', lit ? 3.2 : 2)
  })

  // Draw the 3 group-state circles with mini rotated triangle icons
  drawMiniTriNode(ctx, b, stateNodes[0][0], stateNodes[0][1], 0, true, lit3)
  drawMiniTriNode(ctx, b, stateNodes[1][0], stateNodes[1][1], 1, lit1, false)
  drawMiniTriNode(ctx, b, stateNodes[2][0], stateNodes[2][1], 2, lit2, false)

  // Center closure checkmark when all 3 rotations close back to identity
  if (lit3) {
    const doneA = ease(0.70, 0.77, p)
    ctx.save()
    ctx.globalAlpha = doneA
    oval(gCx, gCy, 16, 16, '#fdf4dc', gold, 2.4)
    paint(`M${gCx - 7} ${gCy + 1}L${gCx - 2} ${gCy + 6}L${gCx + 8} ${gCy - 5}`, null, teal, 3)
    ctx.restore()
  }

  // ================= BOTTOM TABLETOP 3-DOT SYMMETRY COUNTER =================
  const dotXs = [230, 320, 410]
  const dotLit = [lit1, lit2, lit3]
  paint('M248 368H392', null, '#cbbba0', 3)
  if (lit1) paint('M248 368H302', null, teal, 3.6)
  if (lit2) paint('M338 368H392', null, teal, 3.6)

  dotXs.forEach((dx, i) => {
    const active = dotLit[i]
    const isFinal = i === 2 && active
    if (isFinal) oval(dx, 368, 18, 18, '#efae3938', gold, 2.2)
    oval(dx, 368, 12, 12, active ? (isFinal ? gold : teal) : '#e2d7c2', ink, 2.4)
    if (active) oval(dx - 3, 365, 3, 2.4, '#ffffff88')
  })
}
