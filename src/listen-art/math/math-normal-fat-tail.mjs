import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '左右同尺钟形曲线对照：左侧正态分布细尾在极端警戒线远处迅速贴地归零，极端区空无一物；右侧肥尾分布尾巴高高抬起，极端区赫然耸立着一颗巨大的红色黑天鹅巨浪冲击块。'
export const beats = [[0, 0], [2, .26], [4, .54], [6, .78]]

// Shared geometry for both panels so comparison uses the exact same ruler
const PANEL_W = 278
const PANEL_H = 296
const PANEL_Y = 24
const BASE_Y = 280
const MU_OFF = 94   // peak offset from panel left
const EXT_OFF = 182 // extreme threshold vertical line offset (+88px from peak)
const PLOT_L = 18
const PLOT_R = 260

function normalHeight(dx) {
  return 184 * Math.exp(-0.5 * (dx / 24) ** 2)
}

function fatTailHeight(dx) {
  // Heavy-tailed Cauchy-like curve with clearly elevated tail past dx = +88
  return 146 / (1 + (dx / 38) ** 2)
}

function drawCurveFillAndStroke(ctx, px, heightFn, scaleY, fillColor, strokeColor) {
  const xStart = px + PLOT_L
  const xEnd = px + PLOT_R
  const muX = px + MU_OFF

  ctx.save()
  ctx.beginPath()
  ctx.moveTo(xStart, BASE_Y)
  for (let x = xStart; x <= xEnd; x += 2) {
    const y = BASE_Y - heightFn(x - muX) * scaleY
    ctx.lineTo(x, y)
  }
  ctx.lineTo(xEnd, BASE_Y)
  ctx.closePath()
  ctx.fillStyle = fillColor
  ctx.fill()

  ctx.beginPath()
  for (let x = xStart; x <= xEnd; x += 2) {
    const y = BASE_Y - heightFn(x - muX) * scaleY
    if (x === xStart) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  }
  ctx.strokeStyle = strokeColor
  ctx.lineWidth = 3.2
  ctx.lineJoin = 'round'
  ctx.stroke()
  ctx.restore()
}

function drawRiskMeter(b, x, y, w, ratio, color) {
  const { box } = b
  box(x, y, w, 18, 9, '#dfd3bc', ink, 2)
  const fillW = Math.max(8, (w - 4) * ratio)
  box(x + 2, y + 2, fillW, 14, 7, color)
}

