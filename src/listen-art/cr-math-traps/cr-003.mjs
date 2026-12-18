import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '左右同尺通勤耗时对照：左侧前两天稳在绿色均值虚线附近，第三天遇上一串红灯冲上红色极端高点，第四、五天照常出发又自然回落回原均值线（回归均值）；右侧第三天起连续多天稳在新的高水平平台线上，才是真实水平改变。'
export const beats = [[0, 0], [2, .26], [4, .54], [6, .78]]

const PANEL_W = 284
const PANEL_H = 294
const PANEL_Y = 26
const BASE_Y = 292
const MEAN_Y = 196
const NEW_MEAN_Y = 118

function drawTrafficLight(b, cx, cy, litU) {
  const { box, oval } = b
  // Compact traffic signal housing next to the red-light spike
  box(cx - 12, cy - 30, 24, 60, 7, '#354b47', ink, 2.2)
  const r = 5.4
  const ys = [cy - 18, cy, cy + 18]
  ys.forEach((ly, i) => {
    const active = litU > i * 0.25
    const glow = Math.max(0, Math.min(1, (litU - i * 0.22) / 0.25))
    oval(cx, ly, r, r, active ? red : '#556864', ink, 1.4)
    if (glow > 0.5) {
      oval(cx - 1.5, ly - 1.5, 1.8, 1.8, '#ffd4c7')
    }
  })
}

