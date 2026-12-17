import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '方格画布发生斜切与拉伸变形时，普通红色箭头被明显甩偏转离原虚线方向并亮出偏转角；唯独两根金色特征向量始终严丝合缝贴着原方向直线，只发生拉长或缩短。'
export const beats = [[0, 0], [2, .26], [4, .54], [6, .78]]

// Principal eigen-directions: alpha = 26 deg (stretch 1.65x), alpha + 90 deg (shrink 0.55x)
const ALPHA = (26 * Math.PI) / 180
const COS_A = Math.cos(ALPHA)
const SIN_A = Math.sin(ALPHA)
const LAM1 = 1.68
const LAM2 = 0.54

function transformVec(vx, vy, s) {
  // Project onto eigen-axes (standard math coords: +x right, +y up)
  const c1 = vx * COS_A + vy * SIN_A
  const c2 = -vx * SIN_A + vy * COS_A
  const sc1 = c1 * (1 + (LAM1 - 1) * s)
  const sc2 = c2 * (1 + (LAM2 - 1) * s)
  return [
    sc1 * COS_A - sc2 * SIN_A,
    sc1 * SIN_A + sc2 * COS_A,
  ]
}

function drawArrow(ctx, x1, y1, x2, y2, color, width = 3.8, head = 11) {
  const len = Math.hypot(x2 - x1, y2 - y1)
  if (len < 2) return
  const ang = Math.atan2(y2 - y1, x2 - x1)
  const sx = x2 - Math.cos(ang) * (head * 0.65)
  const sy = y2 - Math.sin(ang) * (head * 0.65)

  ctx.save()
  ctx.strokeStyle = color
  ctx.fillStyle = color
  ctx.lineWidth = width
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.beginPath()
  ctx.moveTo(x1, y1)
  ctx.lineTo(sx, sy)
  ctx.stroke()

  ctx.beginPath()
  ctx.moveTo(x2, y2)
  ctx.lineTo(x2 - head * Math.cos(ang - 0.42), y2 - head * Math.sin(ang - 0.42))
  ctx.lineTo(x2 - head * Math.cos(ang + 0.42), y2 - head * Math.sin(ang + 0.42))
  ctx.closePath()
  ctx.fill()
  ctx.restore()
}

