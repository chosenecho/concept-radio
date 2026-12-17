import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '一颗金色小球沿起伏山坡滚动，脚下紧贴一根随坡度旋转的切线短板；滑经陡坡时切线急剧倾斜、右侧坡度表指针飙向红色陡坡区，经过山顶平缓处时切线放平、指针指向正中归零，山顶与陡坡切线形成直观对比。'
export const beats = [[0, 0], [2, .26], [4, .52], [6, .78]]

// Smooth Gaussian hill in x ∈ [40, 424]
const HILL_CX = 236
const HILL_SIG = 92
const HILL_BASE = 298
const HILL_AMP = 178

function hillY(x) {
  const z = (x - HILL_CX) / HILL_SIG
  return HILL_BASE - HILL_AMP * Math.exp(-z * z)
}

// Analytical derivative dy/dx (canvas y-down)
function hillDyDx(x) {
  const z = (x - HILL_CX) / HILL_SIG
  return (2 * HILL_AMP * z / HILL_SIG) * Math.exp(-z * z)
}

function drawHill(ctx, b) {
  const { paint, grad } = b
  // Subtle background ridge for editorial depth
  let bg = 'M28 324'
  for (let x = 28; x <= 436; x += 8) {
    const z = (x - 196) / 138
    const y = 304 - 110 * Math.exp(-z * z)
    bg += `L${x} ${y.toFixed(1)}`
  }
  bg += 'L436 324Z'
  paint(bg, '#cfe0d8')

  // Main foreground hill silhouette
  let fg = 'M28 324'
  let ridge = ''
  for (let x = 28; x <= 436; x += 4) {
    const y = hillY(x)
    fg += `L${x} ${y.toFixed(1)}`
    ridge += (x === 28 ? 'M' : 'L') + `${x} ${y.toFixed(1)}`
  }
  fg += 'L436 324Z'
  paint(fg, grad(0, 118, 0, 324, '#8dbab0', '#5e968b'))
  paint(ridge, null, ink, 3.2)

  // Soft strata contour inside hill
  let contour = ''
  for (let x = 58; x <= 414; x += 6) {
    const y = hillY(x) + 36
    if (y < 318) contour += (contour ? 'L' : 'M') + `${x} ${y.toFixed(1)}`
  }
  if (contour) paint(contour, null, '#ffffff44', 2)
}

