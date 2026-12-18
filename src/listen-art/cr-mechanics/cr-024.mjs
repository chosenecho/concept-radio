import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '光滑冰面上大个子和小个子面对面穿冰鞋互推，松手后大个子慢速向左滑出一小段、小个子两倍速向右滑出很远；下方动量尺中左侧宽矮青块与右侧窄高红块面积完全相等，总动量指针始终指在正中零位。'
export const beats = [[0, 0], [2, .24], [5, .54], [7, .78]]

function drawArrow(paint, x1, y1, x2, y2, color, width = 3.8, head = 9.5) {
  const dx = x2 - x1
  const dy = y2 - y1
  const len = Math.hypot(dx, dy)
  if (len < 2) return
  const ux = dx / len
  const uy = dy / len
  const px = -uy
  const py = ux
  const bx = x2 - ux * head
  const by = y2 - uy * head
  paint(
    `M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}` +
    `M${(bx + px * head * 0.55).toFixed(1)} ${(by + py * head * 0.55).toFixed(1)}` +
    `L${x2.toFixed(1)} ${y2.toFixed(1)}` +
    `L${(bx - px * head * 0.55).toFixed(1)} ${(by - py * head * 0.55).toFixed(1)}`,
    null,
    color,
    width
  )
}

function drawSkater(b, cx, iceY, scaleW, scaleH, coatColor, dir, pushExtend) {
  const { box, oval, paint } = b
  // Skate blades resting directly on iceY
  const bladeW = 28 * scaleW
  paint(`M${(cx - bladeW * 0.55).toFixed(1)} ${iceY}H${(cx + bladeW * 0.55).toFixed(1)}`, null, '#5c6b73', 3.4)
  box(cx - 12 * scaleW, iceY - 12, 24 * scaleW, 10, 4, ink)

  // Legs
  const hipY = iceY - 48 * scaleH
  paint(`M${(cx - 6 * scaleW).toFixed(1)} ${iceY - 10}L${(cx - 4 * scaleW).toFixed(1)} ${hipY}`, null, ink, 7.5 * scaleW)
  paint(`M${(cx + 6 * scaleW).toFixed(1)} ${iceY - 10}L${(cx + 4 * scaleW).toFixed(1)} ${hipY}`, null, ink, 7.5 * scaleW)

  // Torso (wider for heavier skater)
  const torsoW = 36 * scaleW
  const torsoH = 54 * scaleH
  const shY = hipY - torsoH + 10
  box(cx - torsoW / 2, hipY - torsoH, torsoW, torsoH, 12, coatColor, ink, 2.6)

  // Pushing arm extending toward center (dir = +1 for left skater facing right, -1 for right skater facing left)
  const armLen = 22 + pushExtend * 20
  const handX = cx + dir * (torsoW * 0.35 + armLen)
  const handY = shY + 12
  paint(`M${(cx + dir * torsoW * 0.25).toFixed(1)} ${shY + 8}L${handX.toFixed(1)} ${handY}`, null, ink, 6.5)
  oval(handX, handY, 5.5, 5.5, '#f2cfa7', ink, 1.8)

  // Head
  const headR = 14 + (scaleW - 1) * 4
  const headY = hipY - torsoH - headR - 2
  oval(cx, headY, headR, headR, '#f2cfa7', ink, 2.5)
  // Winter beanie hat
  const hat = new Path2D()
  hat.arc(cx, headY - 3, headR, Math.PI, Math.PI * 2)
  paint(hat, coatColor, ink, 2.2)
  oval(cx, headY - headR - 4, 4.5, 4.5, gold, ink, 1.6)
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { box, oval, grad, paint } = b

  // Warm paper backdrop & tabletop
  box(0, 0, 640, 326, 0, grad(0, 0, 0, 326, '#ddeae2', '#f2efe0'))
  box(0, 326, 640, 74, 0, '#eadcc3')
  paint('M0 326H640', null, '#d4c3a4', 2)

  // Smooth ice rink slab (surface at iceY = 266, thickness 24)
  const iceY = 266
  box(32, iceY, 576, 26, 8, grad(32, iceY, 32, iceY + 26, '#d9f0ec', '#b6dcd6'), ink, 2.4)
  // Specular ice sheen streaks (visually signals frictionless ice)
  paint('M72 274H136M228 279H288M390 274H470M522 281H576', null, '#ffffffaa', 2.8)

  // Center of mass reference line at x = 320
  const midX = 320
  ctx.save()
  ctx.setLineDash([5, 5])
  paint(`M${midX} 46V${iceY + 26}`, null, '#203f3b44', 2)
  ctx.restore()

  // Phases:
  // 0.00 - 0.22: standing face-to-face palms touching at center
  // 0.22 - 0.36: mutual push-off impulse
  // 0.34 - 0.72: glide apart at constant velocities (heavy: -88px, light: +176px -> exact 1:2 ratio!)
  // 0.72 - 1.00: crisp final comparison state (p = 0.78 100% solid)
  const push = ease(0.20, 0.36, p)
  const glide = ease(0.32, 0.72, p)

  // Heavy skater (2m) on left, Light skater (1m) on right
  const heavyX = 286 - glide * 88 // 286 -> 198
  const lightX = 352 + glide * 176 // 352 -> 528

  // Skate glide tracks on ice showing 1x vs 2x distance traveled
  if (glide > 0.02) {
    paint(`M286 ${iceY + 2}H${heavyX.toFixed(1)}`, null, teal, 3.6)
    paint(`M352 ${iceY + 2}H${lightX.toFixed(1)}`, null, red, 3.6)
    // Start markers on ice
    oval(286, iceY + 2, 3.8, 3.8, teal, ink, 1.4)
    oval(352, iceY + 2, 3.8, 3.8, red, ink, 1.4)
  }

  // Draw skaters (heavy = 1.38x width, light = 0.78x width)
  drawSkater(b, heavyX, iceY, 1.35, 1.12, teal, 1, push * (1 - glide * 0.4))
  drawSkater(b, lightX, iceY, 0.78, 0.90, red, -1, push * (1 - glide * 0.4))

  // Mutual push-off flash arcs at center during push
  const flashA = ease(0.22, 0.28, p) * (1 - ease(0.38, 0.48, p))
  if (flashA > 0.01) {
    ctx.save()
    ctx.globalAlpha = flashA
    paint(`M${midX - 10} 150Q${midX - 18} 166 ${midX - 10} 182`, null, gold, 3.4)
    paint(`M${midX + 10} 150Q${midX + 18} 166 ${midX + 10} 182`, null, gold, 3.4)
    ctx.restore()
  }

  // Velocity arrows above skaters (heavy = short left arrow, light = 2x long right arrow)
  const velA = ease(0.32, 0.48, p)
  if (velA > 0.01) {
    ctx.save()
    ctx.globalAlpha = velA
    // Heavy velocity (length = 54px left)
    drawArrow(paint, heavyX - 18, 86, heavyX - 72, 86, teal, 4.4, 10)
    // Light velocity (length = 108px right, exactly 2x!)
    drawArrow(paint, lightX - 12, 114, lightX + 96 - 12, 114, red, 4.4, 10)
    ctx.restore()
  }

  // ================= TABLETOP BOTTOM: MOMENTUM AREA CONSERVATION BALANCE =================
  // Center balance pivot at x = 320, y = 382
  // Left rectangle: wide (2m = 88px) x short (1v = 22px) -> area = 1936
  // Right rectangle: narrow (1m = 44px) x tall (2v = 44px) -> area = 1936 (EXACT EQUAL AREA!)
  const meterGrow = ease(0.30, 0.68, p)
  const baseLineY = 384

  // Balance scale frame
  box(96, 332, 448, 60, 10, paper, ink, 2.2)

  // Center zero-momentum fulcrum & vertical needle (never tilts!)
  paint(`M${midX} 336V386`, null, gold, 3)
  const tri = new Path2D()
  tri.moveTo(midX - 8, 388)
  tri.lineTo(midX + 8, 388)
  tri.lineTo(midX, 376)
  tri.closePath()
  paint(tri, gold, ink, 1.8)

  // Left momentum block: wide mass (88px) x low speed (22px)
  const lw = 88
  const lh = Math.max(4, 22 * meterGrow)
  box(midX - 24 - lw, baseLineY - lh - 6, lw, lh, 4, teal, ink, 2)
  // Internal unit grid line (splits into 2 equal unit squares)
  if (lh > 10) {
    paint(`M${midX - 24 - lw / 2} ${baseLineY - lh - 5}V${baseLineY - 7}`, null, '#fffae988', 1.6)
  }

  // Right momentum block: narrow mass (44px) x high speed (44px)
  const rw = 44
  const rh = Math.max(4, 44 * meterGrow)
  box(midX + 24, baseLineY - rh - 6, rw, rh, 4, red, ink, 2)
  // Internal unit grid line (splits into 2 equal unit squares)
  if (rh > 18) {
    paint(`M${midX + 25} ${baseLineY - rh / 2 - 6}H${midX + 24 + rw - 1}`, null, '#fffae988', 1.6)
  }

  // Equal directional momentum arrows pointing outward from zero
  if (meterGrow > 0.15) {
    drawArrow(paint, midX - 122, 362, midX - 166, 362, teal, 3.2, 8)
    drawArrow(paint, midX + 82, 362, midX + 126, 362, red, 3.2, 8)
  }
}
