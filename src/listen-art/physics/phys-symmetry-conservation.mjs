import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '上方对称轨道上两颗球相向压缩中央弹簧再镜像弹开，左右翻转完全一致；下方总能量条紧贴固定标尺挡块，虽然青色动能段与红色势能段剧烈此消彼长，但总长度始终严丝合缝不变。'
export const beats = [[0, 0], [2, .25], [4, .65], [6, .78]]

function drawSpring(ctx, x1, x2, cy, coils, amp, stroke) {
  const len = x2 - x1
  ctx.beginPath()
  ctx.moveTo(x1, cy)
  const lead = Math.min(10, len * 0.12)
  ctx.lineTo(x1 + lead, cy)
  const usable = Math.max(4, len - lead * 2)
  for (let i = 0; i < coils; i++) {
    const t0 = (i + 0.25) / coils
    const t1 = (i + 0.75) / coils
    ctx.lineTo(x1 + lead + usable * t0, cy - amp)
    ctx.lineTo(x1 + lead + usable * t1, cy + amp)
  }
  ctx.lineTo(x2 - lead, cy)
  ctx.lineTo(x2, cy)
  ctx.strokeStyle = stroke
  ctx.lineWidth = 3
  ctx.stroke()
}

function drawMotionArrow(paint, x, y, dir, len, col) {
  if (len < 8) return
  const x2 = x + dir * len
  paint(`M${x.toFixed(1)} ${y}H${x2.toFixed(1)}`, null, col, 3.2)
  paint(
    `M${(x2 - dir * 9).toFixed(1)} ${y - 6.5}L${x2.toFixed(1)} ${y}L${(x2 - dir * 9).toFixed(1)} ${y + 6.5}`,
    null, col, 3.2
  )
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { paint, box, oval, grad } = b

  // Backdrop wall + table floor
  box(0, 0, 640, 336, 0, grad(0, 0, 0, 336, '#ddeae2', '#f2efe0'))
  box(0, 336, 640, 64, 0, '#eadcc3')
  paint('M0 336H640', null, '#d4c3a4', 2)

  // --- TOP STAGE: SYMMETRIC TWO-BALL COLLISION WITH CENTRAL SPRING ---
  // Lab rail pedestal
  box(66, 186, 508, 18, 6, '#d9cbb2', ink, 2.8)
  box(96, 204, 24, 18, 3, '#bfa988', ink, 2.2)
  box(520, 204, 24, 18, 3, '#bfa988', ink, 2.2)
  // Left & right symmetric end bumpers
  box(74, 134, 14, 52, 4, '#b8a484', ink, 2.4)
  box(552, 134, 14, 52, 4, '#b8a484', ink, 2.4)

  // Mirror symmetry axis down the exact center (x = 320)
  ctx.save()
  ctx.setLineDash([7, 6])
  paint('M320 42V220', null, gold, 2.6)
  ctx.restore()
  // Mirror diamond crest at top of symmetry axis
  paint('M320 30L330 42L320 54L310 42Z', gold, ink, 2.2)

  // Full-swing symmetric oscillation so p=0.25, p=0.65, p=0.78 show dramatic energy exchange:
  // p=0.00..0.28: inward rush to peak compression (at p=0.25: comp ~ 0.96 -> ~86% Red potential, ~14% Teal kinetic)
  // p=0.28..0.66: rebound outward to wide separation (at p=0.65: comp ~ 0.02 -> ~8% Red potential, ~92% Teal kinetic)
  // p=0.66..0.82: bounce off bumpers back inward (at p=0.78: comp ~ 0.77 -> ~71% Red potential, ~29% Teal kinetic)
  // p=0.82..1.00: rebound back to starting wide separation for seamless looping
  let comp = 0.02
  let velDir = 1 // +1 moving inward, -1 moving outward
  if (p < 0.28) {
    comp = 0.02 + 0.96 * ease(0.02, 0.27, p)
    velDir = 1
  } else if (p < 0.66) {
    comp = 0.98 - 0.96 * ease(0.28, 0.65, p)
    velDir = -1
  } else if (p < 0.84) {
    comp = 0.02 + 0.86 * ease(0.66, 0.82, p)
    velDir = 1
  } else {
    comp = 0.88 - 0.86 * ease(0.84, 1.0, p)
    velDir = -1
  }

  // Potential energy fraction (red) vs Kinetic energy fraction (teal), strictly summing to 1.0
  const potFrac = Math.max(0.08, Math.min(0.88, 0.08 + comp * 0.80))
  const kinFrac = 1 - potFrac

  // Symmetric ball positions: ball radius 22, resting cleanly on rail top y=186 => cy = 164
  const ballR = 22
  const cy = 164
  const maxDist = 188
  const minDist = 52
  const dist = maxDist - comp * (maxDist - minDist)
  const lx = 320 - dist
  const rx = 320 + dist

  // Symmetric outer reference ghost rings
  const mirrorCueA = ease(0.12, 0.24, p)
  if (mirrorCueA > 0.01) {
    ctx.save()
    ctx.globalAlpha = mirrorCueA * 0.32
    oval(320 - maxDist, cy, ballR, ballR, null, teal, 2)
    oval(320 + maxDist, cy, ballR, ballR, null, teal, 2)
    ctx.restore()
  }

  // Central spring connecting the inner edges of the two balls
  if (comp > 0.2) {
    ctx.save()
    ctx.globalAlpha = comp * 0.28
    oval(320, cy, Math.max(18, (dist - ballR) * 0.92), 26, red)
    ctx.restore()
  }
  drawSpring(ctx, lx + ballR, rx - ballR, cy, 8, 10 + comp * 9, comp > 0.45 ? red : ink)

  // Left & right identical symmetric balls (teal body with warm highlight)
  for (const bx of [lx, rx]) {
    oval(bx, 185, 19, 4.5, '#6a5d4733')
    oval(bx, cy, ballR, ballR, grad(bx - 12, cy - 12, bx + 14, cy + 14, '#56b5a9', teal), ink, 3)
    oval(bx - 7, cy - 7, 5.5, 4, '#ffffff55')
  }

  // Symmetric velocity arrows (clipped safely inside bumper walls x=94..546)
  const arrowLen = kinFrac * 56
  if (arrowLen >= 9) {
    if (velDir > 0) {
      const startL = Math.max(96, lx - ballR - 8 - arrowLen)
      const endL = lx - ballR - 8
      const startR = Math.min(544, rx + ballR + 8 + arrowLen)
      const endR = rx + ballR + 8
      drawMotionArrow(paint, startL, cy, 1, Math.max(0, endL - startL), teal)
      drawMotionArrow(paint, startR, cy, -1, Math.max(0, startR - endR), teal)
    } else {
      const spaceL = Math.max(0, (lx - ballR - 8) - 96)
      const lenOut = Math.min(arrowLen, spaceL)
      drawMotionArrow(paint, lx - ballR - 8, cy, -1, lenOut, teal)
      drawMotionArrow(paint, rx + ballR + 8, cy, 1, lenOut, teal)
    }
  }

  // Mirror flip arc arrow above symmetry axis (clear visual cue that L <-> R swap is identical)
  if (mirrorCueA > 0.01) {
    ctx.save()
    ctx.globalAlpha = mirrorCueA
    paint('M262 84Q320 52 378 84', null, gold, 3.2)
    paint('M273 74L261 85L276 88', null, gold, 3.2)
    paint('M367 74L379 85L364 88', null, gold, 3.2)
    ctx.restore()
  }

  // --- BOTTOM STAGE: CONSERVATION RULER BAR (TOTAL LENGTH STRICTLY LOCKED!) ---
  const barX = 110
  const barY = 258
  const barW = 420
  const barH = 42

  // Conservation gauge housing resting on table
  box(78, 236, 484, 100, 14, '#f7f1de', ink, 2.8)

  // Fixed brass caliper brackets at x=barX and x=barX+barW (immovable reference!)
  box(barX - 12, barY - 10, 12, barH + 20, 4, gold, ink, 2.6)
  box(barX + barW, barY - 10, 12, barH + 20, 4, gold, ink, 2.6)

  // Subtle ruler ticks along top of fixed bar
  for (let i = 0; i <= 10; i++) {
    const tx = barX + (barW * i) / 10
    const tall = i % 5 === 0
    paint(`M${tx} ${barY - 2}V${barY - (tall ? 9 : 5)}`, null, '#9c8f77', 1.8)
  }

  // Recessed bar track
  box(barX, barY, barW, barH, 6, '#e6dcc5', ink, 2.2)

  // Teal segment (kinetic) + Red segment (potential) ALWAYS sum to exact barW!
  const tealW = Math.round(barW * kinFrac)
  const redW = barW - tealW

  // Left teal bar
  box(barX + 1.5, barY + 1.5, Math.max(4, tealW - 1.5), barH - 3, 5, grad(barX, barY, barX, barY + barH, '#51afa3', teal), ink, 2)
  // Right red bar
  box(barX + tealW, barY + 1.5, Math.max(4, redW - 1.5), barH - 3, 5, grad(barX + tealW, barY, barX + tealW, barY + barH, '#dc6747', red), ink, 2)

  // Sliding seam divider pin between teal & red segments
  const seamX = barX + tealW
  box(seamX - 4, barY - 4, 8, barH + 8, 4, paper, ink, 2.4)
  oval(seamX, barY + barH / 2, 2.5, 2.5, ink)

  // Bottom fixed total-length lock brace connecting both immovable calipers
  const braceY = barY + barH + 14
  paint(`M${barX} ${braceY - 5}V${braceY}H${barX + barW}V${braceY - 5}`, null, ink, 2.6)
  // Center lock emblem on the total-length brace
  oval(320, braceY, 10, 10, gold, ink, 2.2)
  paint('M316 312H324M316 316H324', null, ink, 2)

  // Speed chevron in left teal segment & spring zigzag in right red segment (no text)
  if (tealW > 42) {
    const cxT = barX + tealW * 0.5
    paint(`M${cxT - 6} ${barY + 14}L${cxT + 4} ${barY + 21}L${cxT - 6} ${barY + 28}`, null, paper, 2.8)
  }
  if (redW > 42) {
    const cxR = barX + tealW + redW * 0.5
    paint(`M${cxR - 9} ${barY + 21}L${cxR - 5} ${barY + 15}L${cxR} ${barY + 27}L${cxR + 5} ${barY + 15}L${cxR + 9} ${barY + 21}`, null, paper, 2.4)
  }
}