function drawAngleWedge(ctx, cx, cy, r, aStart, aEnd, color) {
  let diff = aEnd - aStart
  while (diff > Math.PI) diff -= Math.PI * 2
  while (diff < -Math.PI) diff += Math.PI * 2
  if (Math.abs(diff) < 0.03) return

  ctx.save()
  ctx.beginPath()
  ctx.moveTo(cx, cy)
  ctx.arc(cx, cy, r, aStart, aStart + diff, diff < 0)
  ctx.closePath()
  ctx.fillStyle = color + '33'
  ctx.fill()

  ctx.beginPath()
  ctx.arc(cx, cy, r, aStart, aStart + diff, diff < 0)
  ctx.strokeStyle = color
  ctx.lineWidth = 2.4
  ctx.stroke()
  ctx.restore()
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { box, oval, grad, paint } = b

  // Backdrop & tabletop
  box(0, 0, 640, 336, 0, grad(0, 0, 0, 336, '#ddeae2', '#f2efe0'))
  box(0, 336, 640, 64, 0, '#eadcc3')
  paint('M0 336H640', null, '#d4c3a4', 2)

  // Main warm-paper canvas frame
  box(34, 20, 572, 304, 16, paper, '#cbbca0', 2.4)

  const cx = 320
  const cy = 172
  const s = ease(0.16, 0.68, p)
  const lockA = ease(0.56, 0.72, p)

  // ================= CLIPPED TRANSFORMING GRID =================
  ctx.save()
  ctx.beginPath()
  ctx.roundRect(38, 24, 564, 296, 13)
  ctx.clip()

  const gridStep = 44
  const span = 6

  // Faint original reference square grid (so shear/stretch is unmistakably visible)
  ctx.strokeStyle = '#e5decb'
  ctx.lineWidth = 1.2
  ctx.beginPath()
  for (let i = -span; i <= span; i++) {
    ctx.moveTo(cx + i * gridStep, cy - span * gridStep)
    ctx.lineTo(cx + i * gridStep, cy + span * gridStep)
    ctx.moveTo(cx - span * gridStep, cy + i * gridStep)
    ctx.lineTo(cx + span * gridStep, cy + i * gridStep)
  }
  ctx.stroke()

  // Live deformed grid (sheared & stretched by matrix A(s))
  ctx.strokeStyle = '#9bb5ae'
  ctx.lineWidth = 1.8
  ctx.beginPath()
  for (let i = -span; i <= span; i++) {
    const [ax1, ay1] = transformVec(i * gridStep, -span * gridStep, s)
    const [ax2, ay2] = transformVec(i * gridStep, span * gridStep, s)
    ctx.moveTo(cx + ax1, cy - ay1)
    ctx.lineTo(cx + ax2, cy - ay2)

    const [bx1, by1] = transformVec(-span * gridStep, i * gridStep, s)
    const [bx2, by2] = transformVec(span * gridStep, i * gridStep, s)
    ctx.moveTo(cx + bx1, cy - by1)
    ctx.lineTo(cx + bx2, cy - by2)
  }
  ctx.stroke()

  // Invariant eigen-lines (fixed straight tracks passing through origin)
  const trackA = 0.45 + 0.55 * ease(0.08, 0.24, p)
  ctx.save()
  ctx.globalAlpha = trackA
  ctx.setLineDash([8, 6])
  ctx.strokeStyle = gold
  ctx.lineWidth = 2.4
  // Track 1 (stretch axis)
  ctx.beginPath()
  ctx.moveTo(cx - COS_A * 260, cy + SIN_A * 260)
  ctx.lineTo(cx + COS_A * 260, cy - SIN_A * 260)
  ctx.stroke()
  // Track 2 (shrink axis)
  ctx.strokeStyle = '#c4962e'
  ctx.beginPath()
  ctx.moveTo(cx + SIN_A * 170, cy + COS_A * 170)
  ctx.lineTo(cx - SIN_A * 170, cy - COS_A * 170)
  ctx.stroke()
  ctx.restore()

  ctx.restore() // end grid clip

  // ================= ORDINARY VECTORS (GET DEFLECTED OFF THEIR LINES) =================
  const baseR = 84
  const ordinaryAngles = [Math.PI * 0.46, -Math.PI * 0.14] // ~83 deg (near vertical) & ~-25 deg (lower right)

  ordinaryAngles.forEach((ang) => {
    const vx0 = Math.cos(ang) * baseR
    const vy0 = Math.sin(ang) * baseR
    const [vx1, vy1] = transformVec(vx0, vy0, s)

    // Original direction dashed ghost
    ctx.save()
    ctx.setLineDash([5, 4])
    ctx.strokeStyle = '#9b8d7e'
    ctx.lineWidth = 2.2
    ctx.beginPath()
    ctx.moveTo(cx, cy)
    ctx.lineTo(cx + vx0, cy - vy0)
    ctx.stroke()
    ctx.restore()
    oval(cx + vx0, cy - vy0, 4, 4, paper, '#9b8d7e', 1.8)

    // Red deflection angle wedge between original direction and deflected vector
    const screenA0 = Math.atan2(-vy0, vx0)
    const screenA1 = Math.atan2(-vy1, vx1)
    drawAngleWedge(ctx, cx, cy, 48, screenA0, screenA1, red)

    // Deflected red arrow
    drawArrow(ctx, cx, cy, cx + vx1, cy - vy1, red, 4, 12)
  })

  // ================= GOLD EIGENVECTORS (LOCKED ON TRACK, SCALE ONLY) =================
  // Eigenvector 1: stretches from baseR -> 1.68 * baseR (~141px)
  const e1x0 = COS_A * baseR
  const e1y0 = SIN_A * baseR
  const [e1x1, e1y1] = transformVec(e1x0, e1y0, s)

  // Eigenvector 2: shrinks from baseR -> 0.54 * baseR (~45px)
  const e2x0 = -SIN_A * baseR
  const e2y0 = COS_A * baseR
  const [e2x1, e2y1] = transformVec(e2x0, e2y0, s)

  // Original length tick marks on eigen-tracks so stretching & shrinking are unmistakable
  oval(cx + e1x0, cy - e1y0, 5.5, 5.5, paper, '#9d7924', 2.2)
  oval(cx + e2x0, cy - e2y0, 5.5, 5.5, paper, '#9d7924', 2.2)

  // Subtle gold glow beneath stretched eigenvector
  if (lockA > 0.05) {
    ctx.save()
    ctx.globalAlpha = lockA * 0.32
    paint(`M${cx} ${cy}L${(cx + e1x1).toFixed(1)} ${(cy - e1y1).toFixed(1)}`, null, gold, 12)
    paint(`M${cx} ${cy}L${(cx + e2x1).toFixed(1)} ${(cy - e2y1).toFixed(1)}`, null, gold, 10)
    ctx.restore()
  }

  // Crisp gold arrows with dark ink outline accent
  drawArrow(ctx, cx, cy, cx + e1x1, cy - e1y1, ink, 7.6, 15)
  drawArrow(ctx, cx, cy, cx + e1x1, cy - e1y1, gold, 4.6, 12)

  drawArrow(ctx, cx, cy, cx + e2x1, cy - e2y1, ink, 7.2, 14)
  drawArrow(ctx, cx, cy, cx + e2x1, cy - e2y1, gold, 4.2, 11)

  // On-track lock rings around eigenvector tips once transformed
  if (lockA > 0.05) {
    ctx.save()
    ctx.globalAlpha = lockA
    oval(cx + e1x1, cy - e1y1, 10, 10, null, teal, 2.6)
    oval(cx + e2x1, cy - e2y1, 9, 9, null, teal, 2.6)
    ctx.restore()
  }

  // Origin pivot
  oval(cx, cy, 7.5, 7.5, paper, ink, 2.8)

  // ================= BOTTOM TABLETOP LEGEND STRIP (ZERO TEXT) =================
  // Left: ordinary vector deflects off dashed line
  box(92, 350, 194, 36, 12, '#f6eedc', '#ccbba0', 2)
  ctx.save()
  ctx.setLineDash([4, 3])
  paint('M120 375L188 375', null, '#8f8476', 2.2)
  ctx.restore()
  drawAngleWedge(ctx, 120, 375, 28, 0, -0.38, red)
  drawArrow(ctx, 120, 375, 192, 357, red, 3.2, 9)
  paint('M252 362L264 374M264 362L252 374', null, red, 3.2)

  // Right: eigenvector stays strictly collinear on dashed line (scales only)
  box(354, 350, 194, 36, 12, '#f6eedc', '#ccbba0', 2)
  ctx.save()
  ctx.setLineDash([4, 3])
  paint('M380 368H486', null, '#b38928', 2.4)
  ctx.restore()
  drawArrow(ctx, 380, 368, 474, 368, ink, 5.4, 11)
  drawArrow(ctx, 380, 368, 474, 368, gold, 3.2, 9)
  paint('M512 368L518 374L530 361', null, teal, 3.2)
}
