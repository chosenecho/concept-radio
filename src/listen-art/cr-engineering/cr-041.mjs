import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '两部并排的电梯井：左侧钢缆刚好按常规满载设计、毫无余量，意外冲击一来载荷越过红线钢缆绷断；右侧使用粗钢缆留出宽阔安全余量，同样冲击来袭仍远低于极限，电梯稳稳悬停。'
export const beats = [[0, 0], [2, .26], [4, .54], [6, .78]]

function drawPassengers(ctx, b, cx, floorY) {
  const { oval, box } = b
  const offsets = [-27, -9, 9, 27]
  for (const dx of offsets) {
    oval(cx + dx, floorY - 34, 5.5, 5.5, '#3b5c58', ink, 1.6)
    box(cx + dx - 6, floorY - 27, 12, 24, 5, '#4c736e', ink, 1.6)
  }
}

function drawLoadGauge(ctx, b, gx, topY, h, loadFrac, limitFrac, snapped) {
  const { paint, box } = b
  // Vertical meter track
  box(gx, topY, 20, h, 5, '#e8e2d3', ink, 2.2)

  // Safe margin zone (between normal load 0.34 and breaking limit)
  const normalY = topY + h * (1 - 0.34)
  const limitY = topY + h * (1 - limitFrac)
  if (limitFrac > 0.42) {
    box(gx + 2, limitY, 16, normalY - limitY, 2, '#d1efe8')
  }

  // Current load fill from bottom up
  const clampedLoad = Math.min(1, loadFrac)
  const fillH = h * clampedLoad
  const fillCol = snapped ? red : (loadFrac > 0.40 ? gold : teal)
  box(gx + 2, topY + h - fillH, 16, fillH, 3, fillCol)

  // Red horizontal breaking-limit line extending past the gauge
  paint(`M${gx - 6} ${limitY.toFixed(1)}H${gx + 26}`, null, red, 3.2)
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { paint, box, oval, grad } = b

  // Backdrop wall & ground pit
  box(0, 0, 640, 326, 0, grad(0, 0, 0, 326, '#ddeae2', '#f2efe0'))
  box(0, 326, 640, 74, 0, '#eadcc3')
  paint('M0 326H640', null, '#d4c3a4', 2)

  // Phases
  const shockU = ease(.26, .44, p)      // Sudden downward shock hits BOTH elevators identically!
  const snapU = ease(.44, .60, p)       // Left thin cable snaps & cabin drops
  const bounceR = Math.sin(ease(.28, .56, p) * Math.PI) * 10 // Right cabin dips slightly & recovers!
  const doneU = ease(.62, .72, p)       // Final verdict badges 100% solid before p=0.78

  // Load fraction on the shared vertical ruler:
  // Normal load = 0.34; shock spikes BOTH loads by +0.20 (to 0.54)!
  // Left breaking limit = 0.40 (barely above 0.34 -> SNAPS at 0.54!)
  // Right breaking limit = 0.90 (huge safety factor -> 0.54 is still way below 0.90!)
  const shockSpike = ease(.26, .42, p) * 0.20
  const leftLoad = 0.34 + shockSpike
  const rightLoad = 0.34 + shockSpike * (1 - ease(.56, .70, p) * 0.35)

  // =========================================================================
  // LEFT ELEVATOR SHAFT: SAFETY FACTOR ≈ 1 (THIN CABLE, ZERO MARGIN)
  // =========================================================================
  const lsX = 152, shaftTop = 44, shaftW = 136, shaftH = 282
  // Shaft housing
  box(lsX - shaftW / 2, shaftTop, shaftW, shaftH, 8, '#dce5e1', ink, 2.8)
  // Pulley wheel at top
  oval(lsX, shaftTop + 18, 16, 16, '#c7b89c', ink, 2.4)
  oval(lsX, shaftTop + 18, 5, 5, ink)

  // Left cabin position (drops & tilts onto shaft bottom when cable snaps!)
  const lCabY = 176 + snapU * 76
  const lTilt = snapU * 0.085

  // Thin cable (only 2.6px wide!)
  if (snapU < 0.08) {
    paint(`M${lsX} ${shaftTop + 34}V${lCabY}`, null, shockU > 0.5 ? red : '#4c6360', 2.6)
  } else {
    // Snapped upper and lower frayed ends!
    const upperEnd = shaftTop + 88 - snapU * 18
    const lowerStart = lCabY - 34
    paint(`M${lsX} ${shaftTop + 34}V${upperEnd}`, null, '#4c6360', 2.6)
    paint(`M${lsX} ${upperEnd}L${lsX - 7} ${upperEnd + 9}M${lsX} ${upperEnd}L${lsX + 6} ${upperEnd + 10}`, null, red, 2.2)

    paint(`M${lsX} ${lowerStart}V${lCabY}`, null, '#4c6360', 2.6)
    paint(`M${lsX} ${lowerStart}L${lsX - 6} ${lowerStart - 8}M${lsX} ${lowerStart}L${lsX + 7} ${lowerStart - 7}`, null, red, 2.2)
  }

  // Left elevator cabin
  ctx.save()
  ctx.translate(lsX, lCabY + 34)
  ctx.rotate(lTilt)
  box(-52, -34, 104, 68, 7, snapU > 0.4 ? '#f5ded8' : paper, snapU > 0.4 ? red : ink, 2.6)
  box(-44, -24, 88, 46, 4, '#eef4f2', ink, 1.8)
  drawPassengers(ctx, b, 0, 22)
  ctx.restore()

  // Downward shock impact chevron above Left cabin (visible during shock & locked solid)
  if (shockU > 0.01) {
    ctx.save()
    ctx.globalAlpha = shockU
    paint(`M${lsX - 16} ${lCabY - 22}L${lsX} ${lCabY - 8}L${lsX + 16} ${lCabY - 22}`, null, red, 3.6)
    ctx.restore()
  }

  // Left Load vs. Breaking-Limit Gauge (x=236)
  drawLoadGauge(ctx, b, 236, 76, 228, leftLoad, 0.40, snapU > 0.3)

  // =========================================================================
  // RIGHT ELEVATOR SHAFT: HIGH SAFETY FACTOR (THICK BRAIDED CABLE + MARGIN)
  // =========================================================================
  const rsX = 432
  box(rsX - shaftW / 2, shaftTop, shaftW, shaftH, 8, '#dce5e1', ink, 2.8)
  oval(rsX, shaftTop + 18, 16, 16, '#c7b89c', ink, 2.4)
  oval(rsX, shaftTop + 18, 5, 5, ink)

  // Right cabin dips slightly under identical shock, then stays rock-steady!
  const rCabY = 176 + bounceR

  // Thick multi-strand braided steel cable (11px thick with diagonal braid texture!)
  box(rsX - 5.5, shaftTop + 34, 11, rCabY - (shaftTop + 34), 3, '#617a76', ink, 2.4)
  for (let y = shaftTop + 44; y < rCabY - 6; y += 12) {
    paint(`M${rsX - 4} ${y}L${rsX + 4} ${y + 6}`, null, '#c7d9d6', 1.8)
  }

  // Right elevator cabin (always level, safe & bright)
  ctx.save()
  ctx.translate(rsX, rCabY + 34)
  box(-52, -34, 104, 68, 7, paper, ink, 2.6)
  box(-44, -24, 88, 46, 4, '#eaf7f4', ink, 1.8)
  drawPassengers(ctx, b, 0, 22)
  ctx.restore()

  // Identical downward shock impact chevron above Right cabin
  if (shockU > 0.01) {
    ctx.save()
    ctx.globalAlpha = shockU
    paint(`M${rsX - 16} ${rCabY - 22}L${rsX} ${rCabY - 8}L${rsX + 16} ${rCabY - 22}`, null, gold, 3.6)
    ctx.restore()
  }

  // Right Load vs. Breaking-Limit Gauge (x=516) — identical scale, huge teal margin zone!
  drawLoadGauge(ctx, b, 516, 76, 228, rightLoad, 0.90, false)

  // Tall teal safety-margin bracket beside right gauge (solid by p=0.72)
  if (doneU > 0.01) {
    ctx.save()
    ctx.globalAlpha = doneU
    // Margin zone bracket on right side of gauge (from limit 0.90 down to normal 0.34)
    const limY = 76 + 228 * (1 - 0.90)
    const normY = 76 + 228 * (1 - 0.34)
    paint(`M548 ${limY.toFixed(1)}H558V${normY.toFixed(1)}H548`, null, teal, 3)

    // Floor verdict badges
    oval(lsX, 362, 16, 16, '#fdf2ee', red, 2.8)
    paint(`M${lsX - 8} 354L${lsX + 8} 370M${lsX + 8} 354L${lsX - 8} 370`, null, red, 3.2)

    oval(rsX, 362, 16, 16, '#eaf7f4', teal, 2.8)
    paint(`M${rsX - 8} 362L${rsX - 2} 368L${rsX + 9} 355`, null, teal, 3.2)
    ctx.restore()
  }
}