function drawSlopeGauge(ctx, b, slope, peakGhost) {
  const { paint, box, oval, grad, at } = b
  const gx = 456, gy = 54, gw = 152, gh = 248
  const cx = gx + gw / 2
  // Meter housing card
  box(gx + 5, gy + 7, gw, gh, 14, '#8c765833')
  box(gx, gy, gw, gh, 14, paper, ink, 2.8)

  // Top-facing semicircle gauge: straight-up (-90°) = 0 (flat), left = uphill, right = downhill
  const dialCy = gy + 122
  const dialR = 54

  // Background dial arc
  ctx.save()
  ctx.beginPath()
  ctx.arc(cx, dialCy, dialR, Math.PI, 0, false)
  ctx.lineTo(cx, dialCy)
  ctx.closePath()
  ctx.fillStyle = '#f3ebd4'
  ctx.fill()
  ctx.restore()

  // Steep red zones on both outer wings ([-180°..-128°] and [-52°..0°])
  const arcBand = (a0, a1, color) => {
    ctx.save()
    ctx.beginPath()
    ctx.arc(cx, dialCy, dialR - 2, a0, a1, false)
    ctx.arc(cx, dialCy, dialR - 14, a1, a0, true)
    ctx.closePath()
    ctx.fillStyle = color
    ctx.fill()
    ctx.restore()
  }
  arcBand(Math.PI, Math.PI * 1.24, '#e3876b')
  arcBand(Math.PI * 1.24, Math.PI * 1.42, '#f2ca77')
  arcBand(Math.PI * 1.42, Math.PI * 1.58, '#8cc9bd')
  arcBand(Math.PI * 1.58, Math.PI * 1.76, '#f2ca77')
  arcBand(Math.PI * 1.76, Math.PI * 2, '#e3876b')

  // Outer dial rim
  ctx.save()
  ctx.beginPath()
  ctx.arc(cx, dialCy, dialR, Math.PI, 0, false)
  ctx.strokeStyle = ink
  ctx.lineWidth = 2.6
  ctx.stroke()
  ctx.restore()
  paint(`M${cx - dialR - 4} ${dialCy}H${cx + dialR + 4}`, null, ink, 2.6)

  // Center zero tick (flat summit reference)
  paint(`M${cx} ${dialCy - dialR - 6}V${dialCy - dialR + 14}`, null, teal, 3.2)

  // Wing ticks
  for (let i = 1; i <= 4; i++) {
    const aL = -Math.PI / 2 - i * 0.34
    const aR = -Math.PI / 2 + i * 0.34
    for (const a of [aL, aR]) {
      const x0 = cx + Math.cos(a) * (dialR - 12)
      const y0 = dialCy + Math.sin(a) * (dialR - 12)
      const x1 = cx + Math.cos(a) * (dialR - 3)
      const y1 = dialCy + Math.sin(a) * (dialR - 3)
      paint(`M${x0.toFixed(1)} ${y0.toFixed(1)}L${x1.toFixed(1)} ${y1.toFixed(1)}`, null, ink, 1.8)
    }
  }

  // Ghost zero needle reference at summit once visited
  if (peakGhost > 0.01) {
    ctx.save()
    ctx.globalAlpha = peakGhost * 0.5
    ctx.setLineDash([4, 3])
    paint(`M${cx} ${dialCy}V${dialCy - dialR + 12}`, null, teal, 2.2)
    ctx.setLineDash([])
    ctx.restore()
  }

  // Active needle: slope ∈ [-1.7, 1.7] -> angle offset from -90°
  const clamped = Math.max(-1.65, Math.min(1.65, slope))
  const needleAngle = -Math.PI / 2 + (clamped / 1.65) * (Math.PI * 0.44)
  const mag = Math.abs(clamped) / 1.65
  const needleCol = mag < 0.14 ? teal : mag > 0.62 ? red : gold

  at(cx, dialCy, () => {
    paint('M-4 4L0 -46L4 4Z', needleCol, ink, 2)
  }, needleAngle + Math.PI / 2)
  oval(cx, dialCy, 8, 8, gold, ink, 2.4)

  // Lower steepness magnitude bar (gives a second crystal-clear height cue on mobile)
  const barX = gx + 24, barY = gy + 154, barW = gw - 48, barH = 68
  box(barX, barY, barW, barH, 8, '#efe6cf', '#c9b896', 2)
  const fillH = Math.max(6, (barH - 12) * mag)
  box(
    barX + 8,
    barY + barH - 6 - fillH,
    barW - 16,
    fillH,
    5,
    grad(barX, barY + barH, barX, barY, teal, mag > 0.55 ? red : gold),
    ink,
    1.8
  )
  // Flat zero baseline dot
  oval(barX + barW / 2, barY + barH - 6, 4.5, 4.5, teal, ink, 1.5)
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { paint, box, oval, grad, at } = b

  // Warm paper backdrop + tabletop ground
  box(0, 0, 640, 324, 0, grad(0, 0, 0, 324, '#ddeae2', '#f2efe0'))
  box(0, 324, 640, 76, 0, '#eadcc3')
  paint('M0 324H640', null, '#d4c3a4', 2)

  drawHill(ctx, b)

  // Ball trajectory:
  // p 0.00..0.28: roll up steep left slope (x: 102 -> 171, peak steepness)
  // p 0.28..0.52: climb to flat summit (x: 171 -> 236, slope = 0)
  // p 0.52..0.74: descend to steep right slope (x: 236 -> 302, peak downhill steepness)
  // p 0.74..1.00: hold cleanly at steep right slope so p=0.78 freezes full contrast!
  let ballX
  if (p < 0.28) {
    ballX = 102 + (171 - 102) * ease(0, 0.28, p)
  } else if (p < 0.52) {
    ballX = 171 + (236 - 171) * ease(0.28, 0.52, p)
  } else {
    ballX = 236 + (302 - 236) * ease(0.52, 0.74, p)
  }

  const ballY = hillY(ballX)
  const dydx = hillDyDx(ballX) // > 0 on right downhill, < 0 on left uphill
  const angle = Math.atan(dydx)
  const mag = Math.min(1, Math.abs(dydx) / 1.65)
  const plankCol = mag < 0.14 ? teal : mag > 0.62 ? red : gold

  // Persistent flat-summit reference stamp once ball passes summit (solid at p=0.78!)
  const summitRefA = ease(0.48, 0.58, p)
  if (summitRefA > 0.01) {
    const sy = hillY(HILL_CX)
    ctx.save()
    ctx.globalAlpha = summitRefA
    // Horizontal tangent plank resting flat on the summit
    box(HILL_CX - 46, sy - 6, 92, 8, 4, teal, ink, 2.2)
    oval(HILL_CX, sy - 16, 10, 10, '#e8f6f3', teal, 2.4)
    // Subtle vertical drop guide from summit
    ctx.setLineDash([4, 4])
    paint(`M${HILL_CX} ${sy + 4}V324`, null, '#32877c66', 1.6)
    ctx.setLineDash([])
    ctx.restore()
  }

  // Slope rise/run visual right-triangle under tangent plank when steep
  if (mag > 0.22) {
    const run = 36
    const rise = run * dydx
    const tx0 = ballX - run * 0.5
    const ty0 = ballY - rise * 0.5
    const tx1 = ballX + run * 0.5
    const ty1 = ballY + rise * 0.5
    ctx.save()
    ctx.globalAlpha = Math.min(1, (mag - 0.22) * 1.4)
    paint(`M${tx0.toFixed(1)} ${ty0.toFixed(1)}H${tx1.toFixed(1)}V${ty1.toFixed(1)}Z`, '#c04b2b22')
    ctx.setLineDash([4, 3])
    paint(`M${tx0.toFixed(1)} ${ty0.toFixed(1)}H${tx1.toFixed(1)}V${ty1.toFixed(1)}`, null, red, 1.8)
    ctx.setLineDash([])
    ctx.restore()
  }

  // Rotating tangent plank hugging the curve under the ball
  at(ballX, ballY, () => {
    box(-52, -4, 104, 8, 4, plankCol, ink, 2.4)
    // End direction pips on the plank
    oval(-44, 0, 3, 3, paper)
    oval(44, 0, 3, 3, paper)
  }, angle)

  // Rolling golden ball sitting tangent on top of the plank (offset along outward normal)
  const rBall = 14
  const nx = dydx / Math.hypot(1, dydx)
  const ny = -1 / Math.hypot(1, dydx)
  const bx = ballX + nx * (rBall + 4)
  const by = ballY + ny * (rBall + 4)

  oval(bx, by, rBall, rBall, grad(bx - 6, by - 8, bx + 10, by + 10, '#fae08c', gold), ink, 2.8)
  // Specular dot that rotates with distance rolled
  const rollAng = (ballX - 102) / rBall
  oval(bx + Math.cos(rollAng) * 5, by + Math.sin(rollAng) * 5, 3.2, 3.2, paper)

  // Right-side slope meter gauge
  drawSlopeGauge(ctx, b, dydx, summitRefA)

  // Bottom tabletop comparison strip: flat summit badge (aligned under summit) vs steep slope badge
  const leftBadgeA = ease(0.48, 0.58, p)
  if (leftBadgeA > 0.01) {
    ctx.save()
    ctx.globalAlpha = leftBadgeA
    // Flat icon (teal horizontal bar directly below summit)
    oval(236, 360, 18, 18, '#e8f6f3', teal, 2.4)
    paint('M225 360H247', null, teal, 3.6)
    ctx.restore()
  }

  const rightBadgeA = ease(0.62, 0.74, p)
  if (rightBadgeA > 0.01) {
    ctx.save()
    ctx.globalAlpha = rightBadgeA
    // Steep icon (red tilted bar below steep right slope)
    oval(316, 360, 18, 18, '#fdf0ec', red, 2.4)
    paint('M307 351L325 369', null, red, 3.6)
    ctx.restore()
  }
}
