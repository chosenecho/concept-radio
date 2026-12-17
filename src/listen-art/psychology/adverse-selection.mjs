import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '二手车展台上原本交替停着青绿闪亮的好车与红棕冒烟的坏车。下方戴着迷雾眼镜的买家分不清好坏，只肯摆出折中低价的一摞硬币；好车觉得吃亏陆续沿着退出箭头驶离市场，最后展台中央只剩下一排冒烟破旧的坏车，买家出价也随之进一步压低。'
export const beats = [[0, 0], [2, .24], [4, .54], [6, .78]]

function drawGoodCar(ctx, b, x, y, scale = 1, dir = 1, alpha = 1) {
  if (alpha <= 0.01) return
  const { paint, box, oval } = b
  ctx.save()
  ctx.globalAlpha = alpha
  ctx.translate(x, y)
  ctx.scale(scale * dir, scale)

  // Shadow
  oval(0, 20, 42, 7, '#203f3b26')
  // Sleek teal car body
  paint('M-38 14L-38 -2Q-38 -10 -28 -10L-18 -10L-10 -26Q-6 -32 6 -32L18 -32Q26 -32 31 -22L36 -10Q42 -9 42 0L42 14Z', teal, ink, 2.6)
  // Glossy window
  paint('M-13 -11L-6 -25L15 -25L22 -11Z', '#dff6f1', ink, 2)
  paint('M3 -25V-11', null, ink, 1.8)
  // Shiny headlight & highlight streak
  oval(37, 0, 4, 5, gold, ink, 1.6)
  paint('M-26 -3H24', null, '#a9e4da', 2.4)
  // Crisp wheels
  oval(-22, 15, 10, 10, '#2c4a46', ink, 2.2)
  oval(-22, 15, 4, 4, paper)
  oval(22, 15, 10, 10, '#2c4a46', ink, 2.2)
  oval(22, 15, 4, 4, paper)
  // Golden sparkle star above roof signaling high quality
  paint('M26 -36L28 -44L30 -36L38 -34L30 -32L28 -24L26 -32L18 -34Z', gold, ink, 1.4)

  ctx.restore()
}

function drawLemonCar(ctx, b, x, y, scale = 1, smokePhase = 0) {
  const { paint, oval } = b
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(scale, scale)

  // Shadow
  oval(0, 21, 42, 7, '#203f3b26')

  // Rising dark smoke puffs from hood (drifting upward neatly inside lot bounds)
  for (let i = 0; i < 3; i++) {
    const u = (smokePhase + i * 0.33) % 1
    const sx = 22 + Math.sin(u * Math.PI * 2 + i) * 3 + u * 4
    const sy = -14 - u * 32
    const sr = 4.5 + u * 6.5
    ctx.save()
    ctx.globalAlpha = (1 - u) * 0.65
    oval(sx, sy, sr, sr * 0.85, '#7e8784', ink, 1.4)
    ctx.restore()
  }

  // Slightly sagging rusty red body
  ctx.save()
  ctx.rotate(0.035)
  paint('M-38 14L-38 0Q-36 -8 -26 -9L-17 -10L-11 -24Q-7 -29 5 -28L16 -26Q24 -25 28 -16L34 -8Q42 -7 41 2L40 14Z', red, ink, 2.6)
  // Cracked window
  paint('M-12 -11L-7 -23L13 -21L19 -10Z', '#f3dcd1', ink, 2)
  paint('M1 -21L5 -15L0 -10', null, ink, 1.6)
  // Patch on door
  paint('M-14 0H6V10H-14Z', '#a13b20', ink, 1.6)
  // Crooked headlight
  oval(36, 1, 3.8, 3.8, '#d9b589', ink, 1.6)
  ctx.restore()

  // Slightly wobbly wheels
  oval(-22, 16, 10, 9.2, '#4a3d38', ink, 2.2)
  oval(-22, 16, 3.5, 3.5, '#c8b8a6')
  oval(22, 15, 9.5, 10, '#4a3d38', ink, 2.2)
  oval(22, 15, 3.5, 3.5, '#c8b8a6')

  ctx.restore()
}

