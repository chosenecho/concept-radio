import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '上下两条起点对齐的水平跑道上，分别停着空购物车和装满重货的购物车；两者受到完全等长的红色水平推力后，空购物车迅速加速冲出很远且身后频闪点间距越来越宽，满载购物车提速缓慢只前进一小段。'
export const beats = [[0, 0], [2, .26], [5, .56], [7, .78]]

function drawArrow(paint, x1, y1, x2, y2, color, width = 3.6, head = 10) {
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

function drawCart(b, x, trackY, loaded) {
  const { box, oval, paint } = b
  // Wheels resting exactly on trackY
  const wheelR = 9
  const wy = trackY - wheelR
  oval(x + 18, wy, wheelR, wheelR, '#5c5347', ink, 2.2)
  oval(x + 18, wy, 3.2, 3.2, paper)
  oval(x + 68, wy, wheelR, wheelR, '#5c5347', ink, 2.2)
  oval(x + 68, wy, 3.2, 3.2, paper)

  // Bottom chassis frame
  paint(`M${x + 12} ${wy - 4}H${x + 76}M${x + 16} ${wy - 4}L${x + 8} ${wy - 54}L${x - 4} ${wy - 60}`, null, ink, 3.2)
  // Handle grip
  box(x - 10, wy - 64, 12, 8, 3, red, ink, 2)

  // Heavy cargo boxes inside cart (drawn behind front grille when loaded)
  if (loaded) {
    box(x + 16, wy - 62, 28, 38, 4, '#c77a3a', ink, 2.2)
    box(x + 42, wy - 56, 30, 32, 4, '#8c6b4f', ink, 2.2)
    box(x + 24, wy - 76, 34, 20, 4, gold, ink, 2.2)
    // Strapping bands on heavy boxes
    paint(`M${x + 30} ${wy - 62}V${wy - 24}M${x + 57} ${wy - 56}V${wy - 24}`, null, '#203f3b55', 2)
  }

  // Metal wire basket trapezoid
  const basket = new Path2D()
  basket.moveTo(x + 10, wy - 52)
  basket.lineTo(x + 84, wy - 48)
  basket.lineTo(x + 74, wy - 16)
  basket.lineTo(x + 16, wy - 16)
  basket.closePath()
  paint(basket, loaded ? '#ffffff44' : '#ffffff88', ink, 2.6)

  // Wire mesh cross lines
  paint(
    `M${x + 13} ${wy - 34}H${x + 79}` +
    `M${x + 30} ${wy - 50}L${x + 32} ${wy - 16}` +
    `M${x + 50} ${wy - 49}L${x + 50} ${wy - 16}` +
    `M${x + 68} ${wy - 48}L${x + 64} ${wy - 16}`,
    null,
    '#203f3b88',
    1.6
  )
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { box, oval, grad, paint } = b

  // Warm paper backdrop & tabletop
  box(0, 0, 640, 326, 0, grad(0, 0, 0, 326, '#ddeae2', '#f2efe0'))
  box(0, 326, 640, 74, 0, '#eadcc3')
  paint('M0 326H640', null, '#d4c3a4', 2)

  // Two parallel horizontal tracks with aligned starting line
  const startX = 132
  const track1Y = 148
  const track2Y = 286

  // Track floors
  box(36, track1Y, 568, 12, 4, '#d9cdb6', ink, 2)
  box(36, track2Y, 568, 12, 4, '#d9cdb6', ink, 2)

  // Aligned starting line across both tracks
  ctx.save()
  ctx.setLineDash([5, 5])
  paint(`M${startX} 40V314`, null, '#203f3b55', 2)
  ctx.restore()
  oval(startX, track1Y + 6, 4.5, 4.5, gold, ink, 1.6)
  oval(startX, track2Y + 6, 4.5, 4.5, gold, ink, 1.6)

  // Uniform acceleration physics: s(t) = 0.5 * a * t^2
  // Motion runs cleanly from p = 0.16 to p = 0.74, then holds solid for p = 0.78 inspection
  const pushOn = ease(0.10, 0.18, p)
  const t = Math.max(0, Math.min(1, (p - 0.16) / 0.58))
  const s = t * t

  // Empty cart: small mass -> large acceleration (travels 306px, leaves >=26px right margin with velocity arrow)
  // Loaded cart: ~3.1x mass -> small acceleration (travels 98px)
  const dx1 = 306 * s
  const dx2 = 98 * s
  const x1 = startX + dx1
  const x2 = startX + dx2

  // Strobe dots showing widening intervals (acceleration!) behind each cart
  const strobeTimes = [0.25, 0.50, 0.75, 1.0]
  for (let i = 0; i < strobeTimes.length; i++) {
    const st = strobeTimes[i]
    if (t >= st) {
      const sx1 = startX + 306 * st * st
      const sx2 = startX + 98 * st * st
      // Connect start to current with subtle teal speed track
      if (i < strobeTimes.length - 1 && t >= strobeTimes[i + 1]) {
        const nx1 = startX + 306 * strobeTimes[i + 1] * strobeTimes[i + 1]
        const nx2 = startX + 98 * strobeTimes[i + 1] * strobeTimes[i + 1]
        paint(`M${sx1.toFixed(1)} ${track1Y - 3}H${nx1.toFixed(1)}`, null, '#32877c55', 3)
        paint(`M${sx2.toFixed(1)} ${track2Y - 3}H${nx2.toFixed(1)}`, null, '#32877c55', 3)
      }
      oval(sx1, track1Y - 3, 4.5, 4.5, teal, ink, 1.4)
      oval(sx2, track2Y - 3, 4.5, 4.5, teal, ink, 1.4)
    }
  }

  // Draw both carts
  drawCart(b, x1, track1Y, false)
  drawCart(b, x2, track2Y, true)

  // IDENTICAL red pushing force arrows behind both handles (same length = 66px!)
  if (pushOn > 0.01) {
    ctx.save()
    ctx.globalAlpha = pushOn
    const forceLen = 66
    const fy1 = track1Y - 62
    const fy2 = track2Y - 62
    // Equal-length thick red force arrows
    drawArrow(paint, x1 - 14 - forceLen, fy1, x1 - 14, fy1, red, 4.6, 11)
    drawArrow(paint, x2 - 14 - forceLen, fy2, x2 - 14, fy2, red, 4.6, 11)
    // Small brass caliper ticks on force arrows to visually confirm equal length
    paint(
      `M${(x1 - 14 - forceLen).toFixed(1)} ${fy1 - 7}V${fy1 + 7}` +
      `M${(x2 - 14 - forceLen).toFixed(1)} ${fy2 - 7}V${fy2 + 7}`,
      null,
      red,
      2.4
    )
    ctx.restore()
  }

  // Velocity / Acceleration result arrows in front of carts (proportional to v = a * t)
  if (t > 0.04) {
    const vLen1 = 14 + 72 * t
    const vLen2 = 8 + 24 * t
    drawArrow(paint, x1 + 90, track1Y - 40, x1 + 90 + vLen1, track1Y - 40, teal, 4.2, 10)
    drawArrow(paint, x2 + 90, track2Y - 40, x2 + 90 + vLen2, track2Y - 40, teal, 4.2, 9)
  }

  // ================= TABLETOP BOTTOM: EQUAL FORCE -> DIFFERENT ACCELERATION GAUGE =================
  // Left group: two identical red force bars (same F)
  box(48, 338, 166, 48, 10, paper, ink, 2.2)
  box(64, 348, 134, 11, 5, red, ink, 1.5)
  box(64, 366, 134, 11, 5, red, ink, 1.5)

  // Middle mass icons: small weight vs large weight
  box(236, 338, 96, 48, 10, paper, ink, 2.2)
  // Small mass icon (top)
  box(274, 345, 20, 14, 3, '#b8a990', ink, 1.8)
  // Large mass icon (bottom)
  box(254, 364, 60, 16, 4, '#8c6b4f', ink, 2)

  // Right group: resulting acceleration / speed bars (long vs short)
  box(354, 338, 238, 48, 10, paper, ink, 2.2)
  const barGrow = ease(0.20, 0.72, p)
  // Top bar (empty cart -> huge acceleration)
  box(370, 348, 206, 11, 5, '#e8e2d0', ink, 1.4)
  box(370, 348, Math.max(12, 206 * (0.12 + 0.88 * barGrow)), 11, 5, teal, ink, 1.4)
  // Bottom bar (loaded cart -> small acceleration)
  box(370, 366, 206, 11, 5, '#e8e2d0', ink, 1.4)
  box(370, 366, Math.max(12, 62 * (0.20 + 0.80 * barGrow)), 11, 5, teal, ink, 1.4)
}
