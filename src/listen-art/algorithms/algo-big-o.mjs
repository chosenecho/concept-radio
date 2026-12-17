import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '同一坐标原点出发的三条耗时曲线：随着下方输入规模滑块从左向右推大，青色平缓线几乎贴底不动，金色斜线稳步抬升，红棕色二次曲线骤然甩开并如火箭般直冲顶边。'
export const beats = [[0, 0], [2, .24], [4, .54], [6, .78]]

function curveTeal(t) {
  return 16 + Math.log2(1 + t * 7) * 8.5
}

function curveGold(t) {
  return 16 + t * 106
}

function curveRed(t) {
  return 16 + t * t * 198
}

function drawCurve(ctx, ox, oy, pw, u, fn, color, width) {
  const steps = 40
  const maxStep = Math.max(1, Math.round(steps * u))
  ctx.save()
  ctx.beginPath()
  for (let i = 0; i <= maxStep; i++) {
    const t = Math.min(u, i / steps)
    const x = ox + t * pw
    const y = oy - fn(t)
    if (i === 0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  }
  const endX = ox + u * pw
  const endY = oy - fn(u)
  ctx.lineTo(endX, endY)
  ctx.strokeStyle = color
  ctx.lineWidth = width
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.stroke()
  ctx.restore()
  return { x: endX, y: endY }
}

function drawInputCluster(b, cx, cy, big) {
  const { box } = b
  if (!big) {
    box(cx - 8, cy - 8, 16, 16, 4, teal, ink, 2)
    return
  }
  const coords = [
    [-16, 2], [0, 2], [16, 2],
    [-8, -12], [8, -12],
    [0, -26],
  ]
  coords.forEach(([dx, dy], i) => {
    const col = i === 5 ? red : i >= 3 ? gold : teal
    box(cx + dx - 6, cy + dy, 12, 12, 3, col, ink, 1.8)
  })
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { paint, box, oval, grad } = b

  // Warm paper backdrop + wooden tabletop
  box(0, 0, 640, 322, 0, grad(0, 0, 0, 322, '#ddeae2', '#f2efe0'))
  box(0, 322, 640, 78, 0, '#eadcc3')
  paint('M0 322H640', null, '#d4c3a4', 2)

  // Drafting board card
  const bx = 56, by = 24, bw = 528, bh = 276
  box(bx + 5, by + 6, bw, bh, 14, '#8c765826')
  box(bx, by, bw, bh, 14, paper, ink, 2.8)

  // Chart area inside board
  const ox = 104, oy = 274, pw = 428, ph = 222

  // Subtle drafting grid lines
  ctx.save()
  ctx.strokeStyle = '#e7ddc6'
  ctx.lineWidth = 1.2
  for (let i = 1; i <= 4; i++) {
    const gy = oy - (ph * i) / 4
    ctx.beginPath()
    ctx.moveTo(ox, gy)
    ctx.lineTo(ox + pw, gy)
    ctx.stroke()
  }
  for (let i = 1; i <= 4; i++) {
    const gx = ox + (pw * i) / 4
    ctx.beginPath()
    ctx.moveTo(gx, oy)
    ctx.lineTo(gx, oy - ph)
    ctx.stroke()
  }
  ctx.restore()

  // Axes with crisp arrowheads (no text)
  paint(`M${ox} ${oy}H${ox + pw + 10}M${ox + pw + 2} ${oy - 5}L${ox + pw + 11} ${oy}L${ox + pw + 2} ${oy + 5}`, null, ink, 2.6)
  paint(`M${ox} ${oy}V${oy - ph - 8}M${ox - 5} ${oy - ph}L${ox} ${oy - ph - 9}L${ox + 5} ${oy - ph}`, null, ink, 2.6)

  // Progress of input scale slider (reaches 1.0 by p = 0.74, solid at p = 0.78)
  const u = 0.04 + 0.96 * ease(0.06, 0.74, p)
  const curX = ox + u * pw

  // Vertical sweep hairline connecting slider to all 3 curves
  ctx.save()
  ctx.setLineDash([5, 5])
  paint(`M${curX} ${oy}V${oy - ph}`, null, '#203f3b38', 1.8)
  ctx.restore()

  // Faint shaded gap under quadratic curve as it surges away
  if (u > 0.12) {
    ctx.save()
    ctx.beginPath()
    ctx.moveTo(ox, oy - curveRed(0))
    for (let i = 1; i <= 32; i++) {
      const t = (i / 32) * u
      ctx.lineTo(ox + t * pw, oy - curveRed(t))
    }
    for (let i = 32; i >= 0; i--) {
      const t = (i / 32) * u
      ctx.lineTo(ox + t * pw, oy - curveGold(t))
    }
    ctx.closePath()
    ctx.fillStyle = '#c04b2b18'
    ctx.fill()
    ctx.restore()
  }

  // Draw the three diverging curves from the exact same origin
  const tipTeal = drawCurve(ctx, ox, oy, pw, u, curveTeal, teal, 4.4)
  const tipGold = drawCurve(ctx, ox, oy, pw, u, curveGold, gold, 4.4)
  const tipRed = drawCurve(ctx, ox, oy, pw, u, curveRed, red, 4.8)

  // Shared starting anchor dot
  oval(ox, oy - 16, 6.5, 6.5, paper, ink, 2.6)

  // Right-edge height comparison ticks once curves diverge clearly
  const divA = ease(0.56, 0.74, p)
  if (divA > 0.01) {
    ctx.save()
    ctx.globalAlpha = divA
    const rx = ox + pw + 22
    // Vertical comparison bar between teal and red tips
    paint(`M${rx} ${tipRed.y}V${tipTeal.y}`, null, '#203f3b30', 2.4)
    oval(rx, tipRed.y, 4.5, 4.5, red, ink, 1.6)
    oval(rx, tipGold.y, 4.5, 4.5, gold, ink, 1.6)
    oval(rx, tipTeal.y, 4.5, 4.5, teal, ink, 1.6)
    ctx.restore()
  }

  // Curve tip markers
  // 1. Teal calm bead
  oval(tipTeal.x, tipTeal.y, 8, 8, teal, ink, 2.4)
  oval(tipTeal.x - 2, tipTeal.y - 2, 2.2, 2.2, '#ffffffcc')

  // 2. Gold steady bead
  oval(tipGold.x, tipGold.y, 8.5, 8.5, gold, ink, 2.4)
  oval(tipGold.x - 2, tipGold.y - 2, 2.2, 2.2, '#ffffffcc')

  // 3. Red surging rocket-arrow bead
  const slope = (2 * u * 198) / pw
  const angle = Math.atan2(-slope, 1)
  if (u > 0.45) {
    const burstA = ease(0.42, 0.72, p)
    ctx.save()
    ctx.globalAlpha = burstA * 0.85
    oval(tipRed.x, tipRed.y, 16, 16, '#c04b2b26')
    // Speed streaks behind rocket tip
    const bx1 = tipRed.x - Math.cos(angle) * 18
    const by1 = tipRed.y - Math.sin(angle) * 18
    const nx = -Math.sin(angle) * 7
    const ny = Math.cos(angle) * 7
    paint(`M${bx1 + nx} ${by1 + ny}L${bx1 + nx - Math.cos(angle) * 14} ${by1 + ny - Math.sin(angle) * 14}`, null, red, 2.2)
    paint(`M${bx1 - nx} ${by1 - ny}L${bx1 - nx - Math.cos(angle) * 14} ${by1 - ny - Math.sin(angle) * 14}`, null, gold, 2.2)
    ctx.restore()
  }
  ctx.save()
  ctx.translate(tipRed.x, tipRed.y)
  ctx.rotate(angle)
  paint('M13 0L-7 -8L-3 0L-7 8Z', red, ink, 2.4)
  oval(-1, 0, 2.5, 2.5, gold)
  ctx.restore()

  // Bottom input-scale slider on tabletop
  const sy = 362
  const trackX = 148, trackW = 344
  drawInputCluster(b, 108, sy, false)
  drawInputCluster(b, 536, sy + 6, true)

  box(trackX, sy - 5, trackW, 10, 5, '#d8cab0', ink, 2)
  box(trackX, sy - 5, trackW * u, 10, 5, grad(trackX, sy, trackX + trackW, sy, teal, gold, red))
  // Slider knob
  const knobX = trackX + trackW * u
  oval(knobX, sy, 14, 14, paper, ink, 2.8)
  oval(knobX, sy, 6, 6, u > 0.65 ? red : u > 0.35 ? gold : teal, ink, 1.6)
}
