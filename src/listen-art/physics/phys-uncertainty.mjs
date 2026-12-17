import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '左右两块实验对照窗：左窗把位置夹板捏得极窄，下方速度箭头就四散炸开变宽；右窗把速度箭头收窄对齐成细束，上方位置云团就铺开变宽，此消彼长无法同时压小。'
export const beats = [[0, 0], [2, .25], [4, .56], [6, .78]]

function drawGaussianCloud(ctx, b, cx, baseY, halfSpan, sigma, peakH, fill, stroke) {
  const { paint } = b
  const x0 = cx - halfSpan
  const x1 = cx + halfSpan
  let d = `M${x0.toFixed(1)} ${baseY.toFixed(1)}`
  for (let x = x0; x <= x1; x += 3) {
    const dx = x - cx
    const h = peakH * Math.exp(-(dx * dx) / (2 * sigma * sigma))
    d += `L${x.toFixed(1)} ${(baseY - h).toFixed(1)}`
  }
  d += `L${x1.toFixed(1)} ${baseY.toFixed(1)}Z`
  paint(d, fill, stroke, 2.6)
}

function drawWidthBracket(paint, cx, y, halfW, col) {
  const x1 = cx - halfW
  const x2 = cx + halfW
  paint(`M${x1.toFixed(1)} ${y - 4}V${y + 4}M${x1.toFixed(1)} ${y}H${x2.toFixed(1)}M${x2.toFixed(1)} ${y - 4}V${y + 4}`, null, col, 2.6)
}

