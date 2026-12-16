import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '两张同尺寸黑胶唱片与同基线播放柱起步几乎持平，左侧仅微高一点。左唱片升上顶部首页大聚光灯推荐位后，听众光点源源不断涌入，左侧播放柱迅速攀升，用水平虚线对比可见把右侧远远甩开。'
export const beats = [[0, 0], [2, .24], [4, .56], [6, .78]]

function drawVinyl(ctx, b, cx, cy, r, labelColor, spinAngle, highlight = 0) {
  const { oval, paint } = b
  ctx.save()
  ctx.translate(cx, cy)

  // Soft elevation shadow
  oval(0, r * 0.14 + 5, r * 0.92, r * 0.22, '#203f3b22')

  // Outer spotlight ring when featured
  if (highlight > 0.01) {
    ctx.save()
    ctx.globalAlpha = highlight * 0.55
    oval(0, 0, r + 8, r + 8, null, gold, 4)
    ctx.restore()
  }

  // Vinyl body
  oval(0, 0, r, r, ink, ink, 2.4)

  // Rotating grooves & specular sheen so rotation is unmistakably visible
  ctx.save()
  ctx.rotate(spinAngle)
  oval(0, 0, r * 0.78, r * 0.78, null, '#3e625d', 1.4)
  oval(0, 0, r * 0.58, r * 0.58, null, '#3e625d', 1.4)
  // Subtle light reflection wedges
  paint(`M${-r * 0.25} ${-r * 0.85}L${-r * 0.06} ${-r * 0.42}L${r * 0.16} ${-r * 0.4}L${r * 0.45} ${-r * 0.76}Z`, '#ffffff24')
  paint(`M${r * 0.25} ${r * 0.85}L${r * 0.06} ${r * 0.42}L${-r * 0.16} ${r * 0.4}L${-r * 0.45} ${r * 0.76}Z`, '#ffffff1c')
  ctx.restore()

  // Center label
  oval(0, 0, r * 0.4, r * 0.4, labelColor, paper, 2)
  // Play triangle emblem in center (zero text)
  paint(`M${-r * 0.11} ${-r * 0.15}L${r * 0.17} 0L${-r * 0.11} ${r * 0.15}Z`, paper)

  ctx.restore()
}

function drawCrown(ctx, b, cx, cy, scale = 1, alpha = 1) {
  if (alpha <= 0.01) return
  const { paint } = b
  ctx.save()
  ctx.globalAlpha *= alpha
  ctx.translate(cx, cy)
  ctx.scale(scale, scale)
  paint('M-16 10L-19 -8L-7 1L0 -12L7 1L19 -8L16 10Z', gold, ink, 2)
  ctx.restore()
}

// Deterministic listener-click particles streaming toward the records
const leftParticles = [
  { s: .28, e: .42, sx: 46, sy: 68 },
  { s: .32, e: .46, sx: 330, sy: 56 },
  { s: .36, e: .50, sx: 54, sy: 144 },
  { s: .40, e: .54, sx: 326, sy: 120 },
  { s: .44, e: .58, sx: 48, sy: 96 },
  { s: .48, e: .62, sx: 324, sy: 76 },
  { s: .52, e: .66, sx: 58, sy: 158 },
  { s: .56, e: .70, sx: 332, sy: 102 },
  { s: .60, e: .74, sx: 50, sy: 82 },
  { s: .64, e: .78, sx: 320, sy: 64 },
  { s: .68, e: .82, sx: 60, sy: 136 },
  { s: .72, e: .86, sx: 328, sy: 112 },
]