function drawCoinStack(ctx, b, x, y, count, color = gold) {
  const { oval } = b
  const full = Math.floor(count)
  const frac = count - full
  for (let i = 0; i < full; i++) {
    oval(x, y - i * 8, 18, 6.5, color, ink, 2)
  }
  if (frac > 0.05) {
    ctx.save()
    ctx.globalAlpha = frac
    oval(x, y - full * 8, 18, 6.5, color, ink, 2)
    ctx.restore()
  }
}

function drawBuyer(ctx, b, x, y, fogStrength) {
  const { box, oval, paint } = b
  ctx.save()
  ctx.translate(x, y)

  // Shoulders
  box(-28, 12, 56, 34, [22, 22, 6, 6], '#4d6f6a', ink, 2.6)
  // Head
  oval(0, -10, 19, 19, '#f6d2ae', ink, 2.6)
  // Foggy/opaque blindfold visor showing inability to tell good vs lemon
  box(-19, -17, 38, 14, 6, fogStrength > 0.2 ? '#cbd6d2' : '#eef5f3', ink, 2.2)
  if (fogStrength > 0.1) {
    ctx.save()
    ctx.globalAlpha = fogStrength
    paint('M-11 -10H11', null, '#7a8f8b', 2.4)
    paint('M-7 -6H7', null, '#7a8f8b', 2)
    ctx.restore()
  }
  // Uncertain flat mouth
  paint('M-5 1Q0 -1 5 1', null, ink, 2)

  ctx.restore()
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { box, oval, grad, paint } = b

  // Warm editorial backdrop + lower counter/table
  box(0, 0, 640, 266, 0, grad(0, 0, 0, 266, '#ddeae2', '#f2efe0'))
  box(0, 266, 640, 134, 0, '#eadcc3')
  paint('M0 266H640', null, '#c9b695', 2.4)

  // --- Phase timing ---
  // 0.00..0.20: Market starts with 3 good + 3 lemon cars mixed; buyer puts out mid-low bid (3 coins)
  // 0.10..0.28: Foggy info-asymmetry veil pulses briefly over car lot
  // 0.28..0.64: 3 good cars exit left one by one (strictly monotonic, parked at left exit zone so readable at p=0.78)
  // 0.42..0.72: Remaining 3 lemon cars slide inward to dominate the central lot + bid drops from 3 to 1.8 coins
  const veilA = ease(.08, .18, p) * (1 - ease(.26, .36, p))
  const exit1 = ease(.28, .44, p)
  const exit2 = ease(.38, .54, p)
  const exit3 = ease(.48, .64, p)
  const crowdT = ease(.42, .72, p)
  const bidCoins = 3.2 - ease(.46, .74, p) * 1.4
  const exitArrowA = ease(.30, .42, p)

  // --- Market Lot Platform (Center-Right Main Showcase) ---
  const lotX = 164, lotY = 74, lotW = 452, lotH = 166
  box(lotX, lotY, lotW, lotH, 16, '#f8f2e2', '#c8b89b', 2.4)
  // Floor strip inside lot
  box(lotX + 12, lotY + 122, lotW - 24, 28, 8, '#e3d5b8')

  // Left Exit Lane zone (muted strip showing where good cars leave)
  box(18, 108, 128, 114, 12, '#dde4dc', '#b4c2bc', 2)
  if (exitArrowA > 0.01) {
    ctx.save()
    ctx.globalAlpha = exitArrowA * 0.9
    paint('M154 100H52M64 90L50 100L64 110', null, teal, 3.6)
    ctx.restore()
  }

  // --- 3 Good Cars (initially interleaved cleanly at slots 0, 2, 4 -> exit to left lane) ---
  const goodStarts = [206, 342, 478]
  const goodExits = [exit1, exit2, exit3]
  const goodParkX = [62, 82, 102]
  const goodParkY = [142, 168, 194]

  goodStarts.forEach((sx, i) => {
    const t = goodExits[i]
    const x = sx + (goodParkX[i] - sx) * t
    const y = 180 + (goodParkY[i] - 180) * t
    const scale = 0.68 - t * 0.18
    const dir = t > 0.05 ? -1 : 1
    drawGoodCar(ctx, b, x, y, scale, dir, 1 - t * 0.22)
  })

  // --- 3 Lemon Cars (initially at slots 1, 3, 5 -> spread & grow to fill the entire showcase!) ---
  const lemonStarts = [274, 410, 546]
  const lemonEnds = [248, 390, 532]
  const smokePhase = p * 2.4

  lemonStarts.forEach((sx, i) => {
    const x = sx + (lemonEnds[i] - sx) * crowdT
    const y = 184
    const scale = 0.68 + crowdT * 0.26
    drawLemonCar(ctx, b, x, y, scale, smokePhase + i * 0.27)
  })

  // --- Brief Information-Asymmetry Frosted Veil (0.08..0.36) ---
  if (veilA > 0.01) {
    ctx.save()
    ctx.globalAlpha = veilA * 0.62
    box(lotX + 6, lotY + 8, lotW - 12, lotH - 16, 12, '#d5dfd9', '#8ca19c', 2.4)
    // Pure geometric question mark icon on frosted veil (no text!)
    const qx = lotX + lotW / 2, qy = lotY + lotH / 2 - 4
    oval(qx, qy, 26, 26, '#5b7671', paper, 2.5)
    paint(`M${qx - 7} ${qy - 7}C${qx - 7} ${qy - 15} ${qx + 7} ${qy - 15} ${qx + 7} ${qy - 6}C${qx + 7} ${qy} ${qx} ${qy + 1} ${qx} ${qy + 6}`, null, paper, 3.8)
    oval(qx, qy + 12.5, 2.5, 2.5, paper)
    ctx.restore()
  }

  // --- Lower Trading Counter: Buyer + Price Comparison ---
  // Buyer wearing foggy visor
  drawBuyer(ctx, b, 242, 336, 0.9)

  // Buyer's offered coin stack (starts medium-low at 3 coins, shrinks further to ~1.8 as good cars leave)
  drawCoinStack(ctx, b, 344, 360, bidCoins, gold)

  // Visual reference bar next to buyer's bid:
  // A tall teal ghost-outline coin stack (5 coins = good car's true value) showing the buyer's bid falls short!
  ctx.save()
  ctx.strokeStyle = teal
  ctx.lineWidth = 2
  ctx.setLineDash([4, 4])
  for (let i = 0; i < 5; i++) {
    ctx.beginPath()
    ctx.ellipse(422, 360 - i * 8, 18, 6.5, 0, 0, Math.PI * 2)
    ctx.stroke()
  }
  ctx.setLineDash([])
  ctx.restore()

  // Downward gap indicator between good-car expectation (5) and buyer's offer (shrinking)
  const offerTopY = 360 - bidCoins * 8
  const expectTopY = 360 - 5 * 8
  paint(`M382 ${expectTopY}V${offerTopY}M376 ${offerTopY - 7}L382 ${offerTopY}L388 ${offerTopY - 7}`, null, red, 3)

  // Market-only-lemons warning emblem on lower right once lemons dominate (clear at p = 0.78)
  const lemonDomA = ease(.62, .74, p)
  if (lemonDomA > 0.01) {
    ctx.save()
    ctx.globalAlpha = lemonDomA
    const bx = 528, by = 334
    box(bx - 52, by - 32, 104, 64, 12, '#f9ebe4', red, 2.6)
    // Three small red dots/circles symbolizing 100% lemons remaining
    oval(bx - 26, by, 10, 10, red, ink, 2)
    oval(bx, by, 10, 10, red, ink, 2)
    oval(bx + 26, by, 10, 10, red, ink, 2)
    ctx.restore()
  }
}
