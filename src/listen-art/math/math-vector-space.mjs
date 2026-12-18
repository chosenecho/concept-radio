import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '网格平面上固定着青色横向和金色竖向两根单位基向量，它们按不同整数倍伸缩后首尾拼接，轻松搭出指向任意目标红星的合成矢量，展示线性组合张成整个二维空间。'
export const beats = [[0, 0], [2, .32], [4, .56], [6, .78]]

function drawStar(ctx, cx, cy, outerR, innerR, fill, stroke, width = 2.4) {
  ctx.save()
  ctx.beginPath()
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outerR : innerR
    const a = -Math.PI / 2 + (i * Math.PI) / 5
    const x = cx + Math.cos(a) * r
    const y = cy + Math.sin(a) * r
    if (i === 0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  }
  ctx.closePath()
  if (fill) { ctx.fillStyle = fill; ctx.fill() }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.lineJoin = 'round'; ctx.stroke() }
  ctx.restore()
}

function drawVectorArrow(ctx, x1, y1, x2, y2, color, width = 4.5, head = 12) {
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

function drawUnitTicks(ctx, x1, y1, x2, y2, stepPx, color) {
  const dx = x2 - x1
  const dy = y2 - y1
  const len = Math.hypot(dx, dy)
  if (len < stepPx * 0.9) return
  const ux = dx / len
  const uy = dy / len
  const nx = -uy
  const ny = ux
  const count = Math.floor((len - 10) / stepPx)

  ctx.save()
  ctx.strokeStyle = paper
  ctx.lineWidth = 2.4
  ctx.lineCap = 'round'
  for (let i = 1; i <= count; i++) {
    const px = x1 + ux * (i * stepPx)
    const py = y1 + uy * (i * stepPx)
    ctx.beginPath()
    ctx.moveTo(px - nx * 4.5, py - ny * 4.5)
    ctx.lineTo(px + nx * 4.5, py + ny * 4.5)
    ctx.stroke()
  }
  // Outer ink ticks for crisp segment counting
  ctx.strokeStyle = color
  ctx.lineWidth = 2
  for (let i = 1; i <= count; i++) {
    const px = x1 + ux * (i * stepPx)
    const py = y1 + uy * (i * stepPx)
    ctx.beginPath()
    ctx.moveTo(px - nx * 6.5, py - ny * 6.5)
    ctx.lineTo(px - nx * 3.5, py - ny * 3.5)
    ctx.moveTo(px + nx * 3.5, py + ny * 3.5)
    ctx.lineTo(px + nx * 6.5, py + ny * 6.5)
    ctx.stroke()
  }
  ctx.restore()
}

function drawMeterBar(b, x, y, maxUnits, activeUnits, color) {
  const { box } = b
  const cellW = 24
  const gap = 5
  const totalW = maxUnits * cellW + (maxUnits - 1) * gap + 16
  box(x, y, totalW, 26, 8, '#f5ecda', '#cbbba0', 2)
  for (let i = 0; i < maxUnits; i++) {
    const fillFrac = Math.max(0, Math.min(1, activeUnits - i))
    const cx = x + 8 + i * (cellW + gap)
    box(cx, y + 5, cellW, 16, 4, '#e3d7c1')
    if (fillFrac > 0.02) {
      box(cx, y + 5, Math.max(4, cellW * fillFrac), 16, 4, color, ink, 1.4)
    }
  }
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { box, oval, grad, paint } = b

  // Backdrop & tabletop
  box(0, 0, 640, 336, 0, grad(0, 0, 0, 336, '#ddeae2', '#f2efe0'))
  box(0, 336, 640, 64, 0, '#eadcc3')
  paint('M0 336H640', null, '#d4c3a4', 2)

  // Coordinate board
  box(34, 20, 572, 304, 16, paper, '#cbbca0', 2.4)

  const ox = 110
  const oy = 278
  const step = 52 // 1 unit = 52px; 8 units right = 526, 4 units up = 70

  // Subtle clipped coordinate grid inside board
  ctx.save()
  ctx.beginPath()
  ctx.roundRect(38, 24, 564, 296, 13)
  ctx.clip()

  ctx.strokeStyle = '#d9cfba'
  ctx.lineWidth = 1.4
  ctx.beginPath()
  for (let gx = ox - step; gx <= 590; gx += step) {
    ctx.moveTo(gx, 32)
    ctx.lineTo(gx, 314)
  }
  for (let gy = oy; gy >= 34; gy -= step) {
    ctx.moveTo(48, gy)
    ctx.lineTo(592, gy)
  }
  ctx.stroke()

  // Main axes
  paint(`M54 ${oy}H586`, null, '#94a199', 2)
  paint(`M${ox} 310V36`, null, '#94a199', 2)
  ctx.restore()

  // Fixed unit basis vectors anchored at origin (always visible as the constant rulers)
  drawVectorArrow(ctx, ox, oy, ox + step, oy, '#32877c66', 7, 13)
  drawVectorArrow(ctx, ox, oy, ox, oy - step, '#efae3966', 7, 13)

  // Two targets: T1 = (3, 2) -> intermediate reach; T2 = (7, 3.5) -> let's use exact integer (7, 3) for crisp counting!
  const t1x = ox + 3 * step // 266
  const t1y = oy - 2 * step // 174
  const t2x = ox + 7 * step // 474
  const t2y = oy - 3 * step // 122

  // Phase 1 (0.10..0.38): reach T1 = 3*e1 + 2*e2
  // Phase 2 (0.44..0.74): stretch to T2 = 7*e1 + 3*e2
  const toT1x = ease(0.10, 0.22, p)
  const toT1y = ease(0.20, 0.32, p)
  const res1 = ease(0.30, 0.38, p)

  const shiftToT2 = ease(0.42, 0.50, p)
  const toT2x = ease(0.46, 0.60, p)
  const toT2y = ease(0.56, 0.68, p)
  const res2 = ease(0.66, 0.74, p)

  // Smooth scalar coefficients c1 (teal), c2 (gold)
  let c1 = 1 + 2 * toT1x + 4 * toT2x
  let c2 = 1 + 1 * toT1y + 1 * toT2y
  if (p < 0.10) {
    c1 = 1
    c2 = 1
  }

  // Draw Target 1 star (always visible once p > 0.04; softly dimmed after T2 takes focus)
  const t1Alpha = ease(0.04, 0.12, p)
  if (t1Alpha > 0.01) {
    ctx.save()
    ctx.globalAlpha = t1Alpha * (1 - 0.55 * shiftToT2)
    if (res1 > 0.5) oval(t1x, t1y, 20, 20, '#c04b2b22')
    drawStar(ctx, t1x, t1y, 13, 6, res1 > 0.7 ? red : '#e7b9aa', ink, 2)
    ctx.restore()
  }

  // Draw Target 2 star (primary climax target, locked at p = 0.78)
  const t2Alpha = ease(0.40, 0.48, p)
  if (t2Alpha > 0.01) {
    ctx.save()
    ctx.globalAlpha = t2Alpha
    if (res2 > 0.4) {
      const halo = 24 + 3 * Math.sin(p * Math.PI * 4)
      oval(t2x, t2y, halo, halo, '#c04b2b1f', '#c04b2b55', 1.8)
    }
    drawStar(ctx, t2x, t2y, 16, 7.5, res2 > 0.6 ? red : '#f0c4b6', ink, 2.4)
    ctx.restore()
  }

  // Scaled teal vector along horizontal axis from origin
  const tip1x = ox + c1 * step
  const tip1y = oy

  // Translated gold vector tip-to-tail from tip1 upward
  const tip2x = tip1x
  const tip2y = oy - c2 * step

  // Soft parallelogram completion lines (showing gold-first then teal gives same point)
  const paraAlpha = p < 0.42 ? ease(0.24, 0.34, p) : ease(0.58, 0.70, p)
  if (paraAlpha > 0.01) {
    ctx.save()
    ctx.globalAlpha = paraAlpha * 0.55
    ctx.setLineDash([6, 5])
    ctx.strokeStyle = '#73857e'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(ox, tip2y)
    ctx.lineTo(tip2x, tip2y)
    ctx.stroke()
    ctx.restore()
    // Vertical reference on Y axis showing c2*e2
    ctx.save()
    ctx.globalAlpha = paraAlpha * 0.4
    drawVectorArrow(ctx, ox, oy, ox, tip2y, gold, 3.2, 9)
    ctx.restore()
  }

  // Main scaled teal basis vector + unit ticks
  drawVectorArrow(ctx, ox, oy, tip1x, tip1y, teal, 5.2, 13)
  drawUnitTicks(ctx, ox, oy, tip1x, tip1y, step, ink)

  // Tip-to-tail gold basis vector (slides from origin to tip1x during initial phase, then stays tip-to-tail)
  const slideOut = ease(0.16, 0.24, p)
  const goldBaseX = ox + (tip1x - ox) * slideOut
  const goldTipY = oy - c2 * step
  drawVectorArrow(ctx, goldBaseX, oy, goldBaseX, goldTipY, gold, 5.2, 13)
  drawUnitTicks(ctx, goldBaseX, oy, goldBaseX, goldTipY, step, ink)

  // Joint pivot dot at tip-to-tail junction
  if (slideOut > 0.4) {
    oval(goldBaseX, oy, 5.5, 5.5, paper, ink, 2.2)
  }

  // Resultant combined vector from Origin straight to active Target Star
  const resProg = p < 0.42 ? res1 : res2
  if (resProg > 0.01) {
    const rx = ox + (tip2x - ox) * resProg
    const ry = oy + (tip2y - oy) * resProg
    // Warm ink-red resultant vector
    drawVectorArrow(ctx, ox, oy, rx, ry, red, 4.6, 14)
    // Crisp inner highlight line
    ctx.save()
    ctx.globalAlpha = 0.35
    paint(`M${ox} ${oy}L${rx.toFixed(1)} ${ry.toFixed(1)}`, null, '#fffae9', 1.5)
    ctx.restore()
  }

  // Re-draw active target star on top of arrowhead for clean layering
  if (t2Alpha > 0.01 && res2 > 0.5) {
    drawStar(ctx, t2x, t2y, 16, 7.5, red, ink, 2.4)
  } else if (t1Alpha > 0.01 && res1 > 0.5 && shiftToT2 < 0.5) {
    drawStar(ctx, t1x, t1y, 13, 6, red, ink, 2)
  }

  // Origin anchor dot
  oval(ox, oy, 7, 7, paper, ink, 2.8)

  // ================= BOTTOM TABLETOP SCALAR METERS (ZERO TEXT) =================
  // Teal multiplier meter (up to 7 units)
  drawMeterBar(b, 62, 355, 7, c1, teal)
  // Plus icon between meters
  paint('M304 368H320M312 360V376', null, ink, 3)
  // Gold multiplier meter (up to 4 units)
  drawMeterBar(b, 342, 355, 4, c2, gold)
  // Equals arrow -> red star icon
  paint('M498 364H514M498 372H514', null, ink, 2.6)
  drawStar(ctx, 546, 368, 13, 6, red, ink, 2.2)
}