const rightParticles = [
  { s: .38, e: .56, sx: 594, sy: 92 },
  { s: .62, e: .80, sx: 590, sy: 154 },
]

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { box, oval, grad, paint } = b

  // Warm paper editorial backdrop & unified baseline desk
  box(0, 0, 640, 352, 0, grad(0, 0, 0, 352, '#ddeae2', '#f2efe0'))
  box(0, 352, 640, 48, 0, '#eadcc3')
  paint('M0 352H640', null, '#c9b695', 2.4)

  // Phase controls
  const liftU = ease(.14, .28, p)        // Left record rises into top homepage spotlight slot
  const growthU = ease(.26, .84, p)      // Cumulative audience inflow
  const compareA = ease(.66, .76, p)     // Horizontal dashed comparison lines & gap arrow

  // --- Homepage Featured Spotlight Frame (Top Left) ---
  const spotX = 82, spotY = 22, spotW = 226, spotH = 152
  // Spotlight cone shining down onto featured slot
  if (liftU > 0.02) {
    ctx.save()
    ctx.globalAlpha = liftU * 0.42
    paint(
      `M172 22L218 22L294 174L96 174Z`,
      grad(195, 22, 195, 174, '#ffdf78', '#ffdf7800')
    )
    ctx.restore()
  }

  // Featured frame card
  box(
    spotX,
    spotY,
    spotW,
    spotH,
    16,
    liftU > 0.2 ? '#fffaf0' : '#f4ecd9',
    liftU > 0.2 ? gold : '#c9bca3',
    liftU > 0.2 ? 3.5 : 2
  )
  // Lamp cap at top of featured frame
  box(168, 16, 54, 12, 6, liftU > 0.2 ? gold : '#bcae94', ink, 2)
  // Crown badge inside top-left of featured card
  drawCrown(ctx, b, spotX + 30, spotY + 26, 0.85, 0.35 + liftU * 0.65)

  // --- Ordinary Unfeatured Slot (Right) ---
  box(378, 72, 184, 114, 14, '#f3ecdc', '#c9bca3', 2)

  // --- Two Equal-Sized Vinyl Records ---
  // Left starts level with right (y=130), then lifts into spotlight center (y=102)
  const leftVinylX = 195
  const leftVinylY = 130 - liftU * 28
  const rightVinylX = 470
  const rightVinylY = 130

  // Monotonic spin angles (faster on left as plays snowball)
  const leftSpin = p * 2.2 + growthU * growthU * 10.5
  const rightSpin = p * 1.6 + growthU * 1.4

  drawVinyl(ctx, b, leftVinylX, leftVinylY, 44, red, leftSpin, liftU)
  drawVinyl(ctx, b, rightVinylX, rightVinylY, 44, '#6b8f89', rightSpin, 0)

  // --- Listener Click / Note Particles Streaming In ---
  leftParticles.forEach((pt) => {
    if (p < pt.s || p > pt.e) return
    const t = ease(pt.s, pt.e, p)
    const mx = (pt.sx + leftVinylX) * 0.5
    const my = Math.min(pt.sy, leftVinylY) - 22
    const x = (1 - t) * (1 - t) * pt.sx + 2 * (1 - t) * t * mx + t * t * leftVinylX
    const y = (1 - t) * (1 - t) * pt.sy + 2 * (1 - t) * t * my + t * t * leftVinylY
    const a = Math.sin(t * Math.PI)
    ctx.save()
    ctx.globalAlpha = a
    oval(x, y, 7, 7, gold, red, 1.8)
    ctx.restore()
  })

  rightParticles.forEach((pt) => {
    if (p < pt.s || p > pt.e) return
    const t = ease(pt.s, pt.e, p)
    const x = pt.sx + (rightVinylX - pt.sx) * t
    const y = pt.sy + (rightVinylY - pt.sy) * t
    const a = Math.sin(t * Math.PI)
    ctx.save()
    ctx.globalAlpha = a
    oval(x, y, 6, 6, '#9eb5b0', ink, 1.5)
    ctx.restore()
  })

  // Downward flow chevron from spotlight card to left play bar
  if (growthU > 0.02) {
    ctx.save()
    ctx.globalAlpha = 0.4 + 0.6 * Math.min(1, growthU * 3)
    paint('M195 178V194M187 187L195 196L203 187', null, red, 3.2)
    ctx.restore()
  }

  // --- Play Count Bars on the SAME Horizontal Baseline (y = 352) ---
  // Nearly equal start: Left = 28px, Right = 24px (only 4px initial edge!)
  // Left accelerates via convex curve (snowballing); Right grows slowly.
  const baseY = 352
  const barW = 96
  const leftBaseH = 28
  const rightBaseH = 24
  const leftGain = Math.pow(growthU, 1.45) * 116
  const rightGain = growthU * 18
  const leftH = leftBaseH + leftGain
  const rightH = rightBaseH + rightGain

  const leftBarX = leftVinylX - barW / 2
  const rightBarX = rightVinylX - barW / 2
  const leftTopY = baseY - leftH
  const rightTopY = baseY - rightH

  // Left bar: base initial head-start (teal) + spotlight-driven snowball surge (red/gold)
  box(leftBarX, leftTopY, barW, leftH, [10, 10, 0, 0], red, ink, 2.6)
  box(leftBarX + 2, baseY - leftBaseH, barW - 4, leftBaseH - 1, 0, teal)
  // Top highlight band on left bar
  box(leftBarX + 10, leftTopY + 7, barW - 20, 6, 3, '#ffdf8c99')

  // Right bar: same width, same baseline, modest growth
  box(rightBarX, rightTopY, barW, rightH, [10, 10, 0, 0], '#85a6a0', ink, 2.6)
  box(rightBarX + 2, baseY - rightBaseH, barW - 4, rightBaseH - 1, 0, '#6a8e88')

  // Subtle initial-level tick marks showing where both bars started (almost identical!)
  ctx.save()
  ctx.setLineDash([4, 4])
  paint(`M${leftBarX - 18} ${baseY - leftBaseH}H${leftBarX}`, null, teal, 2)
  paint(`M${rightBarX + barW} ${baseY - rightBaseH}H${rightBarX + barW + 18}`, null, '#6a8e88', 2)
  ctx.setLineDash([])
  ctx.restore()

  // --- Horizontal Dashed Comparison Lines & Gap Bracket (Clear at p = 0.78) ---
  if (compareA > 0.01) {
    ctx.save()
    ctx.globalAlpha = compareA
    ctx.setLineDash([7, 5])
    paint(`M${leftBarX + barW + 6} ${leftTopY}H368`, null, red, 2.4)
    paint(`M316 ${rightTopY}H${rightBarX - 6}`, null, '#6a8e88', 2.4)
    ctx.setLineDash([])

    // Vertical double-headed gap arrow between the two horizontal dashed lines
    const ax = 342
    paint(`M${ax} ${leftTopY + 5}V${rightTopY - 5}`, null, red, 3.4)
    paint(`M${ax - 8} ${leftTopY + 13}L${ax} ${leftTopY + 4}L${ax + 8} ${leftTopY + 13}`, null, red, 3.2)
    paint(`M${ax - 8} ${rightTopY - 13}L${ax} ${rightTopY - 4}L${ax + 8} ${rightTopY - 13}`, null, red, 3.2)
    ctx.restore()
  }
}