function drawBlackSwanWave(ctx, b, cx, baseY, riseU, p) {
  if (riseU <= 0.01) return
  const { oval } = b
  const h = 114 * riseU
  const w = 34 * (0.65 + 0.35 * riseU)

  ctx.save()
  // Shock ripples radiating from the extreme event
  if (riseU > 0.65) {
    const ripA = (riseU - 0.65) / 0.35
    const pulse = 1 + 0.07 * Math.sin(p * Math.PI * 6)
    ctx.globalAlpha = ripA * 0.4
    oval(cx, baseY - h * 0.56, 36 * pulse, 36 * pulse, null, red, 2.2)
    ctx.globalAlpha = ripA * 0.22
    oval(cx, baseY - h * 0.56, 48 * pulse, 48 * pulse, null, red, 1.8)
    ctx.globalAlpha = 1
  }

  // Giant red wave / black-swan impact monolith rising from the heavy tail
  ctx.beginPath()
  ctx.moveTo(cx - w, baseY)
  ctx.bezierCurveTo(
    cx - w * 0.9, baseY - h * 0.45,
    cx - w * 0.35, baseY - h * 0.92,
    cx + w * 0.12, baseY - h
  )
  ctx.bezierCurveTo(
    cx + w * 0.55, baseY - h * 0.96,
    cx + w * 0.95, baseY - h * 0.48,
    cx + w, baseY
  )
  ctx.closePath()
  ctx.fillStyle = red
  ctx.fill()
  ctx.strokeStyle = ink
  ctx.lineWidth = 2.8
  ctx.lineJoin = 'round'
  ctx.stroke()

  // Crisp inner swan-neck crest highlight (unmistakable silhouette, zero text)
  if (riseU > 0.35) {
    ctx.beginPath()
    ctx.moveTo(cx - w * 0.48, baseY - h * 0.16)
    ctx.quadraticCurveTo(cx - w * 0.12, baseY - h * 0.42, cx + w * 0.08, baseY - h * 0.72)
    ctx.quadraticCurveTo(cx + w * 0.22, baseY - h * 0.86, cx + w * 0.34, baseY - h * 0.74)
    ctx.strokeStyle = '#fffae9cc'
    ctx.lineWidth = 3.2
    ctx.lineCap = 'round'
    ctx.stroke()

    // Gold warning diamond core inside the giant red impact block
    const dy = baseY - h * 0.38
    ctx.beginPath()
    ctx.moveTo(cx, dy - 13 * riseU)
    ctx.lineTo(cx + 11 * riseU, dy)
    ctx.lineTo(cx, dy + 13 * riseU)
    ctx.lineTo(cx - 11 * riseU, dy)
    ctx.closePath()
    ctx.fillStyle = gold
    ctx.fill()
    ctx.strokeStyle = ink
    ctx.lineWidth = 2
    ctx.stroke()
  }
  ctx.restore()
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { box, oval, grad, paint } = b

  // Warm backdrop & tabletop
  box(0, 0, 640, 336, 0, grad(0, 0, 0, 336, '#ddeae2', '#f2efe0'))
  box(0, 336, 640, 64, 0, '#eadcc3')
  paint('M0 336H640', null, '#d4c3a4', 2)

  const leftPx = 26
  const rightPx = 336

  // Two side-by-side equal-scale warm paper panels
  box(leftPx, PANEL_Y, PANEL_W, PANEL_H, 16, paper, '#cbbca0', 2.4)
  box(rightPx, PANEL_Y, PANEL_W, PANEL_H, 16, paper, '#cbbca0', 2.4)

  const curveRise = ease(0.04, 0.26, p)
  const sampleProg = ease(0.22, 0.50, p)
  const tailHighlight = ease(0.36, 0.54, p)
  const swanRise = ease(0.50, 0.72, p)

  // ================= LEFT PANEL: NORMAL DISTRIBUTION (THIN TAIL) =================
  const lMu = leftPx + MU_OFF
  const lExt = leftPx + EXT_OFF

  // Soft empty extreme zone box on the right of threshold
  box(lExt + 4, 150, 74, BASE_Y - 154, 10, '#f4efe0', '#d2c8b2', 1.6)

  // Shared ruler guides: mean dashed line & extreme threshold dashed line
  ctx.save()
  ctx.setLineDash([4, 4])
  paint(`M${lMu} 66V${BASE_Y}`, null, '#b3bcae', 1.6)
  paint(`M${lExt} 66V${BASE_Y}`, null, '#9aa8a0', 2)
  ctx.restore()

  // Normal bell curve
  drawCurveFillAndStroke(ctx, leftPx, normalHeight, curveRise, '#32877c2e', teal)

  // Deterministic sample beads clustered strictly around center (zero in extreme zone)
  const normalOffsets = [-34, -22, -14, -6, 2, 10, 18, 28, 38, -10, 14]
  normalOffsets.forEach((dx, idx) => {
    const u = ease(0.20 + idx * 0.02, 0.34 + idx * 0.02, p)
    if (u <= 0.01) return
    const sx = lMu + dx
    const maxH = normalHeight(dx) * curveRise
    const sy = BASE_Y - 6 - (maxH * 0.52) * ((idx % 3) * 0.32 + 0.18)
    const dropY = sy - (1 - u) * 24
    ctx.save()
    ctx.globalAlpha = u
    oval(sx, dropY, 4.5, 4.5, teal, ink, 1.5)
    ctx.restore()
  })

  // Flat zero line indicator in left extreme zone (empty!)
  paint(`M${lExt + 6} ${BASE_Y - 2}H${leftPx + PLOT_R}`, null, teal, 3)

  // Shared horizontal baseline
  paint(`M${leftPx + PLOT_L} ${BASE_Y}H${leftPx + PLOT_R}`, null, ink, 2.6)

  // ================= RIGHT PANEL: FAT-TAIL DISTRIBUTION (BLACK SWAN) =================
  const rMu = rightPx + MU_OFF
  const rExt = rightPx + EXT_OFF

  // Extreme zone background tint
  box(rExt + 4, 150, 74, BASE_Y - 154, 10, '#fdf0ea', '#dfaa98', 1.8)

  // Shared ruler guides (exact same offsets as left panel)
  ctx.save()
  ctx.setLineDash([4, 4])
  paint(`M${rMu} 66V${BASE_Y}`, null, '#c8b8a4', 1.6)
  paint(`M${rExt} 66V${BASE_Y}`, null, red, 2.2)
  ctx.restore()

  // Faint ghost of left normal curve for direct same-ruler visual overlay!
  ctx.save()
  ctx.setLineDash([4, 4])
  ctx.beginPath()
  for (let x = rightPx + PLOT_L; x <= rightPx + PLOT_R; x += 2) {
    const y = BASE_Y - normalHeight(x - rMu) * curveRise
    if (x === rightPx + PLOT_L) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  }
  ctx.strokeStyle = '#32877c55'
  ctx.lineWidth = 1.8
  ctx.stroke()
  ctx.restore()

  // Fat-tail curve
  drawCurveFillAndStroke(ctx, rightPx, fatTailHeight, curveRise, '#efae3933', '#b87a1c')

  // Highlighted thick tail area past extreme threshold (elevated clearly above ground!)
  if (tailHighlight > 0.01) {
    ctx.save()
    ctx.globalAlpha = tailHighlight
    ctx.beginPath()
    ctx.moveTo(rExt, BASE_Y)
    for (let x = rExt; x <= rightPx + PLOT_R; x += 2) {
      ctx.lineTo(x, BASE_Y - fatTailHeight(x - rMu) * curveRise)
    }
    ctx.lineTo(rightPx + PLOT_R, BASE_Y)
    ctx.closePath()
    ctx.fillStyle = '#c04b2b55'
    ctx.fill()

    // Emphasize the lifted tail ridge in bold red
    ctx.beginPath()
    for (let x = rExt; x <= rightPx + PLOT_R; x += 2) {
      const y = BASE_Y - fatTailHeight(x - rMu) * curveRise
      if (x === rExt) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.strokeStyle = red
    ctx.lineWidth = 3.8
    ctx.stroke()
    ctx.restore()
  }

  // Deterministic sample beads: some spread well into the heavy tail!
  const fatOffsets = [-46, -24, -8, 12, 32, 54, 74, 102, 122]
  fatOffsets.forEach((dx, idx) => {
    const u = ease(0.24 + idx * 0.024, 0.38 + idx * 0.024, p)
    if (u <= 0.01) return
    const sx = rMu + dx
    const maxH = fatTailHeight(dx) * curveRise
    const sy = BASE_Y - 6 - Math.min(maxH * 0.45, 42) * ((idx % 2) * 0.45 + 0.25)
    const dropY = sy - (1 - u) * 22
    const isTail = dx >= 88
    ctx.save()
    ctx.globalAlpha = u
    oval(sx, dropY, isTail ? 5.2 : 4.4, isTail ? 5.2 : 4.4, isTail ? red : gold, ink, 1.5)
    ctx.restore()
  })

  // Giant red Black Swan / Rogue Wave block rising dramatically in the right extreme zone
  drawBlackSwanWave(ctx, b, rightPx + 222, BASE_Y, swanRise, p)

  // Shared horizontal baseline
  paint(`M${rightPx + PLOT_L} ${BASE_Y}H${rightPx + PLOT_R}`, null, ink, 2.6)

  // ================= BOTTOM TABLETOP EXTREME-TAIL METERS (ZERO TEXT) =================
  // Left meter: virtually zero tail risk
  drawRiskMeter(b, 68, 358, 194, 0.04 * sampleProg, teal)
  // Right meter: surges high in red
  drawRiskMeter(b, 378, 358, 194, 0.14 * tailHighlight + 0.78 * swanRise, red)
}