function drawVelocityFan(paint, ox, oy, spreadRad, count, len, col) {
  for (let i = 0; i < count; i++) {
    const u = count === 1 ? 0 : (i / (count - 1)) * 2 - 1
    // Point upward (-PI/2) plus fan spread
    const ang = -Math.PI / 2 + u * spreadRad
    const tipLen = len * (1 - Math.abs(u) * 0.14)
    const x2 = ox + Math.cos(ang) * tipLen
    const y2 = oy + Math.sin(ang) * tipLen
    paint(`M${ox.toFixed(1)} ${oy.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`, null, col, 2.8)
    // Arrowhead
    const hx1 = x2 + Math.cos(ang + 2.55) * 8
    const hy1 = y2 + Math.sin(ang + 2.55) * 8
    const hx2 = x2 + Math.cos(ang - 2.55) * 8
    const hy2 = y2 + Math.sin(ang - 2.55) * 8
    paint(`M${hx1.toFixed(1)} ${hy1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}L${hx2.toFixed(1)} ${hy2.toFixed(1)}`, null, col, 2.6)
  }
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { paint, box, oval, grad } = b

  // Backdrop wall + table
  box(0, 0, 640, 344, 0, grad(0, 0, 0, 344, '#ddeae2', '#f2efe0'))
  box(0, 344, 640, 56, 0, '#eadcc3')
  paint('M0 344H640', null, '#d4c3a4', 2)

  // Left card: Pinch Position -> Velocity Explodes (p = 0.08..0.38)
  const pinchPos = ease(0.08, 0.38, p)
  // Right card: Narrow Velocity -> Position Spreads (p = 0.42..0.72)
  const pinchVel = ease(0.42, 0.72, p)

  // Card geometry
  const cardW = 266, cardH = 294, cardY = 38
  const lx = 36, rx = 338
  const lcx = lx + cardW / 2
  const rcx = rx + cardW / 2

  // Draw two framed experiment panels resting firmly on the table
  box(lx, cardY, cardW, cardH, 16, paper, ink, 3)
  box(rx, cardY, cardW, cardH, 16, paper, ink, 3)

  // Horizontal divider inside each card separating TOP (Position) and BOTTOM (Velocity)
  const midY = cardY + 148
  paint(`M${lx + 16} ${midY}H${lx + cardW - 16}`, null, '#d5c9b0', 2)
  paint(`M${rx + 16} ${midY}H${rx + cardW - 16}`, null, '#d5c9b0', 2)

  // ============================================================
  // LEFT CARD: PINCH POSITION NARROW -> VELOCITY ARROWS EXPLODE
  // ============================================================
  const posBaseY = cardY + 114
  const lPosSigma = 36 - pinchPos * 26 // 36 -> 10 (very narrow!)
  const lPosPeak = 52 + pinchPos * 28
  const lClampHalfGap = 62 - pinchPos * 42 // 62 -> 20

  // Position cloud
  drawGaussianCloud(ctx, b, lcx, posBaseY, 108, lPosSigma, lPosPeak, '#32877c40', teal)
  // Particle core dot at center
  oval(lcx, posBaseY - 12, 7.5, 7.5, teal, ink, 2)

  // Metal vise jaws pinching inward from both sides
  const jawW = 22
  const jawH = 74
  const jawTop = posBaseY - jawH
  box(lcx - lClampHalfGap - jawW, jawTop, jawW, jawH, 5, '#c7b89c', ink, 2.4)
  box(lcx + lClampHalfGap, jawTop, jawW, jawH, 5, '#c7b89c', ink, 2.4)
  // Inward squeeze arrows on the jaws
  if (pinchPos > 0.05) {
    const lxA = lcx - lClampHalfGap - jawW - 22
    const rxA = lcx + lClampHalfGap + jawW + 22
    const ay = jawTop + jawH * 0.5
    paint(`M${lxA} ${ay}H${lxA + 16}M${lxA + 10} ${ay - 5}L${lxA + 17} ${ay}L${lxA + 10} ${ay + 5}`, null, gold, 3)
    paint(`M${rxA} ${ay}H${rxA - 16}M${rxA - 10} ${ay - 5}L${rxA - 17} ${ay}L${rxA - 10} ${ay + 5}`, null, gold, 3)
  }
  // Position width bracket (shrinks tight!)
  drawWidthBracket(paint, lcx, posBaseY + 16, Math.max(11, lPosSigma * 1.45), teal)

  // Bottom half of left card: Velocity arrows exploding wide!
  const lVelOriginY = cardY + 258
  const lSpreadRad = 0.24 + pinchPos * 0.96 // 0.24 rad -> 1.20 rad (dramatic explosion!)
  const lFanW = Math.sin(lSpreadRad) * 86
  // Subtle red fan sector backdrop
  ctx.save()
  ctx.globalAlpha = 0.14 + pinchPos * 0.14
  ctx.beginPath()
  ctx.moveTo(lcx, lVelOriginY)
  ctx.arc(lcx, lVelOriginY, 82, -Math.PI / 2 - lSpreadRad, -Math.PI / 2 + lSpreadRad)
  ctx.closePath()
  ctx.fillStyle = red
  ctx.fill()
  ctx.restore()

  drawVelocityFan(paint, lcx, lVelOriginY, lSpreadRad, 7, 76, red)
  oval(lcx, lVelOriginY, 6, 6, ink)
  // Velocity spread bracket (explodes wide!)
  drawWidthBracket(paint, lcx, lVelOriginY + 18, Math.min(104, Math.max(16, lFanW)), red)

  // ============================================================
  // RIGHT CARD: COLLIMATE VELOCITY NARROW -> POSITION SPREADS WIDE
  // ============================================================
  const rPosSigma = 36 + pinchVel * 48 // 36 -> 84 (spreads across entire window!)
  const rPosPeak = 52 - pinchVel * 22

  // Position cloud spreading out wide
  drawGaussianCloud(ctx, b, rcx, posBaseY, 114, rPosSigma, rPosPeak, '#c04b2b38', red)
  // Diffused probability beads across the wide cloud
  for (let i = -2; i <= 2; i++) {
    const ox = rcx + i * (14 + pinchVel * 26)
    oval(ox, posBaseY - 10, 4.5, 4.5, red)
  }
  // Position width bracket (expands wide!)
  drawWidthBracket(paint, rcx, posBaseY + 16, Math.min(108, rPosSigma * 1.28), red)

  // Bottom half of right card: Collimator guides narrowing velocity arrows into tight beam
  const rVelOriginY = cardY + 258
  const rSpreadRad = 0.62 - pinchVel * 0.54 // 0.62 rad -> 0.08 rad (razor-tight beam!)
  const rFanW = Math.sin(rSpreadRad) * 82
  const guideGap = 58 - pinchVel * 40 // 58 -> 18

  // Subtle teal collimated beam sector
  ctx.save()
  ctx.globalAlpha = 0.18
  ctx.beginPath()
  ctx.moveTo(rcx, rVelOriginY)
  ctx.arc(rcx, rVelOriginY, 82, -Math.PI / 2 - rSpreadRad, -Math.PI / 2 + rSpreadRad)
  ctx.closePath()
  ctx.fillStyle = teal
  ctx.fill()
  ctx.restore()

  // Gold collimator guide plates narrowing velocity spread
  box(rcx - guideGap - 16, rVelOriginY - 76, 16, 64, 5, '#e8c474', ink, 2.2)
  box(rcx + guideGap, rVelOriginY - 76, 16, 64, 5, '#e8c474', ink, 2.2)
  if (pinchVel > 0.05) {
    const lA = rcx - guideGap - 38
    const rA = rcx + guideGap + 38
    const ay = rVelOriginY - 44
    paint(`M${lA} ${ay}H${lA + 16}M${lA + 10} ${ay - 5}L${lA + 17} ${ay}L${lA + 10} ${ay + 5}`, null, gold, 3)
    paint(`M${rA} ${ay}H${rA - 16}M${rA - 10} ${ay - 5}L${rA - 17} ${ay}L${rA - 10} ${ay + 5}`, null, gold, 3)
  }

  drawVelocityFan(paint, rcx, rVelOriginY, rSpreadRad, 5, 78, teal)
  oval(rcx, rVelOriginY, 6, 6, ink)
  // Velocity spread bracket (tight!)
  drawWidthBracket(paint, rcx, rVelOriginY + 18, Math.max(12, rFanW + 4), teal)

  // --- CENTER INVERSE-TRADEOFF LINK EMBLEM ---
  oval(320, midY, 17, 17, gold, ink, 2.6)
  // Up-and-down opposing arrows (tradeoff symbol, zero text)
  paint('M315 193V179M311 183L315 178L319 183', null, ink, 2.2)
  paint('M325 179V193M321 189L325 194L329 189', null, ink, 2.2)

  // --- BOTTOM TABLE: EQUAL-AREA GEOMETRIC PROOF BLOCKS (Δx · Δp = const) ---
  // Left block: narrow width x tall height (24 x 32 = 768)
  const lRectW = Math.round(44 - pinchPos * 22)
  const lRectH = Math.round(768 / lRectW)
  box(lcx - lRectW / 2, 372 - lRectH / 2, lRectW, lRectH, 4, '#f8e6be', ink, 2.2)
  // Right block: wide width x short height (76 x 10 = 760)
  const rRectW = Math.round(44 + pinchVel * 40)
  const rRectH = Math.max(9, Math.round(768 / rRectW))
  box(rcx - rRectW / 2, 372 - rRectH / 2, rRectW, rRectH, 4, '#f8e6be', ink, 2.2)
  // Equals bars between the two constant-area blocks on the table
  paint('M309 368H331M309 376H331', null, ink, 2.8)
}
