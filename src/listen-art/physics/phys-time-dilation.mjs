import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '左右两台同款光子钟对照：左侧光子钟静止不动，金色光子在上下两面镜子间走短直线快速往返，下方表盘指针飞快扫过四格；右侧光子钟高速向右飞驰，光子必须斜着走更长的折线才能追上镜子，下方表盘指针明显慢了一大截，只扫过两格。'
export const beats = [[0, 0], [2, .25], [4, .54], [6, .78]]

function drawMirrorPair(ctx, b, cx, topY, botY, halfW, alpha = 1, accent = ink) {
  const { box } = b
  ctx.save()
  ctx.globalAlpha = alpha
  // Subtle light frame rods connecting the mirror pair
  box(cx - halfW + 4, topY + 6, 3, botY - topY - 12, 1, '#9fb0ab88')
  box(cx + halfW - 7, topY + 6, 3, botY - topY - 12, 1, '#9fb0ab88')
  // Top mirror
  box(cx - halfW, topY - 8, halfW * 2, 10, 4, '#c7dcd7', accent, 2.4)
  // Bottom mirror
  box(cx - halfW, botY - 2, halfW * 2, 10, 4, '#c7dcd7', accent, 2.4)
  ctx.restore()
}

function drawClockDial(ctx, b, cx, cy, r, ticks, accent) {
  const { oval, paint } = b
  // Outer brass/cream dial
  oval(cx, cy, r, r, paper, ink, 2.8)
  // Swept elapsed-time sector wedge (starting at 12 o'clock = -PI/2)
  const sweep = (ticks / 6) * Math.PI * 2
  if (sweep > 0.02) {
    ctx.save()
    ctx.beginPath()
    ctx.moveTo(cx, cy)
    ctx.arc(cx, cy, r - 5, -Math.PI / 2, -Math.PI / 2 + sweep)
    ctx.closePath()
    ctx.fillStyle = accent
    ctx.globalAlpha = 0.28
    ctx.fill()
    ctx.restore()
  }
  // 6 major tick marks around dial
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 3
    const x1 = cx + Math.cos(a) * (r - 9)
    const y1 = cy + Math.sin(a) * (r - 9)
    const x2 = cx + Math.cos(a) * (r - 3)
    const y2 = cy + Math.sin(a) * (r - 3)
    paint(`M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`, null, ink, 2)
  }
  // Clock hand
  const handA = -Math.PI / 2 + sweep
  const hx = cx + Math.cos(handA) * (r - 10)
  const hy = cy + Math.sin(handA) * (r - 10)
  paint(`M${cx} ${cy}L${hx.toFixed(1)} ${hy.toFixed(1)}`, null, accent, 3.6)
  oval(cx, cy, 4.5, 4.5, ink)
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { box, oval, grad, paint } = b

  // Warm paper backdrop & tabletop
  box(0, 0, 640, 326, 0, grad(0, 0, 0, 326, '#ddeae2', '#f2efe0'))
  box(0, 326, 640, 74, 0, '#eadcc3')
  paint('M0 326H640', null, '#d4c3a4', 2)

  // Vertical divider separating stationary (left) and moving (right) frames
  paint('M250 38V326', null, '#cfc0a6', 2)

  // Shared vertical mirror ruler (exact same height H for both clocks!)
  const topY = 76
  const botY = 196
  const pTop = topY + 10
  const pBot = botY - 10

  // Progress completes cleanly by p=0.76 so p=0.78 is 100% crisp final comparison
  const u = ease(0.04, 0.76, p)

  // ================= LEFT: STATIONARY LIGHT CLOCK (v = 0, FAST TICKS) =================
  const lx = 128
  // Subtle stationary pedestal shadow
  oval(lx, 214, 48, 7, '#8c765830')
  drawMirrorPair(ctx, b, lx, topY, botY, 38, 1, ink)

  // Vertical short photon path (4 half-bounces = 4 ticks)
  const leftTicks = u * 4
  const segL = Math.floor(Math.min(3.999, leftTicks))
  const fracL = leftTicks - segL
  const pyL = segL % 2 === 0
    ? pBot - fracL * (pBot - pTop)
    : pTop + fracL * (pBot - pTop)

  // Crisp vertical path line
  ctx.save()
  ctx.setLineDash([5, 4])
  paint(`M${lx} ${pBot}V${pTop}`, null, teal, 2.8)
  ctx.restore()
  // Bright vertical trail behind photon
  paint(`M${lx} ${segL % 2 === 0 ? pBot : pTop}V${pyL.toFixed(1)}`, null, gold, 3.6)
  // Golden photon dot
  oval(lx, pyL, 8.5, 8.5, gold, ink, 2.2)
  oval(lx - 2.5, pyL - 2.5, 2.5, 2.5, '#ffffffcc')

  // Left analog clock dial (sweeps 4/6 = 240 deg -> FAST!)
  drawClockDial(ctx, b, lx, 272, 36, leftTicks, teal)

  // ================= RIGHT: HIGH-SPEED MOVING LIGHT CLOCK (LONGER ZIGZAG, SLOW TICKS) =================
  const startX = 314
  const endX = 562
  const curX = startX + u * (endX - startX)
  const midX = (startX + endX) / 2 // 438

  // High-speed rail track beneath moving clock
  paint('M278 212H606', null, '#a89a82', 3)
  // Rightward velocity chevron indicators along rail
  for (let i = 0; i < 3; i++) {
    const cx0 = 568 + i * 11
    paint(`M${cx0} 206L${cx0 + 7} 212L${cx0} 218`, null, red, 2.4)
  }

  // Ghost mirror footprints at start and midpoint to show why photon must travel diagonally
  if (u > 0.12) {
    drawMirrorPair(ctx, b, startX, topY, botY, 30, 0.28, '#7c8f8a')
  }
  if (u > 0.52) {
    drawMirrorPair(ctx, b, midX, topY, botY, 30, 0.28, '#7c8f8a')
  }

  // Right photon completes only 2 half-bounces (up-right, then down-right -> 2 ticks!)
  const rightTicks = u * 2
  const pxR = curX
  const pyR = rightTicks <= 1
    ? pBot - rightTicks * (pBot - pTop)
    : pTop + (rightTicks - 1) * (pBot - pTop)

  // Full diagonal zigzag path drawn up to current photon position
  ctx.save()
  ctx.setLineDash([6, 4])
  paint(`M${startX} ${pBot}L${midX} ${pTop}L${endX} ${pBot}`, null, '#c04b2b55', 2.2)
  ctx.restore()

  if (rightTicks <= 1) {
    paint(`M${startX} ${pBot}L${pxR.toFixed(1)} ${pyR.toFixed(1)}`, null, red, 3.6)
  } else {
    paint(`M${startX} ${pBot}L${midX} ${pTop}L${pxR.toFixed(1)} ${pyR.toFixed(1)}`, null, red, 3.6)
  }

  // Active moving mirror pair
  drawMirrorPair(ctx, b, curX, topY, botY, 32, 1, ink)
  // Speed-streak lines trailing behind moving top & bottom mirrors
  if (u > 0.04 && u < 0.74) {
    paint(`M${curX - 42} ${topY - 3}H${curX - 64}`, null, red, 2.4)
    paint(`M${curX - 42} ${botY + 3}H${curX - 60}`, null, red, 2.4)
  }

  // Golden photon dot on moving clock
  oval(pxR, pyR, 8.5, 8.5, gold, ink, 2.2)
  oval(pxR - 2.5, pyR - 2.5, 2.5, 2.5, '#ffffffcc')

  // Right analog clock dial (sweeps only 2/6 = 120 deg -> NOTICEABLY SLOWER!)
  drawClockDial(ctx, b, 438, 272, 36, rightTicks, red)

  // ================= TABLETOP BOTTOM: DIRECT PATH-LENGTH COMPARISON BARS =================
  // Left short bar (1 vertical leg length)
  box(70, 352, 116, 20, 10, paper, ink, 2)
  box(74, 356, 62, 12, 6, teal)

  // Right long bar (1 diagonal leg length, clearly ~1.6x longer!)
  box(340, 352, 196, 20, 10, paper, ink, 2)
  box(344, 356, 132, 12, 6, red)
}