function drawDayStem(ctx, b, x, targetY, u, fillColor, isExtreme = false) {
  if (u <= 0.01) return
  const { paint, oval } = b
  const topY = BASE_Y - (BASE_Y - targetY) * u
  ctx.save()
  ctx.globalAlpha = Math.min(1, u * 1.4)
  paint(`M${x} ${BASE_Y}V${topY}`, null, isExtreme ? red : '#7a948e', isExtreme ? 4 : 3)
  oval(x, topY, isExtreme ? 9.5 : 7.5, isExtreme ? 9.5 : 7.5, fillColor, ink, 2.2)
  if (isExtreme) {
    oval(x, topY, 3.2, 3.2, paper)
  }
  ctx.restore()
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { box, oval, grad, paint } = b

  // Warm paper editorial backdrop & tabletop
  box(0, 0, 640, 336, 0, grad(0, 0, 0, 336, '#ddeae2', '#f2efe0'))
  box(0, 336, 640, 64, 0, '#eadcc3')
  paint('M0 336H640', null, '#d4c3a4', 2)

  const leftPx = 24
  const rightPx = 332

  // Two equal-scale panels sharing the exact same vertical ruler
  box(leftPx, PANEL_Y, PANEL_W, PANEL_H, 16, paper, '#cbbca0', 2.4)
  box(rightPx, PANEL_Y, PANEL_W, PANEL_H, 16, paper, '#cbbca0', 2.4)

  // Shared normal fluctuation bands around original mean
  box(leftPx + 18, MEAN_Y - 16, PANEL_W - 36, 32, 8, '#32877c16')
  box(rightPx + 18, MEAN_Y - 16, PANEL_W - 36, 32, 8, '#32877c16')

  // Shared original mean dashed line across both panels
  ctx.save()
  ctx.setLineDash([6, 5])
  paint(`M${leftPx + 18} ${MEAN_Y}H${leftPx + PANEL_W - 18}`, null, teal, 2.4)
  paint(`M${rightPx + 18} ${MEAN_Y}H${rightPx + PANEL_W - 18}`, null, teal, 2.4)
  ctx.restore()

  // ================= LEFT PANEL: REGRESSION TO THE MEAN =================
  const lXs = [leftPx + 46, leftPx + 94, leftPx + 142, leftPx + 190, leftPx + 238]
  const lYs = [MEAN_Y + 4, MEAN_Y - 6, 78, MEAN_Y + 5, MEAN_Y - 4]

  const lU0 = ease(0.04, 0.16, p)
  const lU1 = ease(0.10, 0.22, p)
  const lU2 = ease(0.22, 0.38, p) // Day 3 extreme red-light spike
  const lightLit = ease(0.24, 0.40, p)
  const lU3 = ease(0.42, 0.54, p) // Day 4 snaps back to mean
  const lU4 = ease(0.50, 0.62, p) // Day 5 stays near mean
  const retArrowU = ease(0.46, 0.60, p)

  // Connecting polyline for left 5 days
  const lPoints = [
    { x: lXs[0], y: BASE_Y - (BASE_Y - lYs[0]) * lU0, u: lU0 },
    { x: lXs[1], y: BASE_Y - (BASE_Y - lYs[1]) * lU1, u: lU1 },
    { x: lXs[2], y: BASE_Y - (BASE_Y - lYs[2]) * lU2, u: lU2 },
    { x: lXs[3], y: BASE_Y - (BASE_Y - lYs[3]) * lU3, u: lU3 },
    { x: lXs[4], y: BASE_Y - (BASE_Y - lYs[4]) * lU4, u: lU4 },
  ]
  ctx.save()
  ctx.strokeStyle = '#9aaea8'
  ctx.lineWidth = 2.4
  ctx.beginPath()
  let started = false
  for (const pt of lPoints) {
    if (pt.u <= 0.05) continue
    if (!started) { ctx.moveTo(pt.x, pt.y); started = true }
    else ctx.lineTo(pt.x, pt.y)
  }
  if (started) ctx.stroke()
  ctx.restore()

  // Draw left 5 day stems & dots
  drawDayStem(ctx, b, lXs[0], lYs[0], lU0, teal)
  drawDayStem(ctx, b, lXs[1], lYs[1], lU1, teal)
  drawDayStem(ctx, b, lXs[2], lYs[2], lU2, red, true)
  drawDayStem(ctx, b, lXs[3], lYs[3], lU3, teal)
  drawDayStem(ctx, b, lXs[4], lYs[4], lU4, teal)

  // Three-red traffic light icon beside Day 3 peak (explains random red-light streak)
  if (lightLit > 0.01) {
    ctx.save()
    ctx.globalAlpha = ease(0.22, 0.30, p)
    drawTrafficLight(b, lXs[2] + 34, 84, lightLit)
    ctx.restore()
  }

  // Bold curved return-to-mean arrow from Day 3 spike down to Day 4
  if (retArrowU > 0.01) {
    ctx.save()
    ctx.globalAlpha = retArrowU
    paint(
      `M${lXs[2] + 10} ${lYs[2] + 18}Q${lXs[2] + 46} ${lYs[2] + 54} ${lXs[3] - 6} ${lYs[3] - 18}`,
      null, teal, 3.6
    )
    paint(
      `M${lXs[3] - 16} ${lYs[3] - 25}L${lXs[3] - 5} ${lYs[3] - 16}L${lXs[3] - 2} ${lYs[3] - 30}`,
      null, teal, 3.6
    )
    ctx.restore()
  }

  // Left horizontal baseline
  paint(`M${leftPx + 18} ${BASE_Y}H${leftPx + PANEL_W - 18}`, null, ink, 2.6)

  // ================= RIGHT PANEL: TRUE LEVEL SHIFT (SUSTAINED PLATEAU) =================
  const rXs = [rightPx + 46, rightPx + 94, rightPx + 142, rightPx + 190, rightPx + 238]
  const rYs = [MEAN_Y - 3, MEAN_Y + 4, NEW_MEAN_Y + 3, NEW_MEAN_Y - 4, NEW_MEAN_Y + 2]

  const rU0 = ease(0.10, 0.22, p)
  const rU1 = ease(0.16, 0.28, p)
  const rU2 = ease(0.46, 0.58, p)
  const rU3 = ease(0.54, 0.66, p)
  const rU4 = ease(0.62, 0.72, p)
  const plateauU = ease(0.64, 0.74, p)

  // New upper steady band & dashed line once sustained shift appears
  if (plateauU > 0.01) {
    ctx.save()
    ctx.globalAlpha = plateauU
    box(rightPx + 124, NEW_MEAN_Y - 15, PANEL_W - 142, 30, 8, '#efae3928')
    ctx.setLineDash([6, 5])
    paint(`M${rightPx + 124} ${NEW_MEAN_Y}H${rightPx + PANEL_W - 18}`, null, '#b87a1c', 2.4)
    ctx.restore()
  }

  const rPoints = [
    { x: rXs[0], y: BASE_Y - (BASE_Y - rYs[0]) * rU0, u: rU0 },
    { x: rXs[1], y: BASE_Y - (BASE_Y - rYs[1]) * rU1, u: rU1 },
    { x: rXs[2], y: BASE_Y - (BASE_Y - rYs[2]) * rU2, u: rU2 },
    { x: rXs[3], y: BASE_Y - (BASE_Y - rYs[3]) * rU3, u: rU3 },
    { x: rXs[4], y: BASE_Y - (BASE_Y - rYs[4]) * rU4, u: rU4 },
  ]
  ctx.save()
  ctx.strokeStyle = '#b8965a'
  ctx.lineWidth = 2.4
  ctx.beginPath()
  let rStarted = false
  for (const pt of rPoints) {
    if (pt.u <= 0.05) continue
    if (!rStarted) { ctx.moveTo(pt.x, pt.y); rStarted = true }
    else ctx.lineTo(pt.x, pt.y)
  }
  if (rStarted) ctx.stroke()
  ctx.restore()

  drawDayStem(ctx, b, rXs[0], rYs[0], rU0, teal)
  drawDayStem(ctx, b, rXs[1], rYs[1], rU1, teal)
  drawDayStem(ctx, b, rXs[2], rYs[2], rU2, gold)
  drawDayStem(ctx, b, rXs[3], rYs[3], rU3, gold)
  drawDayStem(ctx, b, rXs[4], rYs[4], rU4, gold)

  // Solid plateau bracket above the 3 sustained high days
  if (plateauU > 0.01) {
    ctx.save()
    ctx.globalAlpha = plateauU
    paint(
      `M${rXs[2] - 8} ${NEW_MEAN_Y - 24}V${NEW_MEAN_Y - 32}H${rXs[4] + 8}V${NEW_MEAN_Y - 24}`,
      null, red, 3
    )
    // Upward step arrow between Day 2 and Day 3
    paint(
      `M${rXs[1] + 18} ${MEAN_Y - 12}V${NEW_MEAN_Y + 6}M${rXs[1] + 11} ${NEW_MEAN_Y + 14}L${rXs[1] + 18} ${NEW_MEAN_Y + 4}L${rXs[1] + 25} ${NEW_MEAN_Y + 14}`,
      null, red, 3
    )
    ctx.restore()
  }

  // Right horizontal baseline
  paint(`M${rightPx + 18} ${BASE_Y}H${rightPx + PANEL_W - 18}`, null, ink, 2.6)

  // ================= BOTTOM TABLETOP SUMMARY GLYPHS (ZERO TEXT) =================
  // Left glyph: arch up and back onto the flat teal mean line
  const leftGlyphU = ease(0.56, 0.70, p)
  if (leftGlyphU > 0.01) {
    ctx.save()
    ctx.globalAlpha = leftGlyphU
    paint('M94 374H238', null, teal, 3)
    paint('M126 374Q166 338 206 374', null, red, 2.6)
    oval(206, 374, 5.5, 5.5, teal, ink, 1.8)
    ctx.restore()
  }

  // Right glyph: step up and stay flat on the new upper line
  if (plateauU > 0.01) {
    ctx.save()
    ctx.globalAlpha = plateauU
    paint('M402 378H458V354H546', null, red, 3)
    oval(482, 354, 5, 5, gold, ink, 1.8)
    oval(510, 354, 5, 5, gold, ink, 1.8)
    oval(538, 354, 5, 5, gold, ink, 1.8)
    ctx.restore()
  }
}
